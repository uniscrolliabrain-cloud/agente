import assert from "node:assert/strict";
import {test} from "node:test";
import {digest} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import {CapabilityRegistry,TenantScopedCapabilityRegistry} from "../../apps/server/src/engine/capabilities/registry.ts";
import {installWebstudioPackage,webstudioPackage,mountWebstudioFromDeployment,bindWebstudioCompanySource} from "../../apps/server/src/engine/capabilities/webstudio-package.ts";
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

test("deployment flag is off by default and rejects legacy or missing pins",async()=>{
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>(),target={registry,executors};
 assert.deepEqual(await mountWebstudioFromDeployment(target,"legacy",{}),[]);
 await assert.rejects(mountWebstudioFromDeployment(target,"legacy",{WEBSTUDIO_C8_ENABLED:"true"}),/TENANT_SCOPE_REQUIRED/);
 await assert.rejects(mountWebstudioFromDeployment(target,"tenant",{WEBSTUDIO_C8_ENABLED:"true"}),/PINS_REQUIRED/);
 assert.equal(executors.size,0);
});
test("deployment measures actual vendor bytes before registration",async()=>{
 const {createHash}=await import("node:crypto");
 const {readFile}=await import("node:fs/promises");
 const artifactHash=createHash("sha256");
 for(const name of ["audit-html.mjs","index.mjs"]){const bytes=await readFile(new URL("../../vendor/webstudio-capabilities/"+name,import.meta.url));artifactHash.update(name+"\0"+bytes.length+"\0").update(bytes);}
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>(),target={registry,executors};
 const db={get:async <T>()=>null as T|null};
 const env={WEBSTUDIO_C8_ENABLED:"true",WEBSTUDIO_C8_MANIFEST_SHA256:digest(bindWebstudioCompanySource(db).manifest),WEBSTUDIO_C8_ARTIFACT_SHA256:"0".repeat(64)};
 await assert.rejects(mountWebstudioFromDeployment(target,"tenant",env,db),/ARTIFACT_UNVERIFIED/);
 assert.equal(executors.size,0);
 assert.deepEqual(await mountWebstudioFromDeployment(target,"tenant",{...env,WEBSTUDIO_C8_ARTIFACT_SHA256:artifactHash.digest("hex")},db),[id,"webstudio.audit.html"]);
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
