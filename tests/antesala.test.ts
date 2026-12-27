// ANTESALA_V1 - a main solo se llega desde antesala y solo con lo que se ha auditado.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import { antesalaRoutes, interruptor } from "../apps/server/src/antesala.ts";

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

test("apagada en Ajustes, una rama propia va directa; una ajena no", (t) => {
  const { git, commit, run } = repo(t);
  git("branch", "antesala"); git("switch", "-qc", "arreglo"); commit("b.txt", "1\n");
  assert.equal(run({ HEAD_REF: "arreglo" }).status, 1);
  assert.equal(run({ HEAD_REF: "arreglo", ANTESALA: "apagada" }).status, 0);
  assert.equal(run({ HEAD_REF: "arreglo", ANTESALA: "apagada", HEAD_REPO: "ajeno/b" }).status, 1);
  git("switch", "-q", "main"); commit("c.txt", "1\n"); git("switch", "-q", "arreglo");
  assert.equal(run({ HEAD_REF: "arreglo", ANTESALA: "apagada" }).status, 1, "tiene que llevar lo último de main");
});

test("el interruptor: sin él no hay nada que tocar, y solo lo cambia quien puede", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "llave-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const llave = interruptor(dir); let puede = false;
  const app = new Hono<any>(); app.use(async (c, next) => { c.set("owner", "ana"); c.set("ctx", { tenantId: "t", owner: "ana", actor: { kind: "human", userId: "ana" } }); await next(); });
  app.route("/", antesalaRoutes(llave, async () => puede)); app.onError((e, c) => c.json({}, (e as unknown as { status: 500 }).status));
  const pon = (body: unknown) => app.request("/", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  assert.deepEqual(llave.lee(), { hay: false, encendida: true });
  assert.equal((await pon({ encendida: false })).status, 403); puede = true;
  assert.equal((await pon({ encendida: false })).status, 404);
  writeFileSync(join(dir, "antesala-interruptor"), "1\n");
  assert.equal((await pon({ encendida: "no" })).status, 422);
  assert.deepEqual(await (await pon({ encendida: false })).json(), { hay: true, encendida: false });
  assert.equal(readFileSync(join(dir, "antesala-interruptor"), "utf8"), "0\n");
});
