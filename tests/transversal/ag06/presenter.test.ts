import { test } from "node:test";
import assert from "node:assert/strict";
import { DeterministicInterlocutorPresenter } from "../../../apps/server/src/engine/transversal/presenter/index.ts";
import { INTERLOCUTOR_EVENT_NAME, interlocutorPresentationSchema, transversalErrorCodeSchema, type TransferProposal, type TransferDecision, type TransferReceipt, type InterlocutorCandidate } from "../../../packages/domain/src/transversal.ts";
import { readChatEventStream } from "../../../apps/web/src/api/chat-stream.ts";
const presenter = new DeterministicInterlocutorPresenter();
const at = "2026-12-16T12:00:00Z";
const target: InterlocutorCandidate = {ref:{kind:"persona",personaId:"marcos"},display:{displayName:"Marcos",role:"Ventas",initials:"M",avatarUrl:null},matchedBy:"name",score:1};
const proposal: TransferProposal = {schemaVersion:1,proposalId:"p",idempotencyKey:"key",tenantId:"t",actorId:"a",threadId:"h",originRunId:"r",from:{kind:"default"},to:target.ref,reason:"human_request",intent:{schemaVersion:1,kind:"transfer",mentions:[],classifier:"jev",confidence:1,inputDigest:"a".repeat(64),authority:"none"},expectedRevision:0,createdAt:at,authority:"none"};
const allowed: TransferDecision = {status:"allowed",proposalId:"p",decisionId:"d",policyRevision:"v",profileDigest:"b".repeat(64),decidedAt:at};
const receipt: TransferReceipt = {receiptId:"x",proposalId:"p",decisionId:"d",tenantId:"t",threadId:"h",from:proposal.from,to:proposal.to,revisionBefore:0,revisionAfter:1,state:"applied",appliedAt:at};
const base = {threadId:"h",proposal,target,decision:null,receipt:null};
test("resolving solo con JEV",()=>{
  const p=presenter.present({...base,phase:"resolving"});
  assert.equal(p.phase,"resolving");
  assert.throws(()=>presenter.present({...base,phase:"resolving",proposal:{...proposal,intent:{...proposal.intent,classifier:"lexicon"}}}));
});
test("connecting exige allowed",()=>{
  assert.equal(presenter.present({...base,phase:"connecting",decision:allowed}).line,"Conectando con Marcos…");
  assert.throws(()=>presenter.present({...base,phase:"connecting"}));
});
test("connected exige recibo aplicado y correlacionado",()=>{
  const p=presenter.present({...base,phase:"connected",decision:allowed,receipt});
  assert.equal(p.revision,1); assert.equal(p.line,"Marcos está contigo.");
  for(const state of ["stale","duplicate"] as const) assert.throws(()=>presenter.present({...base,phase:"connected",decision:allowed,receipt:{...receipt,state}}));
  assert.throws(()=>presenter.present({...base,phase:"connected",decision:allowed,receipt:{...receipt,tenantId:"otro"}}));
  assert.throws(()=>presenter.present({...base,phase:"connected",decision:allowed,receipt:{...receipt,threadId:"otro"}}));
});
test("returned requiere retorno real",()=>{
  const p=presenter.present({...base,phase:"returned",proposal:{...proposal,reason:"return_request"},decision:allowed,receipt});
  assert.equal(p.phase,"returned"); assert.equal(p.revision,1);
});
test("clarify conserva opciones",()=>{
  const options=[target,{...target,ref:{kind:"persona" as const,personaId:"otro"}}];
  const p=presenter.present({...base,phase:"clarify",decision:{status:"clarify",proposalId:"p",decisionId:"d",options,decidedAt:at}});
  assert.equal(p.options.length,2);
});
for(const reason of transversalErrorCodeSchema.options) test("denied "+reason,()=>{
  const p=presenter.present({...base,phase:"denied",decision:{status:"denied",proposalId:"p",decisionId:"d",reason,decidedAt:at}});
  assert.equal(p.reason,reason); assert.ok(p.line.length>0&&p.line.length<=160); assert.ok(!p.line.includes(reason));
});
test("esquema, longitud y ausencia de metadatos privados",()=>{
  const p=presenter.present({...base,phase:"connecting",decision:allowed,target:{...target,display:{...target.display,displayName:"M".repeat(80)}}});
  interlocutorPresentationSchema.parse(p); assert.ok(p.line.length<=160);
  assert.equal(p.authority,"none"); assert.ok(!("tenantId" in p)); assert.ok(!("actorId" in p));
});
test("CUSTOM atraviesa lector SSE existente",async()=>{
  const p=presenter.present({...base,phase:"connected",decision:allowed,receipt});
  const event=presenter.toAgUi(p); assert.equal(event.name,INTERLOCUTOR_EVENT_NAME);
  const events=[{type:"RUN_STARTED",threadId:"h",runId:"r"},event,{type:"RUN_FINISHED",threadId:"h",runId:"r"}];
  const body=new ReadableStream<Uint8Array>({start(c){c.enqueue(new TextEncoder().encode(events.map(e=>"data: "+JSON.stringify(e)+"\n\n").join("")));c.close();}});
  const seen:unknown[]=[]; await readChatEventStream(body,{threadId:"h",runId:"r"},e=>seen.push(e)); assert.deepEqual(seen,events);
});

test("latencia local del Presenter (1000 presentaciones)",()=>{
  const start=performance.now();
  for(let i=0;i<1000;i++) presenter.present({...base,phase:"connected",decision:allowed,receipt});
  const elapsed=performance.now()-start;
  console.log("AG06 presenter ms/op:",elapsed/1000);
  assert.ok(Number.isFinite(elapsed));
});

test("rechaza evidencias cruzadas y revisiones incoherentes",()=>{
  for(const bad of [{...receipt,proposalId:"otro"},{...receipt,decisionId:"otro"},{...receipt,revisionAfter:8},{...receipt,to:{kind:"default" as const}}])
    assert.throws(()=>presenter.present({...base,phase:"connected",decision:allowed,receipt:bad}));
  assert.throws(()=>presenter.present({...base,phase:"connecting",decision:{...allowed,proposalId:"otro"}}));
  assert.throws(()=>presenter.present({...base,phase:"connecting",decision:allowed,target:{...target,ref:{kind:"persona",personaId:"otro"}}}));
  assert.throws(()=>presenter.present({...base,phase:"returned",decision:allowed,receipt}));
});
test("denegación no revela perfil ni datos de autoridad",()=>{
  const p=presenter.present({...base,phase:"denied",decision:{status:"denied",proposalId:"p",decisionId:"d",reason:"TARGET_NOT_AUTHORIZED",decidedAt:at}});
  assert.equal(p.display,null); assert.equal(p.to,null); assert.equal(p.revision,null);
  assert.ok(!JSON.stringify(p).includes("Marcos"));
});
test("no acepta alternativas duplicadas",()=>{
  assert.throws(()=>presenter.present({...base,phase:"clarify",decision:{status:"clarify",proposalId:"p",decisionId:"d",options:[target,target],decidedAt:at}}));
});
test("serialización rechaza estados semánticamente inválidos",()=>{
  const p=presenter.present({...base,phase:"connected",decision:allowed,receipt});
  assert.throws(()=>presenter.toAgUi({...p,revision:null}));
  assert.throws(()=>presenter.toAgUi({...p,reason:"POLICY_DENIED"}));
  assert.throws(()=>presenter.toAgUi({...p,phase:"denied"}));
});
