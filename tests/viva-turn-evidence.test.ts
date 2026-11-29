import assert from "node:assert/strict";
import { test } from "node:test";
import { businessEffectState } from "../apps/server/src/engine/cognition/v2/business-receipts.ts";
test("provider acceptance, missing evidence and timeout are never confirmed effects",()=>{
  assert.equal(businessEffectState("accepted","accepted"),"accepted_unconfirmed");
  assert.equal(businessEffectState("done","confirmed"),"adapter_confirmed");
  assert.equal(businessEffectState("done"),"uncertain");
  assert.equal(businessEffectState("done","unknown"),"uncertain");
  assert.equal(businessEffectState("failed","unknown"),"uncertain");
  assert.equal(businessEffectState("outcome_unknown","confirmed"),"uncertain");
  assert.equal(businessEffectState("failed","not_dispatched"),"no_effect_declared");
  assert.equal(businessEffectState("claimed"),"pending");
});

import { classifyTurnStages, TurnEvidenceReader } from "../apps/server/src/engine/cognition/v2/turn-evidence.ts";
import { DiagnosticSession } from "../apps/server/src/engine/observer/diagnostic-session.ts";
import { readRepresentationReceipts } from "../apps/server/src/engine/cognition/v2/representation-receipts.ts";
import { digest,installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import type { HumanTurnJournal } from "../apps/server/src/engine/cognition/v2/human-turns.ts";
import { createStore } from "../apps/server/src/db.ts";
import type { CognitiveIdentity } from "../packages/domain/src/cognition-v2.ts";

const identity: CognitiveIdentity={tenantId:"A",actorId:"alice",owner:"alice",purpose:"chat",policyRevision:"1"};
const origin={threadId:"thread",runId:"run",inputEventId:"human:fixture"};
test("stage classification distinguishes missing, uncertain and local confirmation",()=>{
  const base={fastEvent:false,fastBound:false,receipt:false};
  assert.deepEqual(classifyTurnStages(base),{human:"confirmed",fast:"absent",slow:"unavailable",kernel:"unavailable",business:"unavailable",representation:"unavailable"});
  const business={tasks:[{taskId:"task",truncated:false,receipts:[{id:"claim",stepId:"step",capabilityId:"cap",fence:1,attemptId:"attempt",status:"accepted" as const,dispatch:"not_established" as const,confirmation:"unconfirmed" as const,effectState:"accepted_unconfirmed" as const}]}],truncated:false};
  const stages=classifyTurnStages({...base,receipt:true,business,representations:{receipts:[{id:"selection",decisionDigest:"a".repeat(64),kind:"selection"}],truncated:false}});
  assert.equal(stages.fast,"partial");
  assert.equal(stages.business,"uncertain");
  assert.equal(stages.representation,"confirmed");
  assert.equal(classifyTurnStages({...base,fastEvent:true,fastBound:true,receipt:true}).fast,"confirmed");
  assert.equal(classifyTurnStages({...base,business:{tasks:[],truncated:true}}).business,"partial");
});
test("turn reader denies mixed run and detects changing representation evidence",async()=>{
  type C = ConstructorParameters<typeof TurnEvidenceReader>;
  const context={assertAuthorized:async()=>{},readSnapshot:async()=>null} as C[0];
  const journal={resolve:async()=>({id:origin.inputEventId,payload:{runId:origin.runId}}),readReceipt:async()=>null,readCompletedResponse:async()=>null} as unknown as C[1];
  const prompts={list:async()=>[],readFastPromptEvent:async()=>null} as C[2];
  let reads=0;
  const reader=new TurnEvidenceReader(context,journal,prompts,undefined,undefined,async()=>({
    receipts: ++reads===1?[]:[{id:"selection",decisionDigest:"a".repeat(64),kind:"selection"}],truncated:false
  }));
  assert.equal(await reader.read(identity,{...origin,runId:"other"}),null);
  await assert.rejects(reader.read(identity,origin),/TURN_EVIDENCE_CHANGED_RETRY/);
});
test("representation reader checks physical id and filters coincident origin in another tenant",async()=>{
  const db=await createStore();
  try{
    await installCognitionV2(db);
    const journal={resolve:async()=>({id:origin.inputEventId,tenantId:"A",actorId:"alice",owner:"alice",payload:{threadId:origin.threadId,runId:origin.runId}})} as unknown as Pick<HumanTurnJournal,"resolve">;
    const provenance={fixture:"selection"};
    const evidence={tenantId:"B",actorId:"alice",origin,provenance,decisionDigest:digest(provenance),kind:"selection",authority:"none"};
    await db.put("B","representation-receipts",{id:digest(evidence),...evidence});
    assert.deepEqual(await readRepresentationReceipts(db,identity,origin,journal),{receipts:[],truncated:false});
    const ours={...evidence,tenantId:"A"};
    const receipt={id:digest(ours),...ours};
    await db.put("A","representation-receipts",receipt);
    assert.deepEqual(await readRepresentationReceipts(db,identity,origin,journal),{receipts:[],truncated:true});
    await db.rawQuery("UPDATE records SET data=jsonb_set(data,'{id}',to_jsonb($1::text)) WHERE owner='A' AND kind='representation-receipts'",["forged"]);
    await assert.rejects(readRepresentationReceipts(db,identity,origin,journal),/REPRESENTATION_RECEIPT_INVALID/);
  }finally{await db.close();}
});
test("Observer admits metadata-only stage classifications and no authority",async()=>{
  const metadata={schemaVersion:"1.0" as const,runKey:digest([identity.tenantId,identity.actorId,origin.threadId,origin.runId]),inputEventId:origin.inputEventId,prompts:[],receipt:null,coverage:"partial" as const,authority:"none" as const,stages:classifyTurnStages({fastEvent:false,fastBound:false,receipt:false})};
  const observer=new DiagnosticSession({authorize:async()=>{},read:async()=>metadata,inferAuthorized:async input=>{
    assert.equal(input.evidence.stages?.fast,"absent");
    assert.equal(input.evidence.authority,"none");
    return "No matching Fast evidence";
  }});
  const result=await observer.ask(identity,{...origin,question:"What evidence exists?"},new AbortController().signal);
  assert.equal(result.authority,"none");
});
