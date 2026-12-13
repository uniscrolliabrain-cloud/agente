import assert from "node:assert/strict";
import {test} from "node:test";
import {digest} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import {CapabilityRegistry,TenantScopedCapabilityRegistry} from "../../apps/server/src/engine/capabilities/registry.ts";
import {installWebstudioPackage,webstudioPackage,bindWebstudioCompanySource} from "../../apps/server/src/engine/capabilities/webstudio-package.ts";
import type {ToolExecutor} from "../../apps/server/src/engine/execution/tool-executors.ts";
const id="webstudio.artifact.inspect";
const fixtureDigest="a".repeat(64); // synthetic verifier evidence only
const pin={packageName:webstudioPackage.manifest.packageName,version:webstudioPackage.manifest.version,origin:webstudioPackage.manifest.origin,manifestDigest:digest(webstudioPackage.manifest),artifactDigest:fixtureDigest};
test("WebStudio C8 installation requires trusted evidence and does not grant tenant access",async()=>{
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
 await assert.rejects(installWebstudioPackage({registry,executors},pin,()=>undefined),/PACKAGE_ARTIFACT_UNVERIFIED/);
 assert.equal(executors.size,0);assert.deepEqual(await registry.list(),[]);
 assert.deepEqual(await installWebstudioPackage({registry,executors},pin,()=>fixtureDigest),[id,"webstudio.audit.html"]);
 assert.ok(await registry.get(id));assert.ok(executors.has(id));
 const scoped=new TenantScopedCapabilityRegistry({async resolve(){return {version:1,capabilities:[]};}});
 assert.equal(await scoped.get("tenant-b",id),undefined);
 await assert.rejects(installWebstudioPackage({registry,executors},pin,()=>fixtureDigest),/COLLISION/);
});

test("company artifact binding rejects forged bytes, stale versions, unapproved and cross-scope references",async()=>{
 const {runInTenantScope}=await import("../../apps/server/src/tenant-scope.ts");
 const {createHash}=await import("node:crypto");
 const html="<h1>Test</h1>",sha=createHash("sha256").update(html).digest("hex");
 const row={id:"home",type:"web_artifact",status:"approved",version:1,properties:{html,sha256:sha},provenance:{source:"fixture",actor:"actor"}};
 let current:unknown=row;let reads=0;
 const db={get:async <T>()=>{reads++;return current as T|null;}};
 const execute=bindWebstudioCompanySource(db).executors["webstudio.audit.html"];
 const context={tenantId:"a",actorId:"actor",idempotencyKey:"key",signal:new AbortController().signal};
 const input={artifactRef:"home",expectedSha256:sha,version:1};
 await assert.rejects(execute(input,context),/SOURCE_SCOPE_DENIED/);
 await assert.rejects(runInTenantScope({tenantId:"b",actorId:"actor"},()=>execute(input,context)),/SOURCE_SCOPE_DENIED/);
 assert.equal(reads,0);
 const run=(data:unknown)=>runInTenantScope({tenantId:"a",actorId:"actor"},()=>execute(data,context));
 await assert.rejects(run({...input,html:"forged"}));assert.equal(reads,0);
 await assert.rejects(run({...input,version:2}),/SOURCE_CHANGED/);
 current={...row,status:"draft"};await assert.rejects(run(input));
 current={...row,properties:{html:"altered",sha256:sha}};await assert.rejects(run(input),/SOURCE_CHANGED/);
 current=null;await assert.rejects(run(input));
 current=row;assert.equal((await run(input)).outcome,"confirmed");
});

test("real npm release and common pin register only pure inspection",async()=>{
 const {createWebstudioInspectionPackage}=await import("../../apps/server/src/engine/capabilities/webstudio-package.ts");
 const {WEBSTUDIO_RELEASE_SHA256}=await import("../../apps/server/src/engine/capabilities/webstudio-installation.ts");
 const {buildCapabilityInstallations}=await import("../../apps/server/src/capability-installations.ts");
 const {validateCapabilityPackage}=await import("../../packages/domain/src/capability-package.ts");
 const {manifest}=validateCapabilityPackage(createWebstudioInspectionPackage());
 const valid={packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest),artifactDigest:WEBSTUDIO_RELEASE_SHA256};
 const target={registry:new CapabilityRegistry(),executors:new Map<string,ToolExecutor>()};
 await assert.rejects(buildCapabilityInstallations(JSON.stringify([{...valid,artifactDigest:"0".repeat(64)}]))[0].install(target),/ARTIFACT_PIN_MISMATCH/);
 assert.equal(target.executors.size,0);
 await assert.rejects(buildCapabilityInstallations(JSON.stringify([{...valid,manifestDigest:"0".repeat(64)}]))[0].install(target),/PACKAGE_DIGEST_MISMATCH/);
 assert.equal(target.executors.size,0);
 assert.deepEqual(await buildCapabilityInstallations(JSON.stringify([valid]))[0].install(target),[id]);
 assert.ok(await target.registry.get(id));assert.equal(await target.registry.get("webstudio.audit.html"),undefined);
});
