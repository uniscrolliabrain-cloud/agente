import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../../apps/server/src/db.ts";
import { ensureSchema, SqlDeliveryInbox } from "../../../apps/server/src/engine/transversal/deliveries/index.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import type { TransversalDelivery } from "../../../packages/domain/src/transversal.ts";
const alice: CognitiveIdentity = {tenantId:"company-a",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat"};
const bob = {...alice,actorId:"bob",owner:"bob"};
const other = {...alice,tenantId:"company-b"};
const clock = {now:()=>new Date("2026-12-17T00:00:00Z"),id:(prefix:string)=>prefix+"-fixed"};
function delivery(n:number):TransversalDelivery {
 return {deliveryId:"d"+String(n).padStart(4,"0"),tenantId:alice.tenantId,recipientActorId:alice.actorId,humanOrigin:{threadId:"t1",runId:"r1"},source:{kind:"persona",personaId:"ana"},kind:"errand_result",errandId:"e1",summary:"Resultado sin confirmar",receiptId:null,effectState:"uncertain",createdAt:"2026-12-16T12:00:00Z",readAt:null};
}
test("durable inbox: restart, deduplication, scope, order and explicit read",async()=>{
 const db=await createStore(); const emitted:string[]=[];
 const events={emit:async (_identity:CognitiveIdentity,name:string)=>{emitted.push(name);}};
 try {
  await ensureSchema(db);
  const inbox=new SqlDeliveryInbox(db,clock,events);
  await inbox.record(alice,delivery(2)); await inbox.record(alice,delivery(1)); await inbox.record(alice,delivery(1));
  assert.equal(emitted.length,2);
  const restarted=new SqlDeliveryInbox(db,clock,events);
  assert.deepEqual((await restarted.unread(alice,10)).map(x=>x.deliveryId),["d0001","d0002"]);
  assert.deepEqual(await restarted.unread(bob,10),[]);
  assert.deepEqual(await restarted.unread(other,10),[]);
  assert.equal(await restarted.markRead(bob,"d0001"),false);
  assert.equal(await restarted.markRead(other,"d0001"),false);
  await assert.rejects(async()=>restarted.record(bob,delivery(1)),/DELIVERY_SCOPE_DENIED/);
  assert.equal(await restarted.markRead(alice,"d0001"),true);
  assert.equal(await restarted.markRead(alice,"d0001"),true);
  assert.equal((await restarted.record(alice,delivery(1))).readAt,clock.now().toISOString());
  assert.equal(emitted.length,2);
  assert.deepEqual((await restarted.unread(alice,10)).map(x=>x.deliveryId),["d0002"]);
  await assert.rejects(async()=>restarted.unread(alice,0),/INVALID_DELIVERY_LIMIT/);
 } finally {await db.close();}
});
test("500 deliveries: bounded unread batches with explicit acknowledgment",async()=>{
 const db=await createStore();
 try {
  await ensureSchema(db);
  const inbox=new SqlDeliveryInbox(db,clock,{emit:async()=>{}});
  for(let n=499;n>=0;n--) await inbox.record(alice,delivery(n));
  const seen:string[]=[];
  for(let page=0;page<5;page++){
   const batch=await inbox.unread(alice,100); assert.equal(batch.length,100);
   for(const item of batch){seen.push(item.deliveryId);assert.equal(await inbox.markRead(alice,item.deliveryId),true);}
  }
  assert.equal(new Set(seen).size,500);
  assert.deepEqual(seen,[...seen].sort());
  assert.deepEqual(await inbox.unread(alice,100),[]);
 } finally {await db.close();}
});
