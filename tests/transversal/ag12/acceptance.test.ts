import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { turnOrchestrationSchema } from "../../../packages/domain/src/transversal.ts";
import { referencePorts, identity, persona } from "./reference-ports.ts";
import { referenceOrchestrator } from "./reference-orchestrator.ts";

function fixture() {
  const f=referencePorts();
  const o=referenceOrchestrator(f.ports);
  let seq=0;
  const turn=async(text:string,selectedPersonaId?:string,actor=identity,runId="run-"+(++seq))=>turnOrchestrationSchema.parse(await o.orchestrateTurn(actor,{threadId:"thread",runId,text,...(selectedPersonaId?{selectedPersonaId}:{})}));
  return {...f,turn};
}

test("E01 reference: manual and natural identity, disabled target and revoked actor",async()=>{
  const a=fixture(), b=fixture();
  assert.deepEqual((await a.turn("hola","ana")).nextInterlocutor,(await b.turn("pásame con Ana")).nextInterlocutor);
  const c=fixture();c.disabled.add("ana");
  assert.equal((await c.turn("pásame con Ana")).revision,0);
  c.revoked.add(identity.actorId);
  await assert.rejects(()=>c.turn("hola"),/IDENTITY_REVOKED/);
});

test("E02 reference: transfer, receipt, next turn, return",async()=>{
  const f=fixture();
  const r=await f.turn("pásame con Ana");
  assert.deepEqual(r.nextInterlocutor,persona("ana"));
  assert.deepEqual(r.presentations.map(p=>p.phase),["connecting","connected"]);
  assert.equal(r.revision,1);
  assert.equal((await f.ports.threads.history(identity,"thread",10)).length,1);
  assert.deepEqual((await f.turn("hola")).nextInterlocutor,persona("ana"));
  assert.deepEqual((await f.turn("vuelve con LAIA")).nextInterlocutor,persona("laia"));
  assert.equal(f.events.filter(e=>e==="conversation.routed").length,2);
});

test("E04 reference: continuity and exclusion of foreign actor and tenant",async()=>{
  const f=fixture();
  for(const [actorId,tenantId,text] of [[identity.actorId,identity.tenantId,"allowed"],["foreign",identity.tenantId,"private"],[identity.actorId,"tenant-b","foreign tenant"]]){
    f.journal.push({actorId:actorId!,tenantId:tenantId!,threadId:"thread",segment:{sourceRunId:text!,sourceInterlocutor:persona("laia"),role:"user",text:text!,digest:createHash("sha256").update(text!).digest("hex")}});
  }
  for(const name of ["Ana","Marcos","LAIA"]){
    const r=await f.turn("pásame con "+name);
    assert.deepEqual(r.nextInterlocutor,persona(name.toLowerCase()));
    assert.deepEqual(r.bridge?.segments.map(s=>s.text),["allowed"]);
  }
});

test("E06 reference: offline human message, replay and tenant isolation",async()=>{
  const f=fixture();
  assert.equal((await f.ports.humans.availability(identity,"juan")).state,"offline");
  const a=await f.turn("ponme con Juan",undefined,identity,"human-run");
  const b=await f.turn("ponme con Juan",undefined,identity,"human-run");
  assert.ok(a.humanMessage);
  assert.equal(a.humanMessage.messageId,b.humanMessage?.messageId);
  const inbox=await f.ports.humans.inbox({...identity,actorId:"juan"},10);
  assert.equal(inbox.length,1);
  assert.equal(inbox[0]?.deliveredAt,null);
  await assert.rejects(()=>f.turn("ponme con Juan",undefined,{...identity,tenantId:"tenant-b"}),/TENANT_MISMATCH/);
});

test("E07 reference: errand preserves active interlocutor and origin",async()=>{
  const f=fixture();
  const [a,b]=await Promise.all([f.turn("dile a Ana que prepare la campaña",undefined,identity,"errand-run"),f.turn("hola")]);
  assert.ok(a.errand);
  assert.deepEqual(a.errand.assignee,persona("ana"));
  assert.deepEqual(b.nextInterlocutor,persona("laia"));
  assert.deepEqual(a.nextInterlocutor,persona("laia"));
  const duplicate=await f.turn("dile a Ana que prepare la campaña",undefined,identity,"errand-run");
  assert.equal(duplicate.errand?.errandId,a.errand.errandId);
});

test("E09 reference: delivery survives new orchestrator session over same store",async()=>{
  const f=fixture();
  const a=await f.turn("dile a Ana que prepare la campaña");
  assert.ok(a.errand);
  await f.turn("pásame con Marcos");
  await f.ports.deliveries.record(identity,{deliveryId:"delivery-1",tenantId:identity.tenantId,recipientActorId:identity.actorId,humanOrigin:{threadId:"thread",runId:a.errand.originRunId},source:persona("ana"),kind:"errand_result",errandId:a.errand.errandId,summary:"Resultado pendiente de confirmación",receiptId:null,effectState:"accepted_unconfirmed",createdAt:f.ports.clock.now().toISOString(),readAt:null});
  const reopened=referenceOrchestrator(f.ports);
  assert.deepEqual((await reopened.orchestrateTurn(identity,{threadId:"thread",runId:"reopened",text:"hola"})).nextInterlocutor,persona("marcos"));
  const items=await f.ports.deliveries.unread(identity,10);
  assert.equal(items.length,1);
  assert.equal(items[0]?.effectState,"accepted_unconfirmed");
  assert.equal((await f.ports.deliveries.unread({...identity,actorId:"foreign"},10)).length,0);
});
