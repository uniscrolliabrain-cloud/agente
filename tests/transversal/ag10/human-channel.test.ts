import { test } from "node:test";
import assert from "node:assert/strict";
import { DurableHumanChannel } from "../../../apps/server/src/engine/transversal/humans/index.ts";
import type { HumanChannelDependencies } from "../../../apps/server/src/engine/transversal/humans/index.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
const identity: CognitiveIdentity = {tenantId:"company-a",actorId:"alice",owner:"alice",policyRevision:"p1",purpose:"chat"};
const bob: CognitiveIdentity = {...identity,actorId:"bob",owner:"bob"};
const input = {toActorId:"bob",text:"Hola",idempotencyKey:"key-1",draftedBy:null};
const active = new Set(["alice","bob"]);
function fixture() {
  let seq=0;
  const deps: HumanChannelDependencies = {
    db: {} as HumanChannelDependencies["db"],
    membership:{isActive:async (i,a)=>i.tenantId==="company-a" && active.has(a)},
    presence:{state:async ()=>"offline"},
    clock:{now:()=>new Date("2026-12-16T12:00:00Z"),id:p=>p+"-"+(++seq)},
    events:{emit:async()=>{}}
  };
  return new DurableHumanChannel(deps);
}
test("offline member accepts messages",async()=>{
  assert.deepEqual(await fixture().availability(identity,"bob"),{actorId:"bob",state:"offline",acceptsMessages:true});
});
test("unknown member does not accept messages",async()=>{
  assert.deepEqual(await fixture().availability(identity,"outsider"),{actorId:"outsider",state:"unknown",acceptsMessages:false});
});
test("revoked sender is denied",async()=>{
  await assert.rejects(fixture().availability({...identity,actorId:"revoked"},"bob"),/IDENTITY_REVOKED/);
});
test("send and inbox", {todo:true}, async()=>{
  const c=fixture(); const m=await c.send(identity,input);
  assert.deepEqual(await c.inbox(bob,10),[m]);
});
test("concurrent duplicate", {todo:true}, async()=>{
  const c=fixture(); const [a,b]=await Promise.all([c.send(identity,input),c.send(identity,input)]);
  assert.equal(a.messageId,b.messageId);
});
test("self send", {todo:true}, async()=>{await assert.rejects(fixture().send(identity,{...input,toActorId:"alice"}),/SAME_INTERLOCUTOR/);});
test("outside tenant or inactive destination", {todo:true}, async()=>{await assert.rejects(fixture().send(identity,{...input,toActorId:"outsider"}),/TARGET_NOT_AUTHORIZED/);});
test("blank and oversized text", {todo:true}, async()=>{for(const text of [" ","x".repeat(4001)]) await assert.rejects(fixture().send(identity,{...input,text}),/INVALID_MESSAGE/);});
test("draft attribution", {todo:true}, async()=>{const draftedBy={kind:"persona" as const,personaId:"ana"};assert.deepEqual((await fixture().send(identity,{...input,draftedBy})).draftedBy,draftedBy);});
