import assert from "node:assert/strict";
import { test } from "node:test";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { CapabilityRegistry, TenantScopedCapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { loadCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-loader.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import type { CapabilityPackage } from "../../packages/domain/src/capability-package.ts";

function fixture(id = "fixture-capability"): CapabilityPackage {
  return {
    manifest: { packageName: "@agntia/fixture", version: "1.0.0", contractVersion: 1, origin: "vm",
      capabilities: [capabilityContractSchema.parse({id, name:id, kind:"skill"})] },
    executors: { [id]: async () => ({output:"fixture"}) },
  };
}
const pin = (pkg: CapabilityPackage) => ({packageName:pkg.manifest.packageName, version:pkg.manifest.version,
  origin:pkg.manifest.origin, manifestDigest:digest(pkg.manifest)});

test("C8 loads explicitly pinned contracts into the existing registry without granting tenant access", async () => {
  const pkg = fixture();
  const registry = new CapabilityRegistry();
  const loaded = await loadCapabilityPackages(registry, [pin(pkg)], [pkg]);
  assert.deepEqual(await registry.get("fixture-capability"), pkg.manifest.capabilities[0]);
  assert.equal(loaded.get("fixture-capability"), pkg.executors["fixture-capability"]);
  const scoped = new TenantScopedCapabilityRegistry({async resolve(tenantId) {
    return {version:1, capabilities:tenantId === "a" ? await registry.list() : []};
  }});
  assert.ok(await scoped.get("a","fixture-capability"));
  assert.equal(await scoped.get("b","fixture-capability"), undefined);
});

test("C8 rejects unknown, altered, inherited and colliding executors before registration", async () => {
  const pkg = fixture();
  const registry = new CapabilityRegistry();
  await assert.rejects(loadCapabilityPackages(registry, [], [pkg]), /PACKAGE_NOT_PINNED/);
  await assert.rejects(loadCapabilityPackages(registry, [{...pin(pkg),manifestDigest:"0".repeat(64)}], [pkg]), /PACKAGE_DIGEST_MISMATCH/);
  const inherited = {...pkg, executors:Object.create(pkg.executors)};
  await assert.rejects(loadCapabilityPackages(registry, [pin(pkg)], [inherited]), /PACKAGE_EXECUTOR/);
  assert.deepEqual(await registry.list(), []);
  registry.register(pkg.manifest.capabilities[0]);
  await assert.rejects(loadCapabilityPackages(registry, [pin(pkg)], [pkg]), /PACKAGE_CAPABILITY_COLLISION/);
});
