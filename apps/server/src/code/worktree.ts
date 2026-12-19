import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { lstat, realpath } from "node:fs/promises";
import { join } from "node:path";
import { codingEnvironment } from "./providers.ts";

const exec = promisify(execFile);

// The caller supplies the authorized repository, never a client-selected worktree.
export async function sessionWorktree(root: string, base: string, sessionId: string, create: boolean): Promise<string> {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId) || !/^[a-zA-Z0-9_-]{1,80}$/.test(base)) throw Error("CODE_WORKTREE_INVALID");
  const repository = join(root, base);
  const target = join(root, "wt-" + sessionId);
  const branch = "code/" + sessionId;
  const git = async (cwd: string, ...args: string[]) => (await exec("git", ["-C", cwd, ...args], {
    env: codingEnvironment(process.env), timeout: 120_000, maxBuffer: 1024 * 1024,
  })).stdout.trim();
  if (await realpath(repository) !== repository || await realpath(join(repository, ".git")) !== join(repository, ".git")) throw Error("CODE_WORKTREE_BASE_INVALID");
  const existing = await lstat(target).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return undefined;
    throw error;
  });
  if (!existing) {
    if (!create) throw Error("CODE_WORKTREE_MISSING");
    // Never reset or reuse an orphan branch implicitly.
    await git(repository, "worktree", "add", "-b", branch, target, "HEAD");
  }
  if (await realpath(target) !== target || !(await lstat(target)).isDirectory()) throw Error("CODE_WORKTREE_INVALID");
  if (await git(target, "rev-parse", "--show-toplevel") !== target ||
      await git(target, "rev-parse", "--path-format=absolute", "--git-common-dir") !== join(repository, ".git") ||
      await git(target, "rev-parse", "--absolute-git-dir") !== join(repository, ".git", "worktrees", "wt-" + sessionId) ||
      await git(target, "symbolic-ref", "--short", "HEAD") !== branch) throw Error("CODE_WORKTREE_BINDING_INVALID");
  return target;
}
