#!/bin/bash
# CODE_PMV_CHROMEBOOK_V1 - operador del PMV desde el portatil, con flyctl.
#
#   ./pmv-chromebook.sh setup    # clona/actualiza el checkout e instala dependencias
#   ./pmv-chromebook.sh start    # arranca el bridge en tmux (persistente)
#   ./pmv-chromebook.sh token    # imprime el token privado del bridge (para el chat)
#   ./pmv-chromebook.sh tunnel   # abre el tunel 8789 (dejar esta terminal abierta)
#   ./pmv-chromebook.sh smoke    # dos instrucciones por motor a traves del bridge
#   ./pmv-chromebook.sh verify   # clave, motores y bridge con estado temporal
#   ./pmv-chromebook.sh status   # salud y modelos
#   ./pmv-chromebook.sh stop     # detiene el bridge (no toca el volumen)
#
# No transporta ni imprime la clave de OpenRouter: el bridge la hereda del
# entorno de la maquina. Nada de esto modifica produccion.
set -uo pipefail
APP=agente-eb4t4a
MACHINE=8e422ec7167558
HOST="$MACHINE.vm.$APP.internal"
BRIDGE_PORT=8789
HERE=$(cd "$(dirname "$0")" && pwd)
REMOTE=/workspace/home/.code-pmv/pmv-bootstrap.sh
MODEL="${CODE_PMV_MODEL:-google/gemini-3.6-flash}"

die() { printf '%s\n' "$*" >&2; exit 1; }

preflight() {
  command -v flyctl >/dev/null || die "falta flyctl en el PATH"
  flyctl auth whoami >/dev/null 2>&1 || die "flyctl no esta autenticado: ejecuta 'flyctl auth login'"
  state=$(flyctl machine list -a "$APP" --json 2>/dev/null \
    | python3 -c 'import json,sys; print(next((m.get("state","unknown") for m in json.load(sys.stdin) if m.get("id")=="'"$MACHINE"'"), "absent"))' 2>/dev/null || echo unreadable)
  [ "$state" = "started" ] || die "la maquina $MACHINE no esta started (estado=$state). Ejecuta: flyctl machine start $MACHINE -a $APP"
  printf 'target=app:%s machine:%s host:%s\n' "$APP" "$MACHINE" "$HOST"
}

# Envia un script local a la maquina y lo ejecuta como usuario node.
send() {
  local source="$1" name="$2"; shift 2
  [ -f "$source" ] || die "no existe $source"
  local encoded
  encoded=$(base64 < "$source" | tr -d '\n')
  # El fichero pertenece a node: coder-entrypoint baja privilegios y un script
  # en root:700 seria ilegible para el usuario que ejecuta los motores.
  flyctl ssh console -a "$APP" --machine "$MACHINE" -C \
    "bash -c 'install -d -o node -g node -m 0700 /workspace/home/.code-pmv && echo $encoded | base64 -d > $name && chown node:node $name && chmod 700 $name && /usr/local/bin/coder-entrypoint bash $name $*'"
}

# La verificacion corre como root (necesita bajar privilegios con setpriv).
send_root() {
  local encoded
  encoded=$(base64 < "$1" | tr -d '\n')
  flyctl ssh console -a "$APP" --machine "$MACHINE" -C \
    "bash -c 'echo $encoded | base64 -d > /tmp/pmv-verify.sh && CODE_PMV_MODEL=$MODEL bash /tmp/pmv-verify.sh'"
}

case "${1:-help}" in
  setup)
    preflight
    send "$HERE/pmv-bootstrap.sh" "$REMOTE" setup || die "setup fallo: revisa la salida anterior"
    ;;
  start)
    preflight
    send "$HERE/pmv-bootstrap.sh" "$REMOTE" start || die "arranque fallo: revisa la salida anterior"
    ;;
  status)
    preflight
    send "$HERE/pmv-bootstrap.sh" "$REMOTE" status
    ;;
  stop)
    preflight
    send "$HERE/pmv-bootstrap.sh" "$REMOTE" stop
    ;;
  smoke)
    preflight
    send "$HERE/pmv-bootstrap.sh" "$REMOTE" smoke
    ;;
  verify)
    preflight
    send_root "$HERE/verify-openrouter.sh"
    ;;
  token)
    preflight
    printf 'Token del bridge (pegalo en el chat; no lo publiques):\n'
    flyctl ssh console -a "$APP" --machine "$MACHINE" -C "cat /workspace/home/.code-pmv/bridge.token"
    ;;
  tunnel)
    preflight
    printf 'Abriendo tunel privado en http://127.0.0.1:%s (Ctrl+C para cerrar).\n' "$BRIDGE_PORT"
    printf 'Si el proxy no arranca, prueba: flyctl proxy %s:%s --select -a %s\n' "$BRIDGE_PORT" "$BRIDGE_PORT" "$APP"
    exec flyctl proxy "$BRIDGE_PORT:$BRIDGE_PORT" "$HOST" -a "$APP"
    ;;
  *)
    sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
    ;;
esac
