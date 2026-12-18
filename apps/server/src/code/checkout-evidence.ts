import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { realpath } from "node:fs/promises";
const exec = promisify(execFile);

// The caller must supply a checkout already authorized by the bridge.
// Remote URL is an observation, not proof of GitHub repository identity.
export async function readLocalCheckoutEvidence(cwd: string) {
  const git = async (...args: string[]) => (await exec("git", ["-C", cwd, ...args], {
    timeout: 5000, maxBuffer: 1024 * 1024, encoding: "utf8",
    env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0" },
  })).stdout.trim();
  const root = await git("rev-parse", "--show-toplevel");
  if (await realpath(root) !== await realpath(cwd)) throw Error("CODE_CHECKOUT_ROOT_MISMATCH");
  const branch = await git("symbolic-ref", "--short", "HEAD");
  const head = await git("rev-parse", "--verify", "HEAD");
  const remote = await git("remote", "get-url", "origin");
  const clean = (await git("status", "--porcelain=v1", "--untracked-files=all")) === "";
  if (!/^[a-f0-9]{40}$/.test(head) || !branch || !remote) throw Error("CODE_CHECKOUT_EVIDENCE_INVALID");
  return { branch, head, remote, clean };
}
