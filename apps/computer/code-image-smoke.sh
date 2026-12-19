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
mv /usr/local/bin/pi /usr/local/bin/pi-smoke-original
cat >/usr/local/bin/pi <<'ENGINE'
#!/bin/sh
set -eu
[ -z "${CODE_BRIDGE_TOKEN:-}" ]
[ ! -e /workspace/home/.code-pmv/bridge.token ]
[ ! -e /workspace/repos/agente/smoke-marker ]
[ -d /workspace/repos/code-workspace/.git ]
printf '%s\n' 'sandbox: checkout visible, bridge credential and maintenance checkout hidden'
ENGINE
chmod 0555 /usr/local/bin/pi
/usr/local/bin/coder-entrypoint env CODE_BRIDGE_TOKEN=synthetic-smoke-marker node --import tsx --input-type=commonjs <<'JS'
const { spawnSync } = require("node:child_process");
const { codingEnvironment } = require("./apps/server/src/code/providers.ts");
const result=spawnSync("code-sandbox",["pi"],{
 cwd:"/workspace/repos/code-workspace",
 env:codingEnvironment(process.env,true),
 stdio:"inherit",
});
if(result.error)throw result.error;
process.exit(result.status ?? 1);
JS
