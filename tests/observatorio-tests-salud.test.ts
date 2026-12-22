import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/observe/tests-salud.ts", import.meta.url));
const tap = (body: string, counts = "# tests 1\n# pass 1\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0\n# duration_ms 12") => `TAP version 13\n${body}\n${counts}\n`;

function fixture(run: (root: string, report: (name: string, log?: string, previous?: string) => { md: string; data: { complete: boolean; comparable: boolean; summary: Record<string, number>; newlyFailing: string[]; fixed: string[]; vanished: string[] | null } }) => void) {
  const root = mkdtempSync(join(tmpdir(), "observatorio-tests-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: root });
    const report = (name: string, log?: string, previous?: string) => {
      const path = join(root, name + ".log");
      if (log !== undefined) writeFileSync(path, log);
      const dir = join(root, name);
      execFileSync(process.execPath, ["--experimental-strip-types", script, "--log", path, "--dir", dir, ...(previous ? ["--previous", join(root, previous)] : [])], { cwd: root });
      return { md: readFileSync(join(dir, "tests-salud.md"), "utf8"), data: JSON.parse(readFileSync(join(dir, "tests-salud.json"), "utf8")).data };
    };
    run(root, report);
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test("observatorio: un log ausente no equivale a cero tests ni cero fallos", () => fixture((_root, report) => {
  const r = report("missing");
  assert.equal(r.data.complete, false);
  assert.equal(r.data.comparable, false);
  assert.equal(r.data.vanished, null);
  assert.match(r.md, /Tests: NO_DATA · pasan NO_DATA · fallan NO_DATA/);
  assert.match(r.md, /Duración de la suite: NO_DATA/);
}));

test("observatorio: no declara ausentes con TAP truncado ni base histórica incompatible", () => fixture((root, report) => {
  report("before", tap("ok 1 - A"));
  const partial = report("partial", "TAP version 13\n", "before");
  assert.equal(partial.data.complete, false);
  assert.equal(partial.data.vanished, null);
  mkdirSync(join(root, "old"));
  writeFileSync(join(root, "old", "tests-salud.json"), JSON.stringify({ data: { complete: true, tests: [{ name: "old", ok: true, skip: false }], summary: { tests: 1 } } }));
  assert.equal(report("after", tap("ok 1 - B"), "old").data.comparable, false);
}));

test("observatorio: compara registros de primer nivel solo cuando la evidencia es comparable", () => fixture((_root, report) => {
  report("before", tap("ok 1 - A"));
  const after = report("after", tap("ok 1 - B"), "before");
  assert.equal(after.data.comparable, true);
  assert.deepEqual(after.data.vanished, ["A"]);
  assert.match(after.md, /solo registros TAP de primer nivel/);
}));

test("observatorio: nombres duplicados y TODO no se convierten en regresiones", () => fixture((_root, report) => {
  report("before", tap("ok 1 - A\nok 2 - A", "# tests 2\n# pass 2\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0\n# duration_ms 12"));
  const after = report("after", tap("not ok 1 - A\nnot ok 2 - pendiente # TODO", "# tests 2\n# pass 0\n# fail 1\n# cancelled 0\n# skipped 0\n# todo 1\n# duration_ms 12"), "before");
  assert.equal(after.data.comparable, true);
  assert.deepEqual(after.data.newlyFailing, []);
  assert.deepEqual(after.data.vanished, []);
  assert.match(after.md, /Nombres ambiguos excluidos de la comparación: 1/);
  assert.match(after.md, /Registros fallidos observados · 1/);
}));

test("observatorio: inventario raíz incluye web y no califica otras suites como nunca ejecutadas", () => fixture((root, report) => {
  for (const file of ["tests/a.test.ts", "apps/web/tests/b.test.ts", "apps/web/tests/nested/excluded.test.ts", "apps/server/src/code/focal.test.ts"]) {
    mkdirSync(join(root, file, ".."), { recursive: true });
    writeFileSync(join(root, file), "");
  }
  execFileSync("git", ["add", "."], { cwd: root });
  const r = report("inventory", tap("ok 1 - A"));
  assert.match(r.md, /Ficheros seleccionables por la suite raíz: 2/);
  assert.match(r.md, /fuera de su selección: 1 \(pueden pertenecer a otras suites\)/);
  assert.match(r.md, /`apps\/web\/tests` 1/);
}));
