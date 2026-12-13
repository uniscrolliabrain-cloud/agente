import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { createRedesPreparationPackage } from "../../apps/server/src/engine/capabilities/redes-package.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

test("AG9 offline SDK -> C8 -> kernel -> worker -> durable receipt",{skip:process.env.AG9_REDES_VERTICAL!=="1"},async t=>{
 const keys=["TENANT_CAPABILITY_BUNDLES","VIVA_DOMAIN_PUBLICATION_REQUIRED","CAPABILITY_RUNNER_PROFILE"] as const;
 const previous=keys.map(k=>process.env[k]);
 t.after(()=>keys.forEach((k,i)=>{const v=previous[i];if(v===undefined)delete process.env[k];else process.env[k]=v;}));
 process.env.TENANT_CAPABILITY_BUNDLES="required";
 process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED="false";
 process.env.CAPABILITY_RUNNER_PROFILE="governed_v2";
 // Import only after installer has placed the actual child tarball.
 const moduleName="agntia-redes";
 const sdk=await import(moduleName);
 const tenant=EMPRESAS.a;
 const {registry,s}=sdk.createPreparationFixture(tenant);
 const expected=sdk.preparePublication(registry,tenant,s);
 const h=await arrancar();t.after(()=>h.cerrar());
 const id="social.publication.prepare",role="ag9-executor";
 let calls=0;
 const pkg=createRedesPreparationPackage({
   resolve:async(ctx,input)=>{
     if(ctx.tenantId!==tenant||input.contentRef!==s.contentRef||input.companyRevision!==s.companyRevision||input.accountBindingId!==s.accountBindingId)throw Error("FIXTURE_SCOPE_DENIED");
     return {tenantId:tenant,actorId:ctx.actorId,revision:"fixture-1",prepare:()=>{calls++;return sdk.preparePublication(registry,tenant,s);}};
   },
   current:async(ctx)=>ctx.tenantId===tenant,
 });
 const manifest=pkg.manifest;
 await installCapabilityPackages({registry:h.server.agent.capabilities,executors:h.server.agent.toolExecutors},[{packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest)}],[pkg]);
 await h.db.put(`${tenant}:${tenant}`,"capability-bundles",{id:"active",tenantId:tenant,version:1,capabilityIds:[id]});
 await h.db.put(`${tenant}:${tenant}`,"agent-roles",{id:role,name:"AG9 fixture executor",sops:[],active:true,allowedTools:[id],permissions:[{resource:"action",actions:["execute"]}],memories:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
 const contract=await h.server.agent.capabilities.get(id);assert.ok(contract);
 const body={schemaVersion:2,id:"ag9-prep",surface:"redes",rationale:"Prepare approved synthetic content",target:{kind:"capability",capabilityId:id,contractDigest:digest(contract)},input:{contentRef:s.contentRef,companyRevision:s.companyRevision,accountBindingId:s.accountBindingId},evidence:[],idempotencyKey:"ag9-preparation-001",executorRoleId:role};
 const result=await h.json<{status:string;taskId:string}>("a","/api/operations",{method:"POST",body});
 assert.equal(result.status,"accepted");
 const replay=await h.json<{taskId:string}>("a","/api/operations",{method:"POST",body});
 assert.equal(replay.taskId,result.taskId);
 const owner=`${tenant}:${h.ownerId}`;
 for(let i=0;i<6;i++){await h.server.agent.worker.tick();const task=await h.db.get<AgentTask>(owner,"tasks",result.taskId);if(task?.status==="succeeded"||task?.status==="failed")break;}
 const task=await h.db.get<AgentTask>(owner,"tasks",result.taskId);
 assert.equal(task?.status,"succeeded",task?.error??"");
 assert.equal(task?.evidence.length,1);
 assert.equal(calls,1);
 assert.equal(expected.published,false);
 const claims=await h.db.list<{capabilityId:string;structuredResult?:{value:unknown;outcome:string}}>(`${tenant}:${tenant}`,"idempotency-claims");
 const receipt=claims.find(c=>c.capabilityId===id)?.structuredResult;
 assert.ok(receipt,"durable step receipt required");
 assert.equal(receipt.outcome,"confirmed");
 assert.deepEqual(receipt.value,expected);
 const foreign=await h.pedir("b","/api/operations",{method:"POST",body:{...body,idempotencyKey:"ag9-foreign-001"}});
 if(foreign.status===200) assert.equal((await foreign.json() as {status:string}).status,"denied");
 else assert.equal(foreign.status,422,"unavailable tenant target rejected at input validation");
 assert.deepEqual(await h.db.list(`${EMPRESAS.b}:${h.ownerId}`,"tasks"),[],"foreign request must not enqueue a task");
 assert.equal(calls,1);
});
