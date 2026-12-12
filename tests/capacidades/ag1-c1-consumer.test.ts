// AG1 MT01: real C1 registry/bundle consumer, no external effects.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CapabilityRegistry, TenantScopedCapabilityRegistry, capabilityRunnerProfile, capabilityScopeMode, dispatchCapabilityProvider } from "../../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../../apps/server/src/engine/capabilities/bootstrap.ts";
import { resolveTenantCapabilityBundle } from "../../packages/domain/src/capability.ts";
import { singleStep, operationStateSchema } from "../../apps/server/src/engine/authority/operations.ts";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { sops as iadev } from "../../clientes/agntia-iadev/sops.ts";
import { sops as sevende } from "../../clientes/agntia-sevende/sops.ts";

test("C1: installed bootstrap contracts are distinct from tenant publication; fresh lookup sees revocation", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const installed = await registry.list();
  assert.ok(installed.length >= 22);
  assert.equal(new Set(installed.map(c => c.id)).size, installed.length);
  const bundles = new Map([
    ["a", { id: "active", tenantId: "a", version: 1, capabilityIds: ["save_artifact"] }],
    ["b", { id: "active", tenantId: "b", version: 1, capabilityIds: ["read_workspace"] }],
  ]);
  const provider = new TenantScopedCapabilityRegistry({
    async resolve(tenantId) { return resolveTenantCapabilityBundle(bundles.get(tenantId), tenantId, installed); },
  });
  const mode = capabilityScopeMode({ TENANT_CAPABILITY_BUNDLES: "required" });
  assert.equal(capabilityRunnerProfile(mode, {}), "governed_v2");
  assert.throws(() => capabilityRunnerProfile(mode, { CAPABILITY_RUNNER_PROFILE: "legacy_v1" }));
  assert.equal(dispatchCapabilityProvider(mode, provider), provider);
  assert.ok(await provider.get("a", "save_artifact"));
  assert.equal(await provider.get("b", "save_artifact"), undefined);
  assert.equal(await provider.get("a", "send_email"), undefined);
  const copy = await provider.get("a", "save_artifact");
  assert.ok(copy);
  copy.requiresApproval = true;
  assert.equal((await provider.get("a", "save_artifact"))?.requiresApproval, false);
  bundles.set("a", { id: "active", tenantId: "a", version: 2, capabilityIds: [] });
  assert.equal(await provider.getFresh("a", "save_artifact"), undefined);
  assert.equal(await provider.get("a", "save_artifact"), undefined);
  assert.ok(await provider.get("b", "read_workspace"));
  await assert.rejects(() => provider.list("unknown"));
});

test("C1: bundle rejects unknown ids, duplicates and foreign tenant", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const installed = await registry.list();
  for (const [tenantId, capabilityIds] of [
    ["b", ["save_artifact"]], ["a", ["not-installed"]], ["a", ["save_artifact", "save_artifact"]],
  ] as const) {
    assert.throws(() => resolveTenantCapabilityBundle({ id: "active", tenantId, version: 1, capabilityIds: [...capabilityIds] }, "a", installed));
  }
});

test("C1: three legacy SOP catalogues reference installed tools, not proof of v2 equivalence", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const installed = new Set((await registry.list()).map(c => c.id));
  const companies = [agencySops, iadev, sevende];
  assert.equal(companies.reduce((n, sops) => n + sops.length, 0), 35);
  for (const sops of companies) {
    assert.equal(new Set(sops.map(s => s.id)).size, sops.length);
    for (const sop of sops) for (const step of sop.steps) {
      assert.ok(sop.allowedTools.includes(step.tool), sop.id + ":" + step.tool);
      assert.ok(installed.has(step.tool), sop.id + ":" + step.tool);
    }
  }
});

test("C1: operation state accepts pinned single-step target and rejects invalid digest", () => {
  const state = { decisionId: "decision", procedure: singleStep("save_artifact"),
    digests: { save_artifact: "a".repeat(64) }, input: {}, operation: "save_artifact", requiresApproval: false };
  assert.equal(operationStateSchema.parse(state).procedure.steps[0]?.capabilityId, "save_artifact");
  assert.equal(operationStateSchema.safeParse({ ...state, digests: { save_artifact: "bad" } }).success, false);
});
