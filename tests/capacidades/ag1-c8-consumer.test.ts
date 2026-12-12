// MT02: exercise actual C8 installation and runner map, never a provider.
import assert from "node:assert/strict";
import { test } from "node:test";
import { capabilityContractSchema, resolveTenantCapabilityBundle } from "../../packages/domain/src/capability.ts";
import { capabilityPackageManifestSchema, type CapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import { CapabilityRegistry, TenantScopedCapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { installCapabilityPackages, packageExecutorTool } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { CapabilityRunner } from "../../apps/server/src/engine/execution/capability-runner.ts";
import { classifyAdapterFailure } from "../../apps/server/src/engine/execution/outcome.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";
import type { ExecutionContext } from "../../packages/domain/src/index.ts";

const ctx: ExecutionContext = { tenantId: "a", owner: "owner", actorId: "actor", roleId: "role", role: "agent", requestId: "request", taskId: "task" };
const fixture = (id: string, name = id): CapabilityPackage => ({
  manifest: capabilityPackageManifestSchema.parse({ packageName: name, version: "1.0.0", origin: "fixture", contractVersion: 1,
    capabilities: [capabilityContractSchema.parse({ id, name: id, kind: "tool", sideEffects: [{ kind: "read", target: "fixture", reversible: true }] })] }),
  executors: { [id]: async (input, c) => ({ output: { input, tenant: c.tenantId, actor: c.actorId } }) },
});
const pin = (p: CapabilityPackage) => ({ packageName: p.manifest.packageName, version: p.manifest.version, origin: p.manifest.origin, manifestDigest: digest(p.manifest) });
const target = () => ({ registry: new CapabilityRegistry(), executors: new Map<string, ToolExecutor>() });

test("C8: invalid second package does not partially install the first", async () => {
  const a = fixture("fixture.a"), b = fixture("fixture.b");
  for (const bad of [{ ...pin(b), version: "2.0.0" }, { ...pin(b), manifestDigest: "0".repeat(64) }, { ...pin(b), origin: "other" }]) {
    const t = target();
    await assert.rejects(() => installCapabilityPackages(t, [pin(a), bad], [a, b]));
    assert.deepEqual(await t.registry.list(), []);
    assert.equal(t.executors.size, 0);
  }
  const t = target();
  await assert.rejects(() => installCapabilityPackages(t, [pin(a), pin(b)], [a]), /PACKAGE_PIN_MISSING/);
  assert.equal((await t.registry.list()).length, 0);
});

test("C8: registry and executor collisions preserve previously installed package", async () => {
  const t = target(), a = fixture("fixture.a"), b = fixture("fixture.a", "other-package");
  assert.deepEqual(await installCapabilityPackages(t, [pin(a)], [a]), ["fixture.a"]);
  const original = t.executors.get("fixture.a");
  await assert.rejects(() => installCapabilityPackages(t, [pin(b)], [b]), /PACKAGE_EXECUTOR_COLLISION/);
  assert.equal(t.executors.get("fixture.a"), original);
  assert.equal((await t.registry.list()).length, 1);
  const u = target();
  u.registry.register(a.manifest.capabilities[0]!);
  await assert.rejects(() => installCapabilityPackages(u, [pin(b)], [b]), /PACKAGE_CAPABILITY_COLLISION/);
  assert.equal(u.executors.size, 0);
});

test("C8: installed read reaches existing runner only through selected tenant bundle", async () => {
  const t = target(), p = fixture("fixture.read");
  let calls = 0;
  const pkg: CapabilityPackage = { ...p, executors: { "fixture.read": async (_input, c) => { calls++; return { output: c.tenantId }; } } };
  await installCapabilityPackages(t, [pin(pkg)], [pkg]);
  let enabled = true;
  const provider = new TenantScopedCapabilityRegistry({ async resolve(tenantId) {
    return resolveTenantCapabilityBundle({ id: "active", tenantId, version: enabled ? 1 : 2,
      capabilityIds: tenantId === "a" && enabled ? ["fixture.read"] : [] }, tenantId, await t.registry.list());
  } }, 0);
  const runner = new CapabilityRunner(t.registry, t.executors, undefined, undefined, undefined, "legacy_v1", undefined, provider);
  const step = { id: "read", title: "Read", capabilityId: "fixture.read", dependsOn: [], status: "pending" as const, inputs: {} };
  await runner.run(ctx, step);
  assert.equal(calls, 1);
  await assert.rejects(() => runner.run({ ...ctx, tenantId: "b" }, step));
  enabled = false;
  await assert.rejects(() => runner.run(ctx, step));
  assert.equal(calls, 1);
});

test("C8: adapter preserves trusted context, claim key and declared uncertain failure", async () => {
  const payload = { tenantId: "forged", nested: { n: 1 } };
  const tool = packageExecutorTool(async (raw, c) => {
    assert.equal(c.tenantId, "a"); assert.equal(c.actorId, "actor"); assert.equal(c.idempotencyKey, "claim-key");
    assert.ok(c.signal instanceof AbortSignal);
    (raw as typeof payload).nested.n = 2;
    throw Object.assign(Error("fixture accepted only"), { outcome: "accepted" });
  }, { id: "fixture.review", requiresApproval: true });
  await assert.rejects(() => tool.run(ctx, "fixture.review", { kind: "review", data: payload },
    { key: "claim-key", scope: "computer", createdAt: "2026-12-12T00:00:00Z" }), error => {
      assert.equal(classifyAdapterFailure(error).outcome, "accepted");
      assert.equal(classifyAdapterFailure(error).retrySafe, false);
      return true;
    });
  assert.equal(payload.nested.n, 1);
  await assert.rejects(() => tool.run(ctx, "wrong", {}), /PACKAGE_CAPABILITY_MISMATCH/);
  await assert.rejects(() => tool.run(ctx, "fixture.review", {}), /PACKAGE_INPUT_REQUIRED/);
});
