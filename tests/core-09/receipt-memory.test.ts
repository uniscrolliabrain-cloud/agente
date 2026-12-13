import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { SystemEvent } from "../../apps/server/src/engine/events/types.ts";
import { testConfig } from "../helpers/config.ts";
test("C3 durable receipts produce private reported memories once and respect revocation",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const memberships=new TenantService(db,testConfig());
  for(const tenant of ["A","B"]) await memberships.addMembership("alice",tenant,"member");
  await db.put("system","users",{id:"alice",data:{active:true}});
  const runtime=new CognitionV2Runtime(db,db,new Set(["A","B"]),memberships);
  const event:SystemEvent={id:"receipt-step",tenantId:"A",owner:"alice",type:"sop.step_completed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"sop",id:"task"},payload:{sopId:"s",stepId:"step",index:0,title:"Paso",taskId:"task"}};
  await runtime.sink.write(event);
  await runtime.projector.tick("A");
  await runtime.receiptMemories.tick("A");
  await runtime.projector.tick("A");
  const a=await runtime.identity("A","alice","alice","chat"), b=await runtime.identity("B","alice","alice","chat");
  const procedural=(await runtime.memories.recall(a,"procedural")).hits;
  assert.equal(procedural.length,1); assert.equal(procedural[0].epistemic,"reported_fact");
  assert.match(procedural[0].body,/not_established/);
  assert.equal((await runtime.memories.recall(a,"episodic")).hits.length,1);
  assert.equal((await runtime.memories.recall(b,"procedural")).hits.length,0);
  await runtime.receiptMemories.tick("A"); await runtime.projector.tick("A");
  assert.equal((await runtime.memories.recall(a,"procedural")).hits.length,1);
  const terminal:SystemEvent={...event,id:"receipt-task",type:"task.completed",source:{kind:"task",id:"task"},payload:{title:"Tarea finalizada"}};
  await runtime.sink.write(terminal);
  for(let i=0;i<4;i++){await runtime.projector.tick("A");await runtime.receiptMemories.tick("A");}
  await runtime.projector.tick("A");
  assert.equal((await runtime.memories.recall(a,"episodic")).hits.length,2);
  const receipts=await db.rawQuery<{status:string}>(`SELECT status FROM cognition_v2_inbox WHERE tenant='A' AND consumer='receipt-memory-v1' AND status<>'committed'`);
  assert.deepEqual(receipts,[],"no blocked receipt projection");
  const history=(await runtime.memories.recall(a,"autobiographical")).hits;
  assert.equal(history.length,1);assert.equal(history[0].evidence.length,2);
  await runtime.context.projections.revoke("A",event.id);
  assert.equal((await runtime.memories.recall(a,"autobiographical")).hits.length,0);
  assert.equal((await runtime.memories.recall(a,"procedural")).hits.length,0);
 }finally{await db.close();}
});
