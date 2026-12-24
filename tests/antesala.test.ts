// ANTESALA_V1 - a main solo se llega desde antesala y solo con lo que se ha auditado.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";

const script = resolve("scripts/antesala/informe.mjs");
function repo(t: { after(fn: () => void): void }) {
  const dir = mkdtempSync(join(tmpdir(), "antesala-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args: string[]) =>
    execFileSync(
      "git",
      ["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", ...args],
      { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    ).trim();
  const commit = (path: string, text: string, title = path) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
    git("add", ".");
    git("commit", "-qm", title);
  };
  const run = (env: Record<string, string> = {}) => {
    for (const branch of git("branch", "--format=%(refname:short)").split("\n"))
      git("update-ref", `refs/remotes/origin/${branch}`, branch);
    const informe = join(dir, ".git", "informe.md");
    rmSync(informe, { force: true });
    const result = spawnSync("node", [script], {
      cwd: dir,
      encoding: "utf8",
      env: {
        PATH: process.env.PATH,
        HEAD_REF: "antesala",
        HEAD_REPO: "a/b",
        GITHUB_REPOSITORY: "a/b",
        HEAD_SHA: git("rev-parse", "HEAD"),
        INFORME: informe,
        ...env,
      },
    });
    let text = "";
    try {
      text = readFileSync(informe, "utf8");
    } catch {
      /* sin informe */
    }
    return { status: result.status, text, stderr: result.stderr };
  };
  git("init", "-q", "-b", "main");
  commit("a.txt", "1\n");
  return { git, commit, run };
}

test("no actúa hasta que existe antesala; después rechaza otras ramas y otros repos", (t) => {
  const { git, run } = repo(t);
  assert.equal(run({ HEAD_REF: "otra" }).status, 0);
  git("switch", "-qc", "antesala");
  assert.equal(run({ HEAD_REF: "otra" }).status, 1);
  assert.equal(run({ HEAD_REPO: "ajeno/b" }).status, 1);
  assert.equal(run().status, 0);
});

test("exige que main quede igual que lo auditado, también tras publicar", (t) => {
  const { git, commit, run } = repo(t);
  git("switch", "-qc", "antesala");
  commit("b.txt", "1\n");
  assert.equal(run().status, 0);
  git("switch", "-q", "main");
  git("merge", "-q", "--no-ff", "-m", "publica", "antesala");
  git("switch", "-q", "antesala");
  commit("c.txt", "1\n");
  assert.equal(run().status, 0, "tras un merge commit no hace falta sincronizar");
  git("switch", "-q", "main");
  commit("urgente.txt", "1\n");
  git("switch", "-q", "antesala");
  const behind = run();
  assert.equal(behind.status, 1);
  assert.match(behind.text, /no están en antesala/);
  git("merge", "-q", "--no-edit", "main");
  assert.equal(run().status, 0);
  git("switch", "-q", "main");
  commit("c.txt", "main\n");
  git("switch", "-q", "antesala");
  commit("c.txt", "antesala\n");
  const conflict = run();
  assert.equal(conflict.status, 1);
  assert.match(conflict.text, /conflictos/);
});

test("avisa de las zonas delicadas y no interpreta los títulos", (t) => {
  const { git, commit, run } = repo(t);
  commit("tests/vieja.test.ts", "x\n");
  commit("apps/s.ts", "process.env.YA_ESTABA;\n");
  git("switch", "-qc", "antesala");
  assert.match(run().text, /Nada nuevo/);
  commit(
    "apps/s.ts",
    "process.env.YA_ESTABA;\nprocess.env.CLAVE_NUEVA;\nq('ALTER TABLE records ADD x int');\n",
    "`@alguien` $(touch pwned)",
  );
  commit("package.json", "{}\n");
  git("rm", "-q", "tests/vieja.test.ts");
  git("commit", "-qm", "quita prueba");
  const { status, text, stderr } = run();
  assert.equal(status, 0, stderr);
  for (const expected of [
    /Base de datos.*\(1\)/,
    /Dependencias.*\(1\)/,
    /Pruebas borradas.*\(1\)/,
    /`CLAVE_NUEVA`/,
    /- `[0-9a-f]+ {2}@alguien {2}\$\(touch pwned\)`/,
  ])
    assert.match(text, expected);
  assert.doesNotMatch(text, /YA_ESTABA|Automatizaciones/);
});
