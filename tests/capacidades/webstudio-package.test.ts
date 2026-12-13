import assert from "node:assert/strict";
import {test} from "node:test";
import {digest} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import {CapabilityRegistry,TenantScopedCapabilityRegistry} from "../../apps/server/src/engine/capabilities/registry.ts";
import {installWebstudioPackage,webstudioPackage} from "../../apps/server/src/engine/capabilities/webstudio-package.ts";
import type {ToolExecutor} from "../../apps/server/src/engine/execution/tool-executors.ts";
const id="webstudio.artifact.inspect";
const fixtureDigest="a".repeat(64); // synthetic verifier evidence only
const pin={packageName:webstudioPackage.manifest.packageName,version:webstudioPackage.manifest.version,origin:webstudioPackage.manifest.origin,manifestDigest:digest(webstudioPackage.manifest),artifactDigest:fixtureDigest};
test("WebStudio C8 installation requires trusted evidence and does not grant tenant access",async()=>{
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
 await assert.rejects(installWebstudioPackage({registry,executors},pin,()=>undefined),/PACKAGE_ARTIFACT_UNVERIFIED/);
 assert.equal(executors.size,0);assert.deepEqual(await registry.list(),[]);
 assert.deepEqual(await installWebstudioPackage({registry,executors},pin,()=>fixtureDigest),[id]);
 assert.ok(await registry.get(id));assert.ok(executors.has(id));
 const scoped=new TenantScopedCapabilityRegistry({async resolve(){return {version:1,capabilities:[]};}});
 assert.equal(await scoped.get("tenant-b",id),undefined);
 await assert.rejects(installWebstudioPackage({registry,executors},pin,()=>fixtureDigest),/COLLISION/);
});
