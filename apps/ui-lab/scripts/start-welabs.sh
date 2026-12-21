#!/data/data/com.termux/files/usr/bin/bash
set -eu
ROOT="${WELABS_DIST:-$HOME/.welabs/dist}"
PORT=5178
if ! curl -fsS "http://127.0.0.1:$PORT/version.json" >/dev/null 2>&1; then
  test -f "$ROOT/serve-local.mjs"
  nohup node "$ROOT/serve-local.mjs" "$ROOT" "$PORT" >"$HOME/.welabs/server.log" 2>&1 </dev/null &
  for i in $(seq 1 20); do
    if curl -fsS "http://127.0.0.1:$PORT/version.json" >/dev/null 2>&1; then break; fi
    sleep 1
  done
fi
curl -fsS "http://127.0.0.1:$PORT/version.json" >/dev/null
termux-open-url "http://127.0.0.1:$PORT/"
