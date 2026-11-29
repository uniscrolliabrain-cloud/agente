import { strict as assert } from "node:assert";
import { test } from "node:test";
import { resolveDemoWorkspaceIntent } from "./intent";
import { WORKSPACE_SCENARIOS } from "./scenarios";

test("LAIA selects the exact record in each demo workspace", () => {
  assert.equal(WORKSPACE_SCENARIOS.length, 34);
  for (const workspace of WORKSPACE_SCENARIOS) {
    for (const record of workspace.records) {
      const intent = resolveDemoWorkspaceIntent(`Abrir ${workspace.name} ${record.id}`);
      assert.equal(intent?.workspace.id, workspace.id);
      assert.equal(intent?.record.id, record.id);
      assert.equal(intent?.verb, "abrir");
    }
  }
});

test("LAIA supports accents and rejects incomplete or unsupported mutations", () => {
  assert.equal(resolveDemoWorkspaceIntent("AVANZAR Facturas CASA BOTANICA")?.record.id, "04-holded:1");
  for (const input of ["avanzar Facturas", "borrar Facturas Casa Botánica", "ver Facturas inexistente"]) {
    assert.equal(resolveDemoWorkspaceIntent(input), null);
  }
});
