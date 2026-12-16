import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../../apps/server/src/db.ts";
import { DurableHumanChannel, ensureSchema } from "../../../apps/server/src/engine/transversal/humans/index.ts";
import type { HumanChannelDependencies } from "../../../apps/server/src/engine/transversal/humans/index.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
const identity:CognitiveIdentity={tenantId:"company-a",actorId:"alice",owner:"alice",policyRevision:"p1",purpose:"chat"};
const bob:CognitiveIdentity={...identity,actorId:"bob",owner:"bob"};
const input={toActorId:"bob",text:"Hola",idempotencyKey:"key-1",draftedBy:null};
async function fixture(fn:(c:DurableHumanChannel,db:Awaited<ReturnType<typeof createStore>>,events:string[])=>Promise<void>){
 const db=await createStore(); let seq=0; const events:string[]=[];
 try {
 await ensureSchema(db);
 const deps:HumanChannelDependencies={db,membership:{isActive:async(i,a)=>i.tenantId==="company-a"&&["alice","bob"].includes(a)},presence:{state:async()=>"offline"},clock:{now:()=>new Date("2026-12-16T12:00:00Z"),id:p=>p+"-"+(++seq)},events:{emit:async(_i,name)=>{events.push(name);}}};
 await fn(new DurableHumanChannel(deps),db,events);
 }finally{await db.close();}
}
test("offline member accepts messages",()=>fixture(async c=>{assert.deepEqual(await c.availability(identity,"bob"),{actorId:"bob",state:"offline",acceptsMessages:true});}));
test("unknown member does not accept messages",()=>fixture(async c=>{assert.deepEqual(await c.availability(identity,"outsider"),{actorId:"outsider",state:"unknown",acceptsMessages:false});}));
test("revoked sender is denied",()=>fixture(async c=>{await assert.rejects(c.availability({...identity,actorId:"revoked"},"bob"),/IDENTITY_REVOKED/);}));
test("send and inbox",()=>fixture(async(c,_db,events)=>{const m=await c.send(identity,input);assert.deepEqual(await c.inbox(bob,10),[m]);assert.deepEqual(await c.inbox(identity,10),[]);assert.equal(m.deliveredAt,null);assert.equal(m.readAt,null);assert.deepEqual(events,["transversal.human_message.sent"]);}));
test("sequential duplicate",()=>fixture(async(c,_db,events)=>{const a=await c.send(identity,input);assert.deepEqual(await c.send(identity,input),a);assert.equal(events.length,1);}));
test("concurrent duplicate",{todo:true},()=>fixture(async c=>{const [a,b]=await Promise.all([c.send(identity,input),c.send(identity,input)]);assert.equal(a.messageId,b.messageId);}));
test("self send",()=>fixture(async c=>{await assert.rejects(c.send(identity,{...input,toActorId:"alice"}),/SAME_INTERLOCUTOR/);}));
test("outside tenant or inactive destination",()=>fixture(async c=>{await assert.rejects(c.send(identity,{...input,toActorId:"outsider"}),/TARGET_NOT_AUTHORIZED/);}));
test("blank and oversized text",()=>fixture(async c=>{for(const text of [" ","x".repeat(4001)])await assert.rejects(c.send(identity,{...input,text}),/INVALID_MESSAGE/);}));
test("draft attribution",()=>fixture(async c=>{const draftedBy={kind:"persona" as const,personaId:"ana"};assert.deepEqual((await c.send(identity,{...input,draftedBy})).draftedBy,draftedBy);}));
