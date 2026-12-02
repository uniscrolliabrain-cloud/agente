// Minimal founder terminal: existing tmux PTY, HTTP snapshots and input.
// No extra terminal daemon or dependency. Shell is intentionally trusted.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { realpath, stat } from "node:fs/promises";
import { resolve, relative, isAbsolute } from "node:path";
import { codeReposRoot } from "./state.ts";
const exec = promisify(execFile);
const target = "founder";
const environment = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== "CODE_BRIDGE_TOKEN"));
async function tmux(args: string[]) {
  return exec("tmux", ["-L", process.env.CODE_TMUX_SOCKET ?? "agntia-code-pmv", "-f", "/dev/null", ...args], {
    env: environment, timeout: 5000, maxBuffer: 1024 * 1024,
  });
}
export async function terminalExists() {
  try { await tmux(["has-session", "-t", "=" + target]); return true; }
  catch (error) {
    const e = error as { code?: number | string; stderr?: string };
    if (e.code === 1 && /no server running|no sessions|can't find session|failed to connect to server|error connecting/i.test(e.stderr ?? "")) return false;
    throw error;
  }
}
export async function openTerminal(checkout: string) {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(checkout)) throw Error("INVALID_CHECKOUT");
  if (await terminalExists()) return false;
  const root = await realpath(codeReposRoot());
  const cwd = await realpath(resolve(root, checkout));
  const rel = relative(root, cwd);
  if (!rel || rel === ".." || rel.startsWith("../") || isAbsolute(rel) || !(await stat(cwd)).isDirectory()) throw Error("INVALID_CHECKOUT");
  await tmux(["new-session", "-d", "-s", target, "-x", "120", "-y", "35", "-c", cwd, "bash", "--noprofile", "--norc"]);
  return true;
}
export async function terminalSnapshot() {
  if (!await terminalExists()) return { open: false, output: "" };
  const result = await tmux(["capture-pane", "-p", "-J", "-S", "-500", "-t", target + ":0.0"]);
  return { open: true, output: result.stdout };
}
export async function terminalInput(text: string, key: "Enter" | "C-c" | "Tab" | "Up" | "Down" | "Escape" | "BSpace") {
  if (text.length > 4096 || /[\x00-\x1f\x7f]/.test(text)) throw Error("INVALID_TERMINAL_INPUT");
  if (!await terminalExists()) throw Error("TERMINAL_NOT_OPEN");
  if (text) await tmux(["send-keys", "-t", target + ":0.0", "-l", "--", text]);
  await tmux(["send-keys", "-t", target + ":0.0", key]);
}
export async function closeTerminal() {
  if (await terminalExists()) await tmux(["kill-session", "-t", "=" + target]);
}
