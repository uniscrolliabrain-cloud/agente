import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {arrancar,EMPRESAS} from "./harness.ts";
import {bindWebstudioCompanySource} from "../../apps/server/src/engine/capabilities/webstudio-package.ts";
import {buildCapabilityInstallations} from "../../apps/server/src/capability-installations.ts";
import {WEBSTUDIO_RELEASE_SHA256} from "../../apps/server/src/engine/capabilities/webstudio-installation.ts";
import {validateCapabilityPackage} from "../../packages/domain/src/capability-package.ts";
import {digest} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type {AgentTask} from "../../packages/domain/src/agent.ts";

test("WebStudio company audit travels through the existing operation worker and persists report evidence",async t=>{
 const keys=["TENANT_CAPABILITY_BUNDLES","VIVA_DOMAIN_PUBLICATION_REQUIRED","CAPABILITY_RUNNER_PROFILE","WEBSTUDIO_C8_ENABLED"] as const;
 const old=keys.map(k=>process.env[k]);t.after(()=>keys.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];}));
 Object.assign(process.env,{TENANT_CAPABILITY_BUNDLES:"required",VIVA_DOMAIN_PUBLICATION_REQUIRED:"false",CAPABILITY_RUNNER_PROFILE:"governed_v2",WEBSTUDIO_C8_ENABLED:"false"});
 const {manifest}=validateCapabilityPackage(bindWebstudioCompanySource({ get: async () => assert.fail("Pin calculation cannot read a company") }));
 const pin={packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest),artifactDigest:WEBSTUDIO_RELEASE_SHA256};
 const h=await arrancar({app:{capabilityInstallations:buildCapabilityInstallations(JSON.stringify([pin]))}});t.after(()=>h.cerrar());
 assert.ok(h.server.installedCapabilityEvidence.some(entry => entry.nativeId === "webstudio.audit.html" && entry.pin?.artifactDigest === WEBSTUDIO_RELEASE_SHA256));
 const id="webstudio.audit.html",role="web-auditor",html="<!doctype html><html><head><title>Fixture</title></head><body><img src=x></body></html>",sha=createHash("sha256").update(html).digest("hex");
 const owner=h.ownerId;
 // Synthetic company graph record, never a production grant.
 await h.db.put(EMPRESAS.a+":"+owner,"business-entities",{id:"homepage",type:"web_artifact",name:"Homepage",status:"approved",version:1,properties:{html,sha256:sha},provenance:{source:"fixture",actor:owner,updatedAt:new Date().toISOString()}});
 await h.db.put(EMPRESAS.a+":"+EMPRESAS.a,"capability-bundles",{id:"active",tenantId:EMPRESAS.a,version:1,capabilityIds:[id]});
 await h.db.put(EMPRESAS.b+":"+EMPRESAS.b,"capability-bundles",{id:"active",tenantId:EMPRESAS.b,version:1,capabilityIds:[]});
 await h.db.put(EMPRESAS.a+":"+EMPRESAS.a,"agent-roles",{id:role,name:"Auditor",sops:[],active:true,allowedTools:[id],permissions:[{resource:"action",actions:["execute"]}],memories:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
 const contract=await h.server.agent.capabilities.get(id);assert.ok(contract);
 const body={schemaVersion:2,id:"web-audit",surface:"webstudio",rationale:"Audit approved company artifact",target:{kind:"capability",capabilityId:id,contractDigest:digest(contract)},input:{artifactRef:"homepage",expectedSha256:sha,version:1},evidence:[],idempotencyKey:"webstudio-vertical-0001",executorRoleId:role};
 const denied=await h.json<{status:string}>("b","/api/operations",{method:"POST",body:{...body,idempotencyKey:"webstudio-cross-0001"}});
 assert.equal(denied.status,"denied");
 const result=await h.json<{status:string;taskId:string}>("a","/api/operations",{method:"POST",body});assert.equal(result.status,"accepted");
 assert.equal((await h.json<{taskId:string}>("a","/api/operations",{method:"POST",body})).taskId,result.taskId);
 for(let i=0;i<6;i++){await h.server.agent.worker.tick();const task=await h.db.get<AgentTask>(EMPRESAS.a+":"+owner,"tasks",result.taskId);if(task?.status==="succeeded"||task?.status==="failed")break;}
 const task=await h.db.get<AgentTask>(EMPRESAS.a+":"+owner,"tasks",result.taskId);assert.equal(task?.status,"succeeded",task?.error??"");assert.equal(task?.evidence.length,1);assert.match(JSON.stringify(task?.state),/img.alt/);assert.match(JSON.stringify(task?.state),/auditDigest/);
});

test("real common bootstrap executes pure WebStudio inspection with durable task receipt",async t=>{
 const keys=["TENANT_CAPABILITY_BUNDLES","VIVA_DOMAIN_PUBLICATION_REQUIRED","CAPABILITY_RUNNER_PROFILE"] as const;
 const old=keys.map(k=>process.env[k]);t.after(()=>keys.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];}));
 Object.assign(process.env,{TENANT_CAPABILITY_BUNDLES:"required",VIVA_DOMAIN_PUBLICATION_REQUIRED:"false",CAPABILITY_RUNNER_PROFILE:"governed_v2"});
 const {createWebstudioInspectionPackage}=await import("../../apps/server/src/engine/capabilities/webstudio-package.ts");
 const {WEBSTUDIO_RELEASE_SHA256}=await import("../../apps/server/src/engine/capabilities/webstudio-installation.ts");
 const {buildCapabilityInstallations}=await import("../../apps/server/src/capability-installations.ts");
 const {validateCapabilityPackage}=await import("../../packages/domain/src/capability-package.ts");
 const {manifest}=validateCapabilityPackage(createWebstudioInspectionPackage());
 const pins=[{packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest),artifactDigest:WEBSTUDIO_RELEASE_SHA256}];
 const h=await arrancar({app:{capabilityInstallations:buildCapabilityInstallations(JSON.stringify(pins))}});t.after(()=>h.cerrar());
 const id="webstudio.artifact.inspect",role="web-inspector",html="<h1>Empresa A</h1>",sha=createHash("sha256").update(html).digest("hex"),owner=h.ownerId;
 await h.db.put(EMPRESAS.a+":"+EMPRESAS.a,"capability-bundles",{id:"active",tenantId:EMPRESAS.a,version:1,capabilityIds:[id]});
 await h.db.put(EMPRESAS.b+":"+EMPRESAS.b,"capability-bundles",{id:"active",tenantId:EMPRESAS.b,version:1,capabilityIds:[]});
 await h.db.put(EMPRESAS.a+":"+EMPRESAS.a,"agent-roles",{id:role,name:"Inspector",sops:[],active:true,allowedTools:[id],permissions:[{resource:"action",actions:["execute"]}],memories:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
 const contract=await h.server.agent.capabilities.get(id);assert.ok(contract);
 const body={schemaVersion:2,id:"web-inspect",surface:"webstudio",rationale:"Inspect supplied synthetic company HTML",target:{kind:"capability",capabilityId:id,contractDigest:digest(contract)},input:{html},evidence:[],idempotencyKey:"webstudio-inspect-0001",executorRoleId:role};
 assert.equal((await h.json<{status:string}>("b","/api/operations",{method:"POST",body})).status,"denied");
 const result=await h.json<{status:string;taskId:string}>("a","/api/operations",{method:"POST",body});assert.equal(result.status,"accepted",JSON.stringify(result));
 assert.equal((await h.json<{taskId:string}>("a","/api/operations",{method:"POST",body})).taskId,result.taskId);
 for(let i=0;i<6;i++){await h.server.agent.worker.tick();const task=await h.db.get<AgentTask>(EMPRESAS.a+":"+owner,"tasks",result.taskId);if(task?.status==="succeeded"||task?.status==="failed")break;}
 const task=await h.db.get<AgentTask>(EMPRESAS.a+":"+owner,"tasks",result.taskId);assert.equal(task?.status,"succeeded",task?.error??"");assert.ok(task?.evidence.some(e=>e.title==="Recibo run"&&e.excerpt?.includes(sha)));assert.match(JSON.stringify(task?.state),new RegExp(sha));assert.equal(await h.db.get(EMPRESAS.b+":"+owner,"tasks",result.taskId),null);
});
