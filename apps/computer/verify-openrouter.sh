#!/bin/bash
# CODE_PMV_VERIFY_OPENROUTER_V1 - comprobaciones reales de la clave del PMV.
#
# Se ejecuta DENTRO de la maquina code-pmv (via `fly ssh console`) o a mano:
#   fly ssh console -a agente-eb4t4a --machine 8e422ec7167558 -C "bash -lc ..."
#
# Imprime solo resultados: presencia booleana, codigos HTTP y la salida de cada
# motor redactada. Nunca imprime el valor de la clave.
#
# __MODEL__ lo sustituye el workflow antes de enviar el script; ejecutado a mano
# se puede exportar CODE_PMV_MODEL.
set -uo pipefail
failed=0

# La clave vive en el entorno del proceso principal (secreto de la app) y se
# exporta para los hijos. Nunca se imprime.
key=$(tr '\0' '\n' < /proc/1/environ 2>/dev/null | sed -n 's/^OPENROUTER_API_KEY=//p' || true)
if [ -z "${key:-}" ]; then key=$(printenv OPENROUTER_API_KEY || true); fi
if [ -z "${key:-}" ]; then echo "app_env=missing"; exit 1; fi
export OPENROUTER_API_KEY="$key"
echo "app_env=present"

model="${CODE_PMV_MODEL:-__MODEL__}"
# stdin cerrado: un motor que lea stdin no debe consumir el resto del script.
as_node() { /usr/local/bin/coder-entrypoint "$@" </dev/null; }

# Un proceso no privilegiado (el bridge corre como node) hereda la clave.
as_node node -e 'process.stdout.write("node_env="+(process.env.OPENROUTER_API_KEY?"present":"missing")+"\n")' || failed=1

# Validez de la clave y saldo disponible: solo el codigo HTTP.
http=$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $OPENROUTER_API_KEY" https://openrouter.ai/api/v1/key || true)
echo "openrouter_key_http=$http"
[ "$http" = "200" ] || failed=1

# Prueba real de cada motor con el prompt mas pequeno posible.
engine_check() {
  name="$1"; shift
  out="/tmp/code-pmv-$name.out"
  as_node bash -lc "$*" >"$out" 2>&1
  rc=$?
  echo "engine=$name exit=$rc"
  sed -E 's/sk-[A-Za-z0-9._-]+/[redacted]/g' "$out" | head -c 300
  echo
  [ "$rc" -eq 0 ] || failed=1
}
engine_check opencode "opencode run --format json --model 'openrouter/$model' 'Reply with OK.'"
engine_check pi "pi --mode json -p --provider openrouter --model '$model' 'Reply with OK.'"

# Endpoint real del bridge, solo si el checkout tiene sus dependencias.
checkout=/workspace/repos/agente
if [ -f "$checkout/apps/server/src/code/bridge.ts" ] && [ -d "$checkout/node_modules/tsx" ]; then
  token=$(openssl rand -hex 32)
  ( cd "$checkout" && exec env CODE_BRIDGE_TOKEN="$token" CODE_PI_MODEL="$model" CODE_OPENCODE_MODEL="$model" \
      /usr/local/bin/coder-entrypoint sh -c \
      'echo $$ >/tmp/code-pmv-bridge.pid; exec node --import tsx apps/server/src/code/bridge.ts' ) \
      >/tmp/code-pmv-bridge.log 2>&1 &
  health=000
  for _ in $(seq 1 15); do
    health=$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $token" http://127.0.0.1:8789/health || true)
    [ "$health" = "200" ] && break
    sleep 2
  done
  configured=unreachable
  if [ "$health" = "200" ]; then
    configured=$(curl -s -H "Authorization: Bearer $token" http://127.0.0.1:8789/models \
      | python3 -c 'import json,sys; d=json.load(sys.stdin); print("true" if d.get("configured") else "false")' 2>/dev/null || echo unreadable)
  fi
  if [ -f /tmp/code-pmv-bridge.pid ]; then
    pid=$(cat /tmp/code-pmv-bridge.pid)
    kill "$pid" 2>/dev/null || true
    sleep 1
    kill -9 "$pid" 2>/dev/null || true
  fi
  echo "bridge_health_http=$health bridge_configured=$configured"
  { [ "$health" = "200" ] && [ "$configured" = "true" ]; } || failed=1
else
  echo "bridge_check=blocked(checkout_or_deps_missing)"
fi

exit $failed
