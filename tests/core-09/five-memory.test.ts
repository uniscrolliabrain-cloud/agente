import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../../apps/server/src/db.ts";
import {installCognitionV2,CognitiveProjectionStore,DurableEventSink} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import {ContextServingFacade} from "../../apps/server/src/engine/cognition/v2/context.ts";
import {FiveMemories} from "../../apps/server/src/engine/cognition/v2/memory.ts";
import {CognitiveProjector} from "../../apps/server/src/engine/cognition/v2/projector.ts";
test("autobiography deduplicates episodes and rejects revoked source",async()=>{
 const db=await createStore();
 try{
 await installCognitionV2(db);
 const store=new CognitiveProjectionStore(db),sink=new DurableEventSink(db,db,new Set(["A"]));
 const context=new ContextServingFacade(store,{authorize:async()=>true});
 const memory=new FiveMemories(context,sink),projector=new CognitiveProjector(store);
 const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
 await sink.write({id:"source",tenantId:"A",owner:"alice",type:"sop.step_completed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"sop",id:"s"},payload:{sopId:"s",stepId:"step",index:0,title:"Step"}});
 const episode=await memory.fromEvent(identity,"source","episodic");
 await projector.tick("A");
 const one=await memory.autobiographical(identity,[episode.id]);
 const duplicate=await memory.autobiographical(identity,[episode.id,episode.id]);
 assert.equal(one.id,duplicate.id);
 await store.revoke("A","source");
 await assert.rejects(memory.fromEvent(identity,"source","procedural"),/MEMORY_SOURCE_REVOKED/);
 }finally{await db.close();}
});

test("direct memory consumer rejects unrelated events and cross-actor source, keeps report epistemic",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const store=new CognitiveProjectionStore(db),sink=new DurableEventSink(db,db,new Set(["A","B"]));
  const memory=new FiveMemories(new ContextServingFacade(store,{authorize:async()=>true}),sink);
  const projector=new CognitiveProjector(store);
  const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
  const base={tenantId:"A",owner:"alice",schemaVersion:"1.0" as const,emittedAt:new Date().toISOString()};
  await sink.write({...base,id:"done",type:"task.completed",source:{kind:"task",id:"t"},payload:{title:"Done"}});
  await sink.write({...base,id:"foreign",owner:"bob",type:"task.completed",source:{kind:"task",id:"t"},payload:{title:"Done"}});
  await sink.write({...base,id:"unrelated",type:"task.created",source:{kind:"task",id:"t"},payload:{taskId:"t",title:"Created",kind:"operation"}});
  await assert.rejects(memory.fromEvent(identity,"unrelated","episodic"),/SOURCE_NOT_A_RUNTIME_RECEIPT/);
  await assert.rejects(memory.fromEvent(identity,"foreign","episodic"),/SOURCE_NOT_A_RUNTIME_RECEIPT/);
  await assert.rejects(memory.fromEvent({...identity,tenantId:"B"},"done","episodic"),/SOURCE_NOT_A_RUNTIME_RECEIPT/);
  await assert.rejects(memory.fromEvent(identity,"done","procedural"),/SOURCE_NOT_A_RUNTIME_RECEIPT/);
  const a=await memory.fromEvent(identity,"done","episodic");
  assert.deepEqual(await memory.fromEvent(identity,"done","episodic"),a);
  await projector.tick("A");
  const hits=(await memory.recall(identity,"episodic")).hits;
  assert.equal(hits.length,1);assert.equal(hits[0].epistemic,"reported_fact");assert.match(hits[0].body,/not_established/);
  await store.revoke("A","done");
  assert.equal((await memory.recall(identity,"episodic")).hits.length,0);
 }finally{await db.close();}
});


test("P02 memory replay cannot renew a previous policy grant; working TTL is integral",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const store=new CognitiveProjectionStore(db),sink=new DurableEventSink(db,db,new Set(["A"]));
  const memory=new FiveMemories(new ContextServingFacade(store,{authorize:async()=>true}),sink);
  const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
  await sink.write({id:"terminal-policy",tenantId:"A",owner:"alice",type:"task.completed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"task",id:"t"},payload:{title:"Done"}});
  const first=await memory.fromEvent(identity,"terminal-policy","episodic");
  assert.deepEqual(await memory.fromEvent(identity,"terminal-policy","episodic"),first);
  await assert.rejects(memory.fromEvent({...identity,policyRevision:"2"},"terminal-policy","episodic"),/MEMORY_PROPOSAL_CONFLICT/);
  await assert.rejects(memory.working(identity,"temporary",1000.5),/WORKING_TTL_INVALID/);
 }finally{await db.close();}
});


test("memory refuses missing source and rolls back proposal when authorization is withdrawn during write",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);const store=new CognitiveProjectionStore(db),sink=new DurableEventSink(db,db,new Set(["A"]));
  let allowed=true;const memory=new FiveMemories(new ContextServingFacade(store,{authorize:async()=>allowed}),sink);
  const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
  await sink.write({id:"terminal-race",tenantId:"A",owner:"alice",type:"task.completed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"task",id:"t"},payload:{title:"Done"}});
  const original=sink.write.bind(sink);
  sink.write=async event=>{const result=await original(event);if(event.type==="cognition.v2.record.proposed")allowed=false;return result;};
  await assert.rejects(memory.fromEvent(identity,"terminal-race","episodic"),/DENIED/);
  allowed=true;
  const rows=await db.rawQuery("SELECT event_id FROM cognition_v2_events WHERE tenant='A' AND event->>'type'='cognition.v2.record.proposed'");
  assert.equal(rows.length,0);
 }finally{await db.close();}
});
