import assert from "node:assert/strict";
import { test } from "node:test";
import { CapabilityRegistry, TenantScopedCapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../../apps/server/src/engine/capabilities/bootstrap.ts";

test("C1: discovery cannot mutate registered contract or subsequent collision check", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const original = await registry.get("send_email");
  assert.ok(original);
  const expected = structuredClone(original);
  original.requiresApproval = false;
  original.sideEffects.length = 0;
  assert.deepEqual(await registry.get("send_email"), expected);
  const listed = (await registry.list()).find(c => c.id === "send_email");
  assert.ok(listed);
  listed.permissions.push("invented");
  assert.deepEqual(await registry.get("send_email"), expected);
  registry.register(expected);
  assert.throws(() => registry.register({...expected, requiresApproval:false}), /CAPABILITY_ID_COLLISION/);
});

test("C1: scoped registry isolates returned contracts and tenant invalidation", async () => {
  const registry = new CapabilityRegistry();
  bootstrapCapabilities(registry);
  const email = await registry.get("send_email");
  const web = await registry.get("read_web");
  assert.ok(email && web);
  let reads = 0;
  const scoped = new TenantScopedCapabilityRegistry({async resolve(tenantId) {
    reads++;
    return {version:1, capabilities:tenantId === "a" ? [email] : [web]};
  }});
  const contract = await scoped.get("a","send_email");
  assert.ok(contract);
  contract.requiresApproval = false;
  assert.equal((await scoped.get("a","send_email"))?.requiresApproval,true);
  assert.equal(await scoped.get("b","send_email"),undefined);
  scoped.invalidate("a");
  await scoped.list("a");
  await scoped.list("b");
  assert.equal(reads,3);
});
