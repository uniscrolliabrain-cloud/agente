#!/bin/bash
# CODE_PMV_BOOTSTRAP_V1 - prepara y arranca el Computer del PMV.
#
# Se ejecuta DENTRO de la maquina code-pmv, como usuario node:
#   fly ssh console -a agente-eb4t4a --machine 8e422ec7167558 \
#     -C "/usr/local/bin/coder-entrypoint bash /tmp/pmv-bootstrap.sh setup"
#
# Subcomandos: setup | start | stop | status | smoke | token
# No escribe nunca la clave de OpenRouter en disco ni en la linea de comandos.
set -uo pipefail
umask 077
BRANCH=campaign/code-pmv
REPO=https://github.com/uniscrolliabrain-cloud/agente.git
CHECKOUT=/workspace/repos/agente
STATE=/workspace/home/.code-pmv
ENVF=$STATE/bridge.env
LOG=$STATE/bridge.log
SOCKET=code-pmv-bridge
MODEL="${CODE_PMV_MODEL:-deepseek/deepseek-v3.2}"

say() { printf '%s\n' "$*"; }
token() { cat "$STATE/bridge.token"; }
bridge_get() {
  python3 - "$STATE/bridge.token" "${CODE_BRIDGE_PORT:-8789}" "$1" "${2:-body}" <<'PY'
import sys, urllib.request, urllib.error
path, port, endpoint, mode = sys.argv[1:]
with open(path) as file:
    token = file.read().strip()
request = urllib.request.Request("http://fly-local-6pn:" + port + "/" + endpoint,
                                 headers={"Authorization": "Bearer " + token})
try:
    with urllib.request.urlopen(request, timeout=5) as response:
        print(response.status if mode == "status" else response.read().decode())
except (urllib.error.URLError, OSError):
    if mode == "status": print("000")
    sys.exit(1)
PY
}
health_code() { bridge_get health status || true; }

setup() {
  if tmux -L "$SOCKET" has-session -t =bridge 2>/dev/null || [ -e "$STATE/writer.lock" ]; then say "setup=blocked(active_bridge_or_writer)"; return 1; fi
  [[ "$MODEL" =~ ^[a-zA-Z0-9._-]+/[a-zA-Z0-9._:/-]+$ ]] || { say "setup=blocked(invalid_model)"; return 1; }
  install -d -m 0700 "$STATE" || { say "state_dir=failed"; return 1; }
  if [ ! -s "$STATE/bridge.token" ]; then
    node -e 'process.stdout.write(require("crypto").randomBytes(32).toString("hex"))' > "$STATE/bridge.token"
    chmod 0600 "$STATE/bridge.token"
  fi
  if [ -d "$CHECKOUT/.git" ]; then
    [ "$(git -C "$CHECKOUT" branch --show-current)" = "$BRANCH" ] || { say "checkout_state=wrong_branch"; return 1; }
    [ -z "$(git -C "$CHECKOUT" status --porcelain)" ] || { say "checkout_state=dirty"; return 1; }
    if ! git -C "$CHECKOUT" fetch --prune origin "$BRANCH" >/dev/null 2>&1; then say "checkout_fetch=failed"; return 1; fi
    if ! git -C "$CHECKOUT" pull --ff-only origin "$BRANCH" >/dev/null 2>&1; then
      say "checkout_state=diverged (no se sobrescribe; resuelvelo a mano)"; return 1
    fi
    say "checkout_state=updated"
  else
    install -d -m 0700 /workspace/repos || return 1
    if ! git clone --branch "$BRANCH" "$REPO" "$CHECKOUT" >/dev/null 2>&1; then say "checkout_clone=failed"; return 1; fi
    say "checkout_state=cloned"
  fi
  say "checkout_head=$(git -C "$CHECKOUT" rev-parse --short HEAD) branch=$(git -C "$CHECKOUT" rev-parse --abbrev-ref HEAD)"
  if ( cd "$CHECKOUT" && pnpm install --frozen-lockfile >"$STATE/install.log" 2>&1 ); then
    say "deps=installed"
  else
    say "deps=failed log=$STATE/install.log"
    tail -5 "$STATE/install.log"
    return 1
  fi
  cat > "$ENVF" <<EOF
CODE_PI_MODEL=$MODEL
CODE_OPENCODE_MODEL=$MODEL
CODE_OPENROUTER_MODELS=$MODEL,qwen/qwen3-coder-next,deepseek/deepseek-v3.2,openai/gpt-6-luna,openai/gpt-6.2-sol,amazon/ergo-1.0
CODE_STATE_ROOT=$STATE
CODE_REPOS_ROOT=/workspace/repos
CODE_BRIDGE_HOST=fly-local-6pn
CODE_BRIDGE_PORT=8789
EOF
  chmod 0600 "$ENVF"
  say "env=written model=$MODEL host=fly-local-6pn port=8789"
}

start() {
  [ -d "$CHECKOUT/node_modules/tsx" ] || { say "start=blocked(deps_missing: ejecuta setup)"; return 1; }
  if tmux -L "$SOCKET" has-session -t =bridge 2>/dev/null; then say "bridge=already_running"; status; return $?; fi
  unset OPENROUTER_API_KEY MUSE_API_KEY CODE_OPENHANDS_ENABLED CODE_MUSE_ENABLED
  local mode="${1:-openrouter}" key second=""
  case "$mode" in openrouter|muse|all) ;; *) return 2 ;; esac
  if [ "$mode" = muse ] || [ "$mode" = all ]; then
    export PATH="$HOME/code-bin:$PATH"
    command -v openhands >/dev/null || { say "start=blocked(openhands_missing)"; return 1; }
  fi
  if [ -t 0 ]; then
    IFS= read -rs -p "CODE provider key: " key || { echo; return 1; }
    echo
  else
    IFS= read -r key || { say "start=blocked(key_required_on_stdin)"; return 1; }
  fi
  if [ "$mode" = all ]; then
    if [ -t 0 ]; then IFS= read -rs -p "Muse provider key: " second || return 1; echo; else IFS= read -r second || return 1; fi
    [ -n "$second" ] || { say "start=blocked(empty_muse_key)"; return 1; }
  fi
  [ -n "$key" ] || { say "start=blocked(empty_key)"; return 1; }
  [ -s "$STATE/bridge.token" ] && [ -f "$ENVF" ] || { say "start=blocked(setup_required)"; return 1; }
  set -a; . "$ENVF"; set +a
  # El servidor tmux hereda el entorno de este shell, incluida la clave; el
  # proceso visible en `ps` solo muestra el comando, nunca el valor.
  if [ "$mode" = muse ]; then
    export MUSE_API_KEY="$key" CODE_OPENHANDS_ENABLED=1 CODE_MUSE_ENABLED=1
    install -d -m 0700 /workspace/repos/muse-smoke || return 1
    export CODE_MUSE_CHECKOUT=muse-smoke
  elif [ "$mode" = all ]; then
    export OPENROUTER_API_KEY="$key" MUSE_API_KEY="$second" CODE_OPENHANDS_ENABLED=1 CODE_MUSE_ENABLED=1
    install -d -m 0700 /workspace/repos/muse-smoke || return 1
    export CODE_MUSE_CHECKOUT=muse-smoke
  else
    export OPENROUTER_API_KEY="$key"
  fi
  export CODE_BRIDGE_TOKEN="$(token)"
  unset key second
  tmux -L "$SOCKET" kill-server 2>/dev/null || true
  tmux -L "$SOCKET" new-session -d -s bridge -c "$CHECKOUT" \
    "exec node --import tsx apps/server/src/code/bridge.ts >> '$LOG' 2>&1"
  unset OPENROUTER_API_KEY MUSE_API_KEY CODE_BRIDGE_TOKEN
  for _ in $(seq 1 30); do
    if [ "$(health_code)" = "200" ]; then
      say "bridge=started health=200 host=fly-local-6pn port=8789"
      return 0
    fi
    sleep 1
  done
  say "bridge=unhealthy log=$LOG"
  tail -5 "$LOG" 2>/dev/null
  return 1
}

stop() {
  if [ -e "$STATE/writer.lock" ]; then say "stop=blocked(writer_lease_held)"; return 1; fi
  local health
  health=$(bridge_get health) || { say "stop=blocked(health_unavailable; inspect manually)"; return 1; }
  printf '%s' "$health" | python3 -c 'import json,sys; h=json.load(sys.stdin); sys.exit(1 if h.get("activeSession") or h.get("lease",{}).get("present") else 0)' || { say "stop=blocked(active_work)"; return 1; }
  tmux -L "$SOCKET" kill-server 2>/dev/null || return 1
  say "bridge=stopped"
}

status() {
  code=$(health_code)
  say "bridge_health_http=$code"
  [ "$code" = "200" ] || return 1
  bridge_get health && bridge_get models && bridge_get engine-catalog
}

smoke() {
  [ "$(health_code)" = "200" ] || { say "smoke=blocked(bridge_down)"; return 1; }
  set -a; . "$ENVF"; set +a
  python3 "$CHECKOUT/apps/computer/bridge-probe.py" --base "http://fly-local-6pn:${CODE_BRIDGE_PORT:-8789}" --token-file "$STATE/bridge.token" --model "${CODE_PI_MODEL:-$MODEL}"
}

case "${1:-status}" in
  setup) setup ;;
  start) start openrouter ;;
  start-muse) start muse ;;
  start-all) start all ;;
  stop) stop ;;
  status) status ;;
  smoke) smoke ;;
  token) token ;;
  *) say "uso: $0 setup|start|start-muse|start-all|stop|status|smoke|token"; exit 2 ;;
esac
