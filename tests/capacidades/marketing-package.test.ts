import { test } from "node:test";
import { buildCapabilityInstallations } from "../../apps/server/src/capability-installations.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import assert from "node:assert/strict";
import { createMarketingCapabilityPackage, installMarketingFromHost } from "../../apps/server/src/engine/capabilities/marketing-package.ts";
import { stageCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-loader.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

const id = "marketing_segment_audience";
const input = {snapshotRef:"snapshot-1",criteriaRef:"criteria-1",revision:"rev-1"};
const ctx = {tenantId:"tenant-1",actorId:"actor-1",idempotencyKey:"claim-1",signal:new AbortController().signal};
const resolved = {...input,tenantId:ctx.tenantId,actorId:ctx.actorId,revision:"rev-1",payload:{...input,opaque:true}};
test("marketing C8 stages only pinned reference-only capacity", async () => {
  const pkg = createMarketingCapabilityPackage({segmentAuthorizedSnapshot: p => p}, {
    resolve:async()=>resolved,current:async()=>true,
  });
  const pin = {packageName:pkg.manifest.packageName,version:pkg.manifest.version,origin:pkg.manifest.origin,manifestDigest:digest(pkg.manifest)};
  assert.throws(()=>stageCapabilityPackages([], [pkg]), /PACKAGE_NOT_PINNED/);
  const staged = stageCapabilityPackages([pin],[pkg]);
  assert.deepEqual(staged.contracts.map(c=>c.id),[id]);
  assert.equal(staged.contracts[0]?.requiresApproval,true);
  assert.deepEqual(await staged.executors.get(id)!(input,ctx),{outcome:"confirmed",output:{...input,opaque:true}});
});
test("rejects foreign tenant, untrusted input and missing claim before SDK invocation", async()=>{
  let calls=0;
  const pkg=createMarketingCapabilityPackage({segmentAuthorizedSnapshot:()=>{calls++;return {};}},{
    resolve:async()=>({...resolved,tenantId:"other"}),current:async()=>true,
  });
  await assert.rejects(pkg.executors[id]!(input,ctx),/MARKETING_SCOPE_MISMATCH/);
  await assert.rejects(pkg.executors[id]!({...input,tenantId:"other"},ctx));
  await assert.rejects(pkg.executors[id]!(input,{...ctx,idempotencyKey:""}),/MARKETING_CLAIM_REQUIRED/);
  assert.equal(calls,0);
});
test("revoked authority suppresses result",async()=>{
  let checks=0;
  const pkg=createMarketingCapabilityPackage({segmentAuthorizedSnapshot:()=>({secret:"fixture"})},{
    resolve:async()=>resolved,current:async()=>++checks===1,
  });
  await assert.rejects(pkg.executors[id]!(input,ctx),/MARKETING_REVOKED/);
});

test("marketing stays off the default pin map and requires trusted ports and verified artifact", async () => {
  const sdk = { segmentAuthorizedSnapshot: (p: unknown) => p };
  const parent = { resolve: async () => resolved, current: async () => true };
  const pkg = createMarketingCapabilityPackage(sdk, parent);
  const pin = { packageName: pkg.manifest.packageName, version: pkg.manifest.version,
    origin: pkg.manifest.origin, manifestDigest: digest(pkg.manifest), artifactDigest: "a".repeat(64) };
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([pin])), /CHILD_PACKAGE_UNSUPPORTED/);
  const target = { registry: new CapabilityRegistry(), executors: new Map() };
  await assert.rejects(installMarketingFromHost(target, pin), /MARKETING_TRUSTED_HOST_PORTS_REQUIRED/);
  const marketing = { sdk, parent, verifyArtifact: () => undefined };
  await assert.rejects(installMarketingFromHost({ ...target, marketing }, pin), /PACKAGE_ARTIFACT_UNVERIFIED/);
  assert.equal(target.executors.size, 0);
  assert.deepEqual(await installMarketingFromHost({
    ...target, marketing: { ...marketing, verifyArtifact: () => pin.artifactDigest },
  }, pin), [id]);
  assert.equal(target.executors.size, 1);
});
