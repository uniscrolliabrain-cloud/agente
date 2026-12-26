// DECISION_CON_EMPRESA_V1 - lo que decide el kernel queda apuntado en la empresa para la que lo decidió.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createGatePorts } from "../../apps/server/src/engine/authority/adapters.ts";

test("la decisión del kernel lleva su empresa", async () => {
  const emitted: unknown[][] = [];
  const ports = createGatePorts({ service: { bus: { emit: async (...args: unknown[]) => { emitted.push(args); } } }, tenants: {}, users: {} } as never);
  await ports.audit("empresa-a", "kernel.operation.denied", { decisionId: "d1", reason: "sin permiso" });
  assert.equal(emitted.length, 1); assert.deepEqual(emitted[0]!.at(-1), { tenantId: "empresa-a" }); assert.match(JSON.stringify(emitted[0]), /sin permiso/);
});
