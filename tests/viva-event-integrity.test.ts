import assert from "node:assert/strict";
import {test} from "node:test";
import {createStore} from "../apps/server/src/db.ts";
import {EventBus} from "../apps/server/src/engine/events/bus.ts";
import {StoreSink} from "../apps/server/src/engine/events/sinks/store.ts";
import {globalSubscribers} from "../apps/server/src/engine/events/subscriber.ts";
import {DurableEventSink,installCognitionV2} from "../apps/server/src/engine/cognition/v2/storage.ts";
import {runInTenantScope} from "../apps/server/src/tenant-scope.ts";
import type {SystemEvent} from "../apps/server/src/engine/events/types.ts";
const source={kind:"task",id:"task"} as const;
const payload={title:"Synthetic",kind:"agent"};
const scope={tenantId:"tenant",actorId:"owner"};
const root={tenantId:"tenant",correlationId:"corr",causal:{kind:"root" as const}};
test("closed envelope rejects malformed source or causal kind and legacy antecedent",async()=>{
 const db=await createStore();
 try{
  const bus=new EventBus(db);
  await runInTenantScope(scope,async()=>{
   const malformed=await bus.emit("owner","task.created",{...source,unexpected:true} as never,payload,root);
   assert.equal(malformed.persisted,false);
   assert.equal((await bus.emit("owner","task.created",source,payload,{...root,causal:{kind:"invalid"} as never})).persisted,false);
   const legacy=await bus.emit("owner","task.created",source,payload,{tenantId:"tenant",correlationId:"corr"});
   assert.equal(legacy.persisted,true);
   const derived=await bus.emit("owner","task.created",source,payload,{...root,causal:{kind:"derived",causationId:legacy.id}});
   assert.match(String(derived.error),/CAUSAL_ANTECEDENT_UNGOVERNED/);
  });
 }finally{await db.close();}
});
test("rollback suppresses delivery; subscribers cannot mutate another listener's event",async()=>{
 const db=await createStore(),bus=new EventBus(db);
 let seen:string[]=[],staged:Awaited<ReturnType<EventBus["emit"]>>|undefined;
 const a=globalSubscribers.subscribeTenant("tenant",e=>{e.payload.title="changed";});
 const b=globalSubscribers.subscribeTenant("tenant",e=>{seen.push(String(e.payload.title));});
 try{
  await assert.rejects(runInTenantScope(scope,()=>db.transaction(async()=>{
   staged=await bus.emit("owner","task.created",source,payload,root);
   assert.equal(staged.pendingCommit,true);
   assert.deepEqual(seen,[]);
   throw Error("rollback");
  })),/rollback/);
  assert.equal(staged?.persisted,false);
  assert.equal(await db.get("owner","system-events",staged!.id),null);
  assert.deepEqual(seen,[]);
  const committed=await runInTenantScope(scope,()=>bus.emit("owner","task.created",source,payload,root));
  assert.equal(committed.persisted,true);assert.deepEqual(seen,["Synthetic"]);
 }finally{a.unsubscribe();b.unsubscribe();await db.close();}
});
test("external sink cannot stage evidence in unrelated store transaction",async()=>{
 const db=await createStore();let calls=0;
 try{
  const bus=new EventBus(db,{write:async()=>{calls++;}});
  await db.transaction(async()=>{
   const result=await runInTenantScope(scope,()=>bus.emit("owner","task.created",source,payload,root));
   assert.equal(result.persisted,false);assert.match(String(result.error),/EVENT_SINK_TRANSACTION_MISMATCH/);
  });
  assert.equal(calls,0);
 }finally{await db.close();}
});
test("dual append refuses primary collision and preserves matching journal evidence",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const event:SystemEvent={id:"event",schemaVersion:"1.0",tenantId:"tenant",owner:"owner",type:"task.created",emittedAt:"2026-11-29T00:00:00.000Z",source,payload};
  const sink=new DurableEventSink(db,db,new Set(["tenant"]));
  await new StoreSink(db).write({...event});
  await assert.rejects(sink.write({...event}),/EVENT_ID_CONFLICT/);
  assert.equal((await db.rawQuery("SELECT event FROM cognition_v2_events WHERE tenant=$1",["tenant"])).length,0);
  const other={...event,id:"event2"};
  await sink.write(other);
  assert.equal(typeof other.seq,"number");
  await sink.write({...other});
  const rows=await db.rawQuery<{event:SystemEvent}>("SELECT event FROM cognition_v2_events WHERE tenant=$1",["tenant"]);
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0]!.event,await db.get("owner","system-events",other.id));
  await assert.rejects(sink.write({...other,payload:{...payload,title:"tampered"}}),/EVENT_ID_CONFLICT/);
 }finally{await db.close();}
});
