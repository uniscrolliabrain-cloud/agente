// Campaign core-20 aspect 04, PS-01 (C02, C03 normalizacion): el registro no
// sobrescribe en silencio un ID existente con otro contrato, y un ID declarado
// por dos workspaces no se elige arbitrariamente.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../../apps/server/src/engine/capabilities/bootstrap.ts";
import { bridgeWorkspaceCapabilities, WorkspaceModuleRegistry } from "../../apps/server/src/engine/workspaces/index.ts";
import { ALL_WORKSPACES } from "../../packages/workspaces/src/index.ts";

test("C02: a different contract under an existing id is a collision; the same contract is idempotent", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const original = (await registry.get("save_artifact"))!;
  registry.register(structuredClone(original));
  assert.deepEqual(await registry.get("save_artifact"), original);
  assert.throws(() => registry.register({ ...structuredClone(original), risk: "high", description: "otra operacion" }), /CAPABILITY_ID_COLLISION/);
  assert.equal((await registry.get("save_artifact"))?.risk, original.risk, "the original contract was not overwritten");
});

test("C03: a malformed contract is rejected at registration", () => {
  const registry = new CapabilityRegistry();
  assert.throws(() => registry.register({ id: "", kind: "tool" } as never));
});

test("C02: an id declared by two workspaces is reported ambiguous and not registered", async () => {
  const modules = new WorkspaceModuleRegistry();
  modules.registerAll(ALL_WORKSPACES);
  const registry = new CapabilityRegistry();
  const ambiguous: string[] = [];
  const count = bridgeWorkspaceCapabilities(registry, modules.list(), (id) => ambiguous.push(id));
  assert.deepEqual(ambiguous, ["refund.issue"], "stripe and shopify both declare refund.issue");
  assert.equal(await registry.get("refund.issue"), undefined, "neither stripe nor shopify silently wins");
  assert.equal(count, (await registry.list()).length);
  assert.ok(count >= 230);
});
