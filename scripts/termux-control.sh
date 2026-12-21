#!/usr/bin/env bash
# Personal Termux launcher. Only manages its own process groups and local PG.
set -euo pipefail
cd "$HOME/agente"
if [[ "${1:-}" == equipo ]]; then shift; exec node scripts/termux-equipo.mjs "$@"; fi
if [[ "${1:-}" == db ]]; then shift; exec node scripts/termux-db.mjs "$@"; fi
state="$HOME/.agntia-logs"
mkdir -p "$state"
exec 9>"$state/control.lock"
flock -n 9 || { echo "Agntia está cambiando de estado."; exit 1; }
alive() {
  local pid stamp
  read -r pid stamp < "$state/$1.pid" || return 1
  [[ "$pid" =~ ^[0-9]+$ && -r "/proc/$pid/stat" ]] || return 1
  [[ "$(awk '{print $22}' "/proc/$pid/stat")" == "$stamp" ]]
}
stop_one() {
  if alive "$1"; then
    local pid stamp
    read -r pid stamp < "$state/$1.pid"
    kill -TERM -- "-$pid" 2>/dev/null || true
    for i in $(seq 1 30); do
      kill -0 -- "-$pid" 2>/dev/null || break
      sleep 1
    done
    if kill -0 -- "-$pid" 2>/dev/null; then
      echo "$1 no se ha detenido; no se fuerza." >&2; return 1
    fi
  fi
  rm -f "$state/$1.pid"
}
stop_all() {
  stop_one frontend
  stop_one backend
  if curl -fs --max-time 2 http://127.0.0.1:8787/api/health >/dev/null || curl -fs --max-time 2 http://127.0.0.1:5173/ >/dev/null; then
    echo "Hay servicios anteriores no gestionados; ciérralos antes." >&2; return 1
  fi
  local pg="$HOME/.agntiapro-termux/pgdata"
  if [[ -f "$pg/PG_VERSION" ]] && pg_ctl -D "$pg" status >/dev/null 2>&1; then
    pg_ctl -D "$pg" -m fast -w stop
  fi
}
start_one() {
  local name="$1"; shift
  setsid "$@" >"$state/$name.log" 2>&1 </dev/null 9>&- &
  local pid=$!
  printf '%s %s\n' "$pid" "$(awk '{print $22}' "/proc/$pid/stat")" > "$state/$name.pid"
}
case "${1:-start}" in
  exit|stop) stop_all; echo "AgntiaPro detenido."; exit ;;
  refresh) stop_all ;;
  start) ;;
  *) echo "Uso: agntia [exit|refresh]"; exit 2 ;;
esac
if alive backend && alive frontend; then
  node scripts/termux-personal.mjs
  exit
fi
stop_all
bash scripts/termux-sync.sh
node "$HOME/termux-agntiapro/preparar-termux.mjs" --start-db
start_one backend env -i HOME="$HOME" PREFIX="$PREFIX" PATH="$PATH" TMPDIR="$PREFIX/tmp" LANG=C.UTF-8 pnpm --config.pmOnFail=ignore dev
start_one frontend env AGNTIA_TERMUX_REFRESH=1 pnpm --config.pmOnFail=ignore --filter @agente/web dev --host 127.0.0.1 --port 5173 --strictPort
for i in $(seq 1 90); do
  if curl -fs --max-time 2 http://127.0.0.1:8787/api/health >/dev/null && curl -fs --max-time 2 http://127.0.0.1:5173/ >/dev/null; then
    node scripts/termux-personal.mjs
    exit
  fi
  sleep 2
done
echo "No arrancó; consulta $state." >&2
exit 1
