import assert from "node:assert/strict";
import {test} from "node:test";
import {buildObserverDossier} from "../apps/server/src/engine/observer/dossier.ts";
import {DiagnosticSession,evidenceSchema,type DiagnosticEvidence} from "../apps/server/src/engine/observer/diagnostic-session.ts";
import {classifyTurnStages,TurnEvidenceReader} from "../apps/server/src/engine/cognition/v2/turn-evidence.ts";
import {digest} from "../apps/server/src/engine/cognition/v2/storage.ts";
import type {CognitiveIdentity} from "../packages/domain/src/cognition-v2.ts";

const identity:CognitiveIdentity={tenantId:"A",actorId:"alice",owner:"alice",purpose:"chat",policyRevision:"1"};
const origin={threadId:"thread",runId:"run",inputEventId:"human-event"};
const hash="a".repeat(64);
const base:DiagnosticEvidence={schemaVersion:"1.0",runKey:digest([identity.tenantId,identity.actorId,origin.threadId,origin.runId]),
  inputEventId:origin.inputEventId,prompts:[],promptsIncomplete:false,coverage:"partial",authority:"none"};
const claim={id:"claim",stepId:"step",capabilityId:"cap",fence:1,attemptId:"attempt",status:"accepted" as const,
  confirmation:"unconfirmed" as const,effectState:"accepted_unconfirmed" as const};
test("event survives envelope expiry without claiming a verified prompt or browser delivery",()=>{
  const evidence=evidenceSchema.parse({...base,promptsIncomplete:true,fastEvent:{eventId:"rendered",promptId:"prompt",snapshotId:"snapshot",promptDigest:hash,retention:"event-only"}});
  const dossier=buildObserverDossier(evidence);
  assert.equal(dossier.sourceDigest,digest(evidence));
  assert.ok(dossier.statements.some(s=>s.code==="prompt_rendered_event_recorded"&&s.refs.includes("rendered")));
  assert.ok(dossier.gaps.some(g=>g.code==="prompt_envelope_unavailable"));
  assert.ok(dossier.gaps.some(g=>g.code==="prompt_read_incomplete"));
  assert.ok(dossier.gaps.some(g=>g.code==="browser_delivery_not_established"));
  assert.ok(!dossier.statements.some(s=>s.code==="prompt_event_envelope_binding_matched"));
});
test("proposal, graph, acceptance and selection never establish completed business effects",()=>{
  const evidence:DiagnosticEvidence={...base,slow:{jobs:[{id:"job",state:"completed",proposalDigest:hash,
    projection:{cardId:"card",revision:1,neighborCount:1,edgeCount:1,truncated:true}}],truncated:true},
    business:{tasks:[{taskId:"task",receipts:[claim],truncated:true}],truncated:false},
    representations:{receipts:[{id:"selection",decisionDigest:hash,kind:"selection",publicationState:"current-revision"}],truncated:false}};
  const dossier=buildObserverDossier(evidence);
  for(const code of ["terminal_receipt_missing","graph_neighborhood_truncated","task_receipts_incomplete","external_effect_unconfirmed","complete_task_to_sop_causality_not_established","render_and_current_permission_not_established"])
    assert.ok(dossier.gaps.some(g=>g.code===code),code);
  assert.ok(dossier.statements.some(s=>s.code==="provider_acceptance_unconfirmed"&&s.classification==="derived"));
  assert.ok(!dossier.statements.some(s=>s.code==="adapter_confirmation_recorded"));
  assert.equal(dossier.authority,"none");
  assert.equal(dossier.modelAnswerClassification,"unverified-interpretation");
});
test("legacy and contradictory effect labels remain uncertain",()=>{
  const receipts=[{...claim,effectState:undefined},{...claim,effectState:"adapter_confirmed" as const}];
  const dossier=buildObserverDossier({...base,business:{tasks:[{taskId:"task",receipts,truncated:false}],truncated:false}});
  assert.equal(dossier.statements.filter(s=>s.code==="effect_uncertain").length,2);
  assert.equal(classifyTurnStages({fastEvent:false,fastBound:false,receipt:false,promptsIncomplete:true}).fast,"partial");
});
test("model output is separate from deterministic dossier and cannot insert evidence",async()=>{
  const observer=new DiagnosticSession({authorize:async()=>{},read:async()=>base,inferAuthorized:async()=> "Invented completion"});
  const result=await observer.ask(identity,{...origin,question:"status?"},new AbortController().signal);
  assert.equal(result.answer,"Invented completion");
  assert.equal(result.dossier.modelAnswerClassification,"unverified-interpretation");
  assert.deepEqual(result.dossier,buildObserverDossier(result.evidence));
  assert.ok(!JSON.stringify(result.dossier).includes("Invented completion"));
});
test("false bound event fails before inference and changing evidence withholds response",async()=>{
  const invalid={...base,fastEvent:{eventId:"event",promptId:"prompt",snapshotId:"snapshot",promptDigest:hash,retention:"envelope-bound" as const}};
  const bad=new DiagnosticSession({authorize:async()=>{},read:async()=>invalid,inferAuthorized:async()=>assert.fail("no dispatch")});
  await assert.rejects(bad.ask(identity,{...origin,question:"status?"},new AbortController().signal),/OBSERVER_EVIDENCE_MISMATCH/);
  let reads=0;
  const drift=new DiagnosticSession({authorize:async()=>{},read:async()=>({...base,promptsIncomplete:++reads>1}),inferAuthorized:async()=>"answer"});
  await assert.rejects(drift.ask(identity,{...origin,question:"status?"},new AbortController().signal),/OBSERVER_EVIDENCE_CHANGED/);
});
test("turn reader carries event-only metadata and does not expose prompt or human text",async()=>{
  type C=ConstructorParameters<typeof TurnEvidenceReader>;
  const context={assertAuthorized:async()=>{},readSnapshot:async()=>null} as C[0];
  const journal={resolve:async()=>({id:origin.inputEventId,payload:{runId:origin.runId,text:"PRIVATE_TEXT"}}),readReceipt:async()=>null,readCompletedResponse:async()=>null} as unknown as C[1];
  const prompts={list:async()=>[],listEvidence:async()=>({envelopes:[],incomplete:true}),readFastPromptEvent:async()=>({eventId:"rendered",promptId:"prompt",snapshotId:"snapshot",promptDigest:hash})} as C[2];
  const result=await new TurnEvidenceReader(context,journal,prompts).read(identity,origin);
  assert.ok(result);
  assert.equal(result.fastEvent?.retention,"event-only");
  assert.equal(result.promptsIncomplete,true);
  assert.equal(result.stages.fast,"partial");
  assert.equal(JSON.stringify(result).includes("PRIVATE_TEXT"),false);
  assert.doesNotThrow(()=>evidenceSchema.parse(result));
});


test("The dossier distinguishes a failed dispatch from contradictory or missing evidence", () => {
  const receipts = [
    {...claim, id:"before-dispatch", status:"failed" as const, dispatch:"not_dispatched" as const, effectState:"no_effect_declared" as const},
    {...claim, id:"contradiction", status:"done" as const, dispatch:"not_dispatched" as const, confirmation:"adapter_confirmed" as const, effectState:"adapter_confirmed" as const},
  ];
  const dossier = buildObserverDossier({...base,business:{tasks:[{taskId:"task",receipts,truncated:false}],truncated:false}});
  assert.ok(dossier.statements.some(statement => statement.code === "pre_dispatch_failure_recorded" && statement.refs.includes("before-dispatch")));
  assert.ok(dossier.gaps.some(gap => gap.code === "external_effect_unconfirmed" && gap.refs.includes("contradiction")));
  assert.ok(!dossier.statements.some(statement => statement.code === "adapter_confirmation_recorded"));
});
