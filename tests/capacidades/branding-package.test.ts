import { test } from "node:test";
import assert from "node:assert/strict";
import { BRANDING_TOKEN_CAPABILITY, createBrandingCapabilityPackage, installBrandingPackage } from "../../apps/server/src/engine/capabilities/branding-package.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

const sourceDigest = "a".repeat(64);
const request = { sourceRef: "brand:approved", sourceDigest, revision: 1 };
const ctx = { tenantId: "tenant-a", actorId: "actor-a", idempotencyKey: "claim-a", signal: new AbortController().signal };
function fixture(tenantId = ctx.tenantId) {
  let calls = 0;
  const pkg = createBrandingCapabilityPackage({
    resolveAuthorizedSnapshot: async () => ({ ...request, tenantId, snapshot: { fixture: true } }),
    compile: (snapshot) => { calls++; return { snapshot }; },
  }, "0.1.0");
  return { pkg, calls: () => calls };
}
test("branding uses parent snapshot and rejects input identity overrides", async () => {
  const { pkg, calls } = fixture();
  const run = pkg.executors[BRANDING_TOKEN_CAPABILITY]!;
  assert.deepEqual(await run(request, ctx), { outcome: "confirmed", output: { snapshot: { fixture: true } } });
  await assert.rejects(run({ ...request, tenantId: "tenant-b" }, ctx));
  await assert.rejects(run({ ...request, revision: 2 }, ctx), /BRANDING_SOURCE_MISMATCH/);
  assert.equal(calls(), 1);
});
test("cross-tenant snapshot and cancellation never reach compiler", async () => {
  const { pkg, calls } = fixture("tenant-b");
  const run = pkg.executors[BRANDING_TOKEN_CAPABILITY]!;
  await assert.rejects(run(request, ctx), /BRANDING_SOURCE_MISMATCH/);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(run(request, { ...ctx, signal: controller.signal }));
  assert.equal(calls(), 0);
});
test("C8 registration requires measured artifact and leaves registry unchanged on failure", async () => {
  const { pkg } = fixture();
  const registry = new CapabilityRegistry(), executors = new Map<string, ToolExecutor>();
  const pin = { packageName: pkg.manifest.packageName, version: pkg.manifest.version,
    origin: pkg.manifest.origin, manifestDigest: digest(pkg.manifest), artifactDigest: "b".repeat(64) };
  await assert.rejects(installBrandingPackage({ registry, executors }, pkg, pin, () => undefined), /ARTIFACT_UNVERIFIED/);
  assert.equal((await registry.list()).length, 0);
  assert.equal(executors.size, 0);
  assert.deepEqual(await installBrandingPackage({ registry, executors }, pkg, pin, () => pin.artifactDigest), [BRANDING_TOKEN_CAPABILITY]);
  assert.equal(executors.size, 1);
});
