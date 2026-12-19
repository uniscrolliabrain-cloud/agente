import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, realpath, rm, writeFile, readFile, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sessionWorktree } from "./worktree.ts";
import { codexEnvironment, codingEnvironment } from "./providers.ts";

test("session worktrees preserve independent files, branches and continuity", async () => {
  const temp = await mkdtemp(join(tmpdir(), "code-worktrees-"));
  try {
    const root = await realpath(temp);
    const base = join(root, "code-workspace");
    await mkdir(base);
    const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git(base, "init", "-b", "main");
    await writeFile(join(base, "file.txt"), "initial");
    git(base, "add", "file.txt");
    git(base, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "initial");
    const a = await sessionWorktree(root, "code-workspace", "a", true);
    const b = await sessionWorktree(root, "code-workspace", "b", true);
    assert.notEqual(a, b);
    await writeFile(join(a, "file.txt"), "changed");
    git(a, "add", "file.txt");
    git(a, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "session a");
    assert.equal(await readFile(join(b, "file.txt"), "utf8"), "initial");
    assert.equal(await readFile(join(base, "file.txt"), "utf8"), "initial");
    assert.equal(await sessionWorktree(root, "code-workspace", "a", false), a);
    assert.equal(git(a, "branch", "--show-current"), "code/a");
    assert.equal(git(b, "branch", "--show-current"), "code/b");
    await assert.rejects(sessionWorktree(root, "code-workspace", "missing", false), /CODE_WORKTREE_MISSING/);
    await assert.rejects(sessionWorktree(root, "code-workspace", "../escape", true), /CODE_WORKTREE_INVALID/);
    await symlink(a, join(root, "wt-alias"));
    await assert.rejects(sessionWorktree(root, "code-workspace", "alias", true), /CODE_WORKTREE_INVALID/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});

test("only explicit GitHub and inference credentials reach Codex", () => {
  const env = { AGNTIA_CODE: "synthetic-inference", GH_TOKEN: "synthetic-gh", GITHUB_TOKEN: "synthetic-github", CODE_BRIDGE_TOKEN: "private", DATABASE_URL: "private", OPENROUTER_API_KEY: "private" };
  assert.deepEqual(codingEnvironment(env), {});
  assert.deepEqual(codexEnvironment(env), { AGNTIA_CODE: env.AGNTIA_CODE, GH_TOKEN: env.GH_TOKEN, GITHUB_TOKEN: env.GITHUB_TOKEN });
});
