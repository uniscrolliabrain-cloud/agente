#!/bin/bash
# Founder terminals. Runs as the unprivileged "terminal" user; tmux keeps the sessions.
set -euo pipefail
umask 077
repo="$HOME/repos/agente"
# Claude works in its own clone: Codex has its worktrees in a folder this user cannot open.
if [ ! -d "$repo/.git" ]; then
  tmp="$(mktemp -d "$HOME/repos/.clone-XXXXXX")"
  if git clone -q https://github.com/uniscrolliabrain-cloud/agente.git "$tmp/agente"; then mv "$tmp/agente" "$repo"; fi
  rmdir "$tmp" 2>/dev/null || true
fi
if [ -d "$repo" ]; then export CODE_TERMINAL_CWD="$repo"; else export CODE_TERMINAL_CWD="$HOME"; fi
cd /opt/agntia-code
umask 007
exec node --import tsx apps/server/src/code/terminal-host.ts
