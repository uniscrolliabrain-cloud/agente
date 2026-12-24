#!/bin/sh
# Claude Code hook: tells the terminal host that Claude started, stopped or asks something.
# Information only. It never blocks Claude nor answers for the founder.
if [ -n "${AGNTIA_TERMINAL_ID:-}" ] && [ -S "${CODE_TERMINAL_SOCKET:-}" ]; then
  curl -s -m 3 --unix-socket "$CODE_TERMINAL_SOCKET" -H 'content-type: application/json' --data-binary @- \
    "http://terminal/hook/$AGNTIA_TERMINAL_ID" >/dev/null 2>&1
fi
exit 0
