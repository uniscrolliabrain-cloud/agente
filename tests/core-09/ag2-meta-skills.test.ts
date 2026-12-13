import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { MetaHintsStore } from "../../apps/server/src/engine/feedback/meta-hints-store.ts";
import { cognitiveSkillCatalog, selectJournalSkill, selectSkills, journalSkillGuidance } from "../../apps/server/src/engine/cognition/v2/longitudinal/selector.ts";
import { candidateDeltaFromCard, validateLongitudinalProposal } from "../../apps/server/src/engine/cognition/v2/longitudinal/proposal.ts";
import type { CognitiveIdentity } from "../../packages/domain/src/cognition-v2.ts";
const examples = [
 ["first_principles","Examina los primeros principios"],
 ["perspectives","Compara perspectivas"],
 ["abstraction","Identifica un patrón recurrente"],
 ["concretization","Dame un ejemplo concreto"],
 ["contradiction","Hay una contradicción"],
 ["drift","Detecta la desviación"],
 ["causal","Identifica la causa"],
 ["counterfactual","Qué pasaría si cambiara el precio"],
 ["synthesis","Haz una síntesis"],
 ["strategy","Estudia la estrategia"],
 ["meta_review","Aplica metacognición"],
 ["feedback","Corrige esta afirmación"],
 ["six_frame","Usa seis marcos"],
] as const;
const identity:CognitiveIdentity={tenantId:"a",actorId:"alice",owner:"alice",policyRevision:"p1",purpose:"chat"};
const origin={threadId:"thread",runId:"run",inputEventId:"event"};
const evidence={tenantId:"a",kind:"card" as const,id:"card",revision:1};
const poles={explore:null,apply:null,generate:null,verify:null,expand:null,protect:null};
for(const [id,text] of examples)test("MT03 cognitive skill "+id,async()=>{
 const selected=selectJournalSkill(text);
 assert.equal(selected?.id,id);
 assert.equal(selected?.cost,1);
 assert.ok(selected?.stop);
 assert.ok(journalSkillGuidance(selected!).length>40);
 assert.deepEqual(selectSkills(cognitiveSkillCatalog,{triggers:[...selected!.triggers],poles,remaining:0}),[]);
 const scope={identity,threadId:origin.threadId};
 const delta=candidateDeltaFromCard(scope,selected!,text,[evidence],"42");
 assert.equal(delta.skillId,id);assert.equal(delta.expectedRevision,0);
 assert.equal(delta.proposals[0].op,"add");assert.deepEqual(delta.proposals[0].evidence,[evidence]);
 assert.throws(()=>validateLongitudinalProposal({...delta,proposals:[{...delta.proposals[0],evidence:[{...evidence,revision:2}]}]},
 {scope,expectedRevision:0,watermark:"42",skillId:id,skillVersion:"1.0.0",evidence:[evidence],anchors:[]}),/UNANCHORED/);
});
test("MT03 Meta ACK survives replay, conflicts and restart",async()=>{
 const db=await createStore();
 try{
  const store=new MetaHintsStore(db);
  const hint={rule:"slow_ready_fast_idle" as const,urgency:"medium" as const,message:"Analysis ready"};
  const [first]=await store.persist("a","alice","turn",[hint]);
  await store.consume("a",first.id);
  const [acked]=await store.byTurn("a","turn");
  assert.ok(acked.consumedAt);
  const restarted=new MetaHintsStore(db);
  assert.deepEqual(await restarted.persist("a","alice","turn",[hint]),[acked]);
  await restarted.consume("a",first.id);
  assert.deepEqual(await restarted.byTurn("a","turn"),[acked]);
  assert.deepEqual(await restarted.pendingForOwner("a","alice"),[]);
  await assert.rejects(restarted.persist("a","bob","turn",[hint]),/META_HINT_REPLAY_CONFLICT/);
  await assert.rejects(restarted.persist("a","alice","turn",[{...hint,message:"changed"}]),/META_HINT_REPLAY_CONFLICT/);
  const [other]=await restarted.persist("b","alice","turn",[hint]);
  assert.equal(other.consumedAt,undefined);
 }finally{await db.close();}
});


test("Meta pending filters owner and ACK before SQL limit",async()=>{
 const db=await createStore();try{
 const store=new MetaHintsStore(db);const hint={rule:"slow_ready_fast_idle" as const,urgency:"medium" as const,message:"Analysis ready"};
 const [mine]=await store.persist("a","alice","mine",[hint]);
 await store.persist("a","bob","other",[hint,hint,hint]);
 assert.deepEqual((await store.pendingForOwner("a","alice",1)).map(x=>x.id),[mine.id]);
 assert.equal(await store.consumeForOwner("a","bob","mine",mine.id),false);
 assert.equal(await store.consumeForOwner("a","alice","other",mine.id),false);
 assert.equal(await store.consumeForOwner("a","alice","mine",mine.id),true);
 assert.deepEqual(await store.pendingForOwner("a","alice",1),[]);
 }finally{await db.close();}
});
