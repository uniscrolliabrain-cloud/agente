#!/bin/bash
set -euo pipefail
mountpoint -q /workspace || { echo "A persistent /workspace mount is required" >&2; exit 1; }
for dir in /workspace/home /workspace/repos /workspace/home/.config /workspace/home/.local/share /workspace/home/.local/state /workspace/home/.cache; do
  install -d -m 0700 -o node -g node "$dir"
done
chown node:node /workspace
# CODE_TERMINALS_V1 - the founder's terminals run as a different user, with a clean
# environment: they cannot read the bridge token, the inference key or Codex's folders.
if [ "${CODE_TERMINAL_ENABLED:-0}" = 1 ]; then
  install -d -m 0700 -o terminal -g terminal /workspace/terminal /workspace/terminal/repos
  # The setgid bit gives the bridge (group node) access to the socket and nothing else.
  install -d -m 2750 -o terminal -g node /run/agntia-terminal
  (
    while true; do
      env -i PATH=/usr/local/bin:/usr/bin:/bin HOME=/workspace/terminal USER=terminal LOGNAME=terminal SHELL=/bin/bash \
        LANG=C.UTF-8 TERM=xterm-256color CODE_TERMINAL_SOCKET=/run/agntia-terminal/host.sock \
        setpriv --reuid=terminal --regid=terminal --init-groups --no-new-privs /usr/local/bin/coder-terminals || true
      sleep 2
    done
  ) &
  # TERMINAL_SERVIDOR_V1 - the server terminal has its own user, folder and key, and nothing else in them.
  if [ -n "${CODE_TERMINAL_SERVER:-}" ]; then
    if [ -e /workspace/terminal/.ssh/agntia-server ]; then
      echo "Server terminal not started: create its own key in /workspace/servidor/.ssh and remove the old one" >&2
    else
      install -d -m 0700 -o servidor -g servidor /workspace/servidor /workspace/servidor/.ssh
      install -d -m 2750 -o servidor -g node /run/agntia-servidor
      (
        while true; do
          env -i PATH=/usr/local/bin:/usr/bin:/bin HOME=/workspace/servidor USER=servidor LOGNAME=servidor SHELL=/bin/bash \
            LANG=C.UTF-8 TERM=xterm-256color TMUX_TMPDIR=/workspace/servidor CODE_TERMINAL_CWD=/workspace/servidor \
            CODE_TERMINAL_SOCKET=/run/agntia-servidor/host.sock CODE_TERMINAL_SERVER="$CODE_TERMINAL_SERVER" \
            setpriv --reuid=servidor --regid=servidor --init-groups --no-new-privs /usr/local/bin/coder-servidor || true
          sleep 2
        done
      ) &
    fi
  fi
fi
export HOME=/workspace/home USER=node LOGNAME=node
export XDG_CONFIG_HOME="$HOME/.config" XDG_DATA_HOME="$HOME/.local/share"
export XDG_STATE_HOME="$HOME/.local/state" XDG_CACHE_HOME="$HOME/.cache"
exec setpriv --reuid=node --regid=node --init-groups --no-new-privs "$@"
