// Fixture de los tests de CODE_WORK_BRANCH_V1: origin bare, checkout y un clon que avanza main.
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", args, { cwd, encoding: "utf8", env: { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" } }).trim();

/** origin (bare) + checkout clonado + un segundo clon que hace avanzar main. */
export async function fixtureRepo(t: import("node:test").TestContext) {
  const root = await mkdtemp(join(tmpdir(), "code-branch-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const origin = join(root, "origin.git"), checkout = join(root, "agente"), other = join(root, "other");
  git(root, "init", "-q", "--bare", "-b", "main", origin);
  git(root, "clone", "-q", origin, other);
  for (const [k, v] of [["user.email", "t@example.test"], ["user.name", "t"]]) git(other, "config", k, v);
  await writeFile(join(other, "README.md"), "v1\n");
  git(other, "add", "."); git(other, "commit", "-q", "-m", "v1"); git(other, "push", "-q", "origin", "HEAD:main");
  git(root, "clone", "-q", origin, checkout);
  for (const [k, v] of [["user.email", "t@example.test"], ["user.name", "t"]]) git(checkout, "config", k, v);
  // Un clon con el fetch limitado a otra rama deja origin/main viejo sin avisar
  // (LECCIONES 2026-12-08): el preparador debe traer main explicitamente.
  git(checkout, "config", "remote.origin.fetch", "+refs/heads/otra:refs/remotes/origin/otra");
  const advance = async (text: string) => {
    await writeFile(join(other, "README.md"), text);
    git(other, "commit", "-qam", text.trim()); git(other, "push", "-q", "origin", "HEAD:main");
    return git(other, "rev-parse", "HEAD");
  };
  return { root, checkout, advance, git: (...args: string[]) => git(checkout, ...args) };
}

