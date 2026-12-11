import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../../apps/server/src/db.ts";
import {TenantService} from "../../apps/server/src/engine/tenant.ts";
import {CognitionV2Runtime} from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import {installCognitionV2,digest} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type {SystemEvent} from "../../apps/server/src/engine/events/types.ts";
import {testConfig} from "../helpers/config.ts";
test("reported failure produces one private evidence-bound lesson, not a proven cause",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const memberships=new TenantService(db,testConfig());
  for(const tenant of ["A","B"])await memberships.addMembership("alice",tenant,"member");
  await db.put("system","users",{id:"alice",data:{active:true}});
  const runtime=new CognitionV2Runtime(db,db,new Set(["A","B"]),memberships);
  const event:SystemEvent={id:"failure-1",tenantId:"A",owner:"alice",type:"task.failed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),
    source:{kind:"task",id:"task-1"},payload:{title:"Tarea",taskId:"task-1",error:"provider error: private detail"}};
  await runtime.sink.write(event);
  for(let i=0;i<5;i++){await runtime.projector.tick("A");await runtime.receiptMemories.tick("A");}
  const a=await runtime.identity("A","alice","alice","chat"),b=await runtime.identity("B","alice","alice","chat");
  const lessons=(await runtime.memories.recall(a,"semantic")).hits;
  assert.equal(lessons.length,1);assert.equal(lessons[0].epistemic,"hypothesis");
  const body=JSON.parse(lessons[0].body);
  assert.equal(body.errorSignature,digest("provider error: private detail"));assert.equal(body.rootCause,"unknown");
  assert.doesNotMatch(lessons[0].body,/private detail/);
  assert.equal((await runtime.memories.recall(b,"semantic")).hits.length,0);
  await runtime.sink.write(event);
  for(let i=0;i<3;i++){await runtime.projector.tick("A");await runtime.receiptMemories.tick("A");}
  assert.equal((await runtime.memories.recall(a,"semantic")).hits.length,1);
  await runtime.context.projections.revoke("A",event.id);
  assert.equal((await runtime.memories.recall(a,"semantic")).hits.length,0);
 }finally{await db.close();}
});
