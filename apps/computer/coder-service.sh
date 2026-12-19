#!/bin/bash
# Machine main process. No tmux, SSH session, git pull or runtime package installation.
set -euo pipefail
umask 077
export CODE_STATE_ROOT=/workspace/home/.code-pmv
export CODE_REPOS_ROOT=/workspace/repos
export CODE_BRIDGE_HOST=fly-local-6pn CODE_BRIDGE_PORT=8789
export CODE_PI_MODEL=deepseek/deepseek-v3.2 CODE_OPENCODE_MODEL=deepseek/deepseek-v3.2 CODE_CODEX_MODEL=deepseek/deepseek-v3.2
export CODE_OPENROUTER_MODELS=deepseek/deepseek-v3.2,qwen/qwen3-coder-next,openai/gpt-6-luna,openai/gpt-6.2-sol,amazon/ergo-1.0
export CODE_OPENHANDS_ENABLED=1 CODE_MUSE_CHECKOUT=code-workspace
export CODE_ALLOWED_CHECKOUT=code-workspace
export CODE_SANDBOX_REQUIRED=1
if [ -x /usr/local/bin/code-sandbox ]; then
  export CODE_SANDBOX_LAUNCHER=/usr/local/bin/code-sandbox
else
  export CODE_SANDBOX_LAUNCHER=/workspace/repos/agente/apps/computer/code-sandbox.sh
fi
[ -x /usr/bin/bwrap ] || { echo CODE_SANDBOX_UNAVAILABLE >&2; exit 69; }
[ -f "$CODE_SANDBOX_LAUNCHER" ]
[ -d /workspace/repos/code-workspace/.git ]
export CODE_MUSE_ENABLED=0
# Step 2 supplies scoped inference secrets. Until then the catalogue is unavailable.
if [ -n "${MUSE_API_KEY:-}" ]; then export CODE_MUSE_ENABLED=1; fi
install -d -m 0700 "$CODE_STATE_ROOT" /workspace/engine-home
if [ ! -s "$CODE_STATE_ROOT/bridge.token" ]; then
  node -e 'process.stdout.write(require("crypto").randomBytes(32).toString("hex"))' > "$CODE_STATE_ROOT/bridge.token"
fi
chmod 0600 "$CODE_STATE_ROOT/bridge.token"
export CODE_BRIDGE_TOKEN="$(cat "$CODE_STATE_ROOT/bridge.token")"
# No automatic lease stealing. A crash may leave an interrupted run requiring inspection.
export PATH="$HOME/code-bin:$PATH"
if [ -f /opt/agntia-code/apps/server/src/code/bridge.ts ]; then
  cd /opt/agntia-code
else
  cd /workspace/repos/agente
fi
command -v openhands >/dev/null
command -v opencode >/dev/null
command -v pi >/dev/null
command -v codex >/dev/null
[ -f apps/server/src/code/bridge.ts ]
[ -d node_modules/tsx ]
exec node --import tsx apps/server/src/code/bridge.ts
