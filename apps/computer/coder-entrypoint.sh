#!/bin/bash
set -euo pipefail
mountpoint -q /workspace || { echo "A persistent /workspace mount is required" >&2; exit 1; }
for dir in /workspace/home /workspace/repos /workspace/home/.config /workspace/home/.local/share /workspace/home/.local/state /workspace/home/.cache; do
  install -d -m 0700 -o node -g node "$dir"
done
chown node:node /workspace
export HOME=/workspace/home USER=node LOGNAME=node
export XDG_CONFIG_HOME="$HOME/.config" XDG_DATA_HOME="$HOME/.local/share"
export XDG_STATE_HOME="$HOME/.local/state" XDG_CACHE_HOME="$HOME/.cache"
exec setpriv --reuid=node --regid=node --init-groups --no-new-privs "$@"
