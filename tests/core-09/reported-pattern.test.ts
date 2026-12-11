import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../../apps/server/src/db.ts";
import {TenantService} from "../../apps/server/src/engine/tenant.ts";
import {CognitionV2Runtime} from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import {installCognitionV2} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type {SystemEvent} from "../../apps/server/src/engine/events/types.ts";
import {testConfig} from "../helpers/config.ts";
test("reported SOP patterns reuse ordered signatures without claiming verified success",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const memberships=new TenantService(db,testConfig());
  for(const tenant of ["A","B"])await memberships.addMembership("alice",tenant,"member");
  await db.put("system","users",{id:"alice",data:{active:true}});
  const runtime=new CognitionV2Runtime(db,db,new Set(["A","B"]),memberships);
  const event=(taskId:string):SystemEvent=>({id:"report-"+taskId,tenantId:"A",owner:"alice",type:"sop.step_completed",schemaVersion:"1.0",
    emittedAt:new Date().toISOString(),source:{kind:"task",id:taskId},payload:{taskId,sopId:"s",stepId:"step",index:0,title:"Paso"}});
  await runtime.sink.write(event("one"));
  for(let i=0;i<4;i++){await runtime.projector.tick("A");await runtime.receiptMemories.tick("A");}
  const a=await runtime.identity("A","alice","alice","chat"),b=await runtime.identity("B","alice","alice","chat");
  assert.equal((await runtime.memories.recall(a,"semantic")).hits.length,0);
  await runtime.sink.write(event("two"));
  for(let i=0;i<5;i++){await runtime.projector.tick("A");await runtime.receiptMemories.tick("A");}
  const patterns=(await runtime.memories.recall(a,"semantic")).hits;
  assert.equal(patterns.length,1);assert.equal(patterns[0].epistemic,"hypothesis");assert.equal(patterns[0].evidence.length,2);
  assert.equal(JSON.parse(patterns[0].body).effectConfirmation,"not_established");
  assert.equal((await runtime.memories.recall(b,"semantic")).hits.length,0);
  await runtime.context.projections.revoke("A","report-one");
  assert.equal((await runtime.memories.recall(a,"semantic")).hits.length,0);
 }finally{await db.close();}
});
