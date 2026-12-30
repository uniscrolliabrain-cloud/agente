#!/bin/bash
set -euo pipefail
mkdir -p /workspace/repos/{code-workspace/.git,agente}
touch /workspace/repos/agente/smoke-marker
chown -R node:node /workspace/repos
/usr/local/bin/coder-entrypoint /usr/local/bin/coder-service &
bridge_pid=$!
trap 'kill "$bridge_pid" 2>/dev/null || true' EXIT
bridge_url=http://fly-local-6pn:8789
for attempt in {1..30}; do
 status="$(curl -s -o /dev/null -w '%{http_code}' "$bridge_url/health" || true)"
 if [[ "$status" == 401 ]]; then break; fi
 sleep 1
done
[[ "$status" == 401 ]]
{
 printf 'header = "Authorization: Bearer '
 tr -d '\n' </workspace/home/.code-pmv/bridge.token
 printf '"\n'
} | curl --config - -fsS "$bridge_url/health" | node -e '
let data="";
process.stdin.on("data",chunk=>data+=chunk);
process.stdin.on("end",()=>{
 const health=JSON.parse(data);
 if(!health.ok || health.runReceipts!==true || health.activeSession!==null)process.exit(1);
 console.log("packaged bridge: rejects anonymous access and advertises run receipts");
});'
# The founder's terminals run as another user: no bridge token, no Codex workspace, no model key.
as_terminal() { setpriv --reuid=terminal --regid=terminal --init-groups "$@"; }
as_terminal claude --version
as_terminal tmux -V
as_terminal blender -b --version
as_terminal bash -c 'cd "$(mktemp -d)" && blender -b --factory-startup --python-exit-code 1 --python-expr "import bpy; bpy.ops.export_scene.gltf(filepath=\"cubo.glb\")" >/dev/null && blender-fotos cubo.glb fotos && test "$(ls fotos/*.png | wc -l)" = 4'
for secret in /workspace/home/.code-pmv/bridge.token "/proc/$bridge_pid/environ"; do
 if as_terminal cat "$secret" >/dev/null 2>&1; then echo "terminal user can read $secret" >&2; exit 1; fi
done
echo "terminals: separate user, bridge secrets unreadable"
# TERMINAL_SERVIDOR_V1 - the server terminal is a third user; the other terminals cannot reach its folder or socket.
env CODE_TERMINAL_ENABLED=1 CODE_TERMINAL_SERVER=smoke@server.invalid /usr/local/bin/coder-entrypoint sleep 90 &
hosts_pid=$!
as_bridge() { setpriv --reuid=node --regid=node --init-groups "$@"; }
for attempt in {1..40}; do [[ -S /run/agntia-servidor/host.sock && -S /run/agntia-terminal/host.sock ]] && break; sleep 1; done
as_bridge curl -fsS --unix-socket /run/agntia-servidor/host.sock http://terminal/terminals | grep -q '"server":true'
as_bridge curl -fsS --unix-socket /run/agntia-terminal/host.sock http://terminal/terminals | grep -q '"server":false'
if as_terminal ls /workspace/servidor >/dev/null 2>&1; then echo "terminal user can open the server terminal folder" >&2; exit 1; fi
if as_terminal curl -fsS --unix-socket /run/agntia-servidor/host.sock http://terminal/terminals >/dev/null 2>&1; then echo "terminal user can reach the server terminal" >&2; exit 1; fi
kill "$hosts_pid" 2>/dev/null || true
echo "server terminal: own user, folder and socket"
kill "$bridge_pid"
wait "$bridge_pid" || true
/usr/local/bin/coder-entrypoint bash -c 'cd /workspace/repos/code-workspace && code-sandbox codex --version'
# Retired harnesses must not be installed in the operational image.
for retired in pi opencode openhands; do
 if /usr/local/bin/coder-entrypoint bash -c 'command -v "$1"' _ "$retired" >/dev/null; then echo "retired engine present: $retired" >&2; exit 1; fi
done
# Codex's own bubblewrap sandbox needs nested user namespaces and is rejected
# inside the existing outer bubblewrap boundary. Do not nest it: the outer
# boundary stays enforced and the bridge uses Codex externalSandbox policy.
# Verify the Codex App Server handshake inside the existing bridge sandbox.
/usr/local/bin/coder-entrypoint node --input-type=commonjs <<'JS'
const { spawn } = require("node:child_process");
const readline = require("node:readline");
const proc = spawn("code-sandbox", ["codex", "app-server"], {
 cwd: "/workspace/repos/code-workspace",
 env: { ...process.env, CODE_SANDBOX_REQUIRED: "1" },
 stdio: ["pipe", "pipe", "inherit"],
});
const rl = readline.createInterface({ input: proc.stdout });
let settled = false;
const timer = setTimeout(() => finish(Error("codex app-server initialize timeout")), 20000);
function finish(error) {
 if (settled) return;
 settled = true;
 clearTimeout(timer);
 rl.close();
 proc.kill("SIGTERM");
 if (error) { console.error(error.message); process.exit(1); }
 console.log("codex app-server: initialize OK inside bridge sandbox");
}
rl.on("line", line => {
 let message;
 try { message = JSON.parse(line); } catch { return; }
 if (message.id !== 0) return;
 if (message.error) return finish(Error("codex app-server initialize error"));
 if (typeof message.result?.userAgent !== "string") return finish(Error("codex app-server missing userAgent"));
 finish();
});
proc.once("error", finish);
proc.once("exit", (code, signal) => {
 if (!settled) finish(Error("codex app-server exited before initialize: " + String(code ?? signal)));
});
proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 0, method: "initialize", params: { clientInfo: { name: "agntia-code-smoke", title: "Agntia Code smoke", version: "0.1.0" } } }) + "\n");
JS
# Exercise linked worktrees and the actual sandbox, with synthetic credentials only.
# Replace the Codex executable temporarily with a deterministic probe after
# verifying the genuine App Server handshake above.
codex_bin="$(command -v codex)"
mv "$codex_bin" "$codex_bin-smoke-original"
trap 'rm -f "$codex_bin"; mv "$codex_bin-smoke-original" "$codex_bin"; kill "$bridge_pid" 2>/dev/null || true' EXIT
cat >"$codex_bin" <<'ENGINE'
#!/bin/bash
set -euo pipefail
[ -z "${CODE_BRIDGE_TOKEN:-}" ]
[ ! -e /workspace/home/.code-pmv/bridge.token ]
[ ! -e /workspace/repos/agente/smoke-marker ]
[ ! -e /workspace/repos/wt-smoke-other ]
[ "$(git branch --show-current)" = code/smoke ]
[ "$(git rev-parse --show-toplevel)" = /workspace/repos/wt-smoke ]
[ "${GH_TOKEN:-}" = synthetic-github-token ]
[ "$(git config --get-all credential.https://github.com.helper | tail -1)" = '!gh auth git-credential' ]
gh --version >/dev/null
git -c user.name=Smoke -c user.email=smoke@example.invalid commit --allow-empty -m sandbox-smoke >/dev/null
printf '%s\n' 'sandbox: worktree commit and GitHub helper OK; sibling checkout and bridge secret hidden'
ENGINE
chmod 0555 "$codex_bin"
/usr/local/bin/coder-entrypoint bash -c '
 set -e
 cd /workspace/repos/code-workspace
 git init -q
 git -c user.name=Smoke -c user.email=smoke@example.invalid commit --allow-empty -m initial >/dev/null
 git worktree add -b code/smoke ../wt-smoke >/dev/null
 git worktree add -b code/smoke-other ../wt-smoke-other >/dev/null
'
/usr/local/bin/coder-entrypoint env CODE_BRIDGE_TOKEN=synthetic-smoke-marker GH_TOKEN=synthetic-github-token node --import tsx --input-type=commonjs <<'JS'
const { spawnSync } = require("node:child_process");
const { codexEnvironment } = require("./apps/server/src/code/providers.ts");
const result=spawnSync("code-sandbox",["codex"],{
 cwd:"/workspace/repos/wt-smoke",
 env:codexEnvironment(process.env),
 stdio:"inherit",
});
if(result.error)throw result.error;
process.exit(result.status ?? 1);
JS
