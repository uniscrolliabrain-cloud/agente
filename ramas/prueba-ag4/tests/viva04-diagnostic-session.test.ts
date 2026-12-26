import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { DiagnosticSession, type DiagnosticEvidence, type DiagnosticPorts } from "../apps/server/src/engine/observer/diagnostic-session.ts";
import type { CognitiveIdentity } from "../packages/domain/src/cognition-v2.ts";

const identity: CognitiveIdentity = {tenantId:"tenant",actorId:"actor",owner:"actor",purpose:"chat",policyRevision:"revision"};
const query = {threadId:"thread",runId:"run",inputEventId:"event",question:"Qué ocurrió?"};
const evidence: DiagnosticEvidence = {schemaVersion:"1.0",runKey:digest([identity.tenantId,identity.actorId,query.threadId,query.runId]),inputEventId:"event",prompts:[],coverage:"partial",receipt:{id:"receipt",responseDigest:"a".repeat(64),kind:"server_consumer"}};
function ports(overrides: Partial<DiagnosticPorts> = {}): DiagnosticPorts {
  return {authorize:async()=>{},read:async()=>evidence,inferAuthorized:async()=>"Recorded receipt",...overrides};
}
test("observer accepts server receipt without operational authority",async()=>{
  const result=await new DiagnosticSession(ports()).ask(identity,query,new AbortController().signal);
  assert.equal(result.authority,"none");
  assert.deepEqual(result.evidence.receipt,evidence.receipt);
});
test("mismatched event is rejected before inference",async()=>{
  const session=new DiagnosticSession(ports({read:async()=>({...evidence,inputEventId:"other"}),inferAuthorized:async()=>assert.fail("inference must not run")}));
  await assert.rejects(session.ask(identity,query,new AbortController().signal),/OBSERVER_EVIDENCE_MISMATCH/);
});
test("revocation after inference prevents answer release",async()=>{
  let checks=0;
  const session=new DiagnosticSession(ports({authorize:async()=>{if(++checks===3)throw Error("DENIED");}}));
  await assert.rejects(session.ask(identity,query,new AbortController().signal),/DENIED/);
});

test("mismatched run is rejected before inference",async()=>{
  const session=new DiagnosticSession(ports({read:async()=>({...evidence,runKey:"other"}),inferAuthorized:async()=>assert.fail("inference must not run")}));
  await assert.rejects(session.ask(identity,query,new AbortController().signal),/OBSERVER_EVIDENCE_MISMATCH/);
});

test("AG5 B10: cancellation during history read prevents inference", async()=>{
  const abort = new AbortController();
  let inferred = false;
  const session = new DiagnosticSession(ports({
    history: async()=>{abort.abort(Error("request cancelled"));return [];},
    inferAuthorized: async()=>{inferred=true;return "Unexpected";},
  }));
  await assert.rejects(session.ask(identity,query,abort.signal),/request cancelled/);
  assert.equal(inferred,false);
});

test("AG5 B10: revocation during history read prevents inference", async()=>{
  let revoked = false, inferred = false;
  const session = new DiagnosticSession(ports({
    authorize: async()=>{if(revoked)throw Error("DENIED");},
    history: async()=>{revoked=true;return [];},
    inferAuthorized: async()=>{inferred=true;return "Unexpected";},
  }));
  await assert.rejects(session.ask(identity,query,new AbortController().signal),/DENIED/);
  assert.equal(inferred,false);
});

test("P02 observer does not dispatch evidence changed during history lookup",async()=>{
 let reads=0;
 const session=new DiagnosticSession(ports({read:async()=>++reads===1?evidence:{...evidence,receipt:null},history:async()=>[],inferAuthorized:async()=>assert.fail("stale evidence must not leave the server")}));
 await assert.rejects(session.ask(identity,query,new AbortController().signal),/OBSERVER_EVIDENCE_CHANGED/);
});
test("P02 observer aborts before further reads after authorization",async()=>{
 const controller=new AbortController();
 const session=new DiagnosticSession(ports({authorize:async()=>controller.abort(Error("cancelled")),read:async()=>assert.fail("read after cancellation")}));
 await assert.rejects(session.ask(identity,query,controller.signal),/cancelled/);
});
