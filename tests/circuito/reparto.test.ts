// El reparto de archivos no se solapa y apunta a archivos que existen.
import assert from "node:assert/strict";
import { globSync, existsSync } from "node:fs";
import { test } from "node:test";
import { OWNED, outOfScope } from "../../scripts/circuito.ts";

test("cada archivo tiene un solo responsable y cada agente su ficha", () => {
  const owner = new Map<string, string>();
  assert.equal(Object.keys(OWNED).length, 12);
  for (const [agent, patterns] of Object.entries(OWNED)) {
    assert.ok(existsSync(`docs/operaciones/2026-12-16/circuito-completo/${agent}.md`), agent);
    for (const pattern of patterns) {
      const files = globSync(pattern);
      assert.ok(files.length, `${agent}: ${pattern} no existe`);
      for (const file of files) {
        assert.equal(owner.get(file) ?? agent, agent, `${file} repetido`);
        owner.set(file, agent);
      }
    }
  }
});
test("detecta archivos de integracion y de otro agente, y permite los propios y los nuevos", () => {
  assert.deepEqual(outOfScope("C04", [{ status: "M", path: "apps/server/src/team-routes.ts" }, { status: "A", path: "tests/circuito/c04-team.test.ts" }]), []);
  assert.equal(outOfScope("C04", [{ status: "M", path: "apps/server/src/app.ts" }]).length, 1);
  assert.match(outOfScope("C04", [{ status: "M", path: "apps/server/src/files.ts" }])[0]!, /C08/);
  assert.match(outOfScope("C04", [{ status: "A", path: "apps/web/src/workspaces/cartera-v1/Nuevo.tsx" }])[0]!, /C07/);
});
