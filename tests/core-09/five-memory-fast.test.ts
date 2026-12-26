import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import type { Observable } from "rxjs";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { digest, installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";
import { record } from "../fixtures/cognition-v2/record.ts";

const collect = (events: Observable<BaseEvent>) => new Promise<BaseEvent[]>((resolve,reject)=>{
  const all: BaseEvent[]=[];
  events.subscribe({next:e=>all.push(e),error:reject,complete:()=>resolve(all)});
});
const input = ():RunAgentInput => ({
  threadId:randomUUID(),runId:randomUUID(),state:{},context:[],tools:[],forwardedProps:{},
  messages:[{id:randomUUID(),role:"user",content:"Recuerda la tarea de prueba"}],
});

test("C03: five existing memory producers reach the exact Fast envelope, with revocation and actor isolation",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const memberships=new TenantService(db,testConfig());
  for(const actor of ["alice","bob"]){
   await memberships.addMembership(actor,"A","member");
   await db.put("system","users",{id:actor,data:{active:true}});
  }
  const sent:string[]=[];
  const runtime=new CognitionV2Runtime(db,db,new Set(["A"]),memberships,{
   stream:async (_request,prompt,profile,_signal,emit)=>{
    assert.equal(profile,"fast");sent.push(prompt);
    emit({type:EventType.TEXT_MESSAGE_START,messageId:"reply",role:"assistant"});
    emit({type:EventType.TEXT_MESSAGE_CONTENT,messageId:"reply",delta:"Recibido"});
    emit({type:EventType.TEXT_MESSAGE_END,messageId:"reply"});
    return "Recibido";
   },
  });
  const a=await runtime.identity("A","alice","alice","chat");
  const source="memory-fast-source";
  await runtime.sink.write({id:source,tenantId:"A",owner:"alice",type:"sop.step_completed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"sop",id:"fixture-sop"},payload:{sopId:"fixture-sop",stepId:"step",index:0,title:"Paso"}});
  const card=record("A","alice","memory-fast-card");
  card.visibility.policyRevision=a.policyRevision;
  card.sourceEventId=source;card.evidence=[{tenantId:"A",kind:"event",id:source,revision:1}];
  await runtime.sink.write({id:"memory-fast-card-proposed",tenantId:"A",owner:"alice",type:"cognition.v2.record.proposed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"system",id:"fixture"},payload:{record:card}});
  await runtime.projector.tick("A");
  // Exercise the existing durable receipt producer, not fabricated memory rows.
  await runtime.receiptMemories.tick("A");
  await runtime.projector.tick("A");
  const episode=(await runtime.memories.recall(a,"episodic")).hits[0];
  const procedure=(await runtime.memories.recall(a,"procedural")).hits[0];
  assert.ok(episode);assert.ok(procedure);
  const semantic=await runtime.memories.semanticFromCard(a,card.id);
  const autobiography=await runtime.memories.autobiographical(a,[episode.id,episode.id]);
  const working=await runtime.memories.working(a,"fixture-private-working",60000);
  await runtime.projector.tick("A");
  const ids=[episode.id,procedure.id,semantic.id,autobiography.id,working.id];
  assert.equal(new Set(ids).size,5);
  for(const id of ids)assert.ok(await runtime.context.resolve(a,id),id);
  const turn=await collect(runInTenantScope({tenantId:"A",actorId:"alice"},()=>runtime.chat("alice",input())));
  assert.equal(turn.at(-1)?.type,EventType.RUN_FINISHED);
  const [run]=await db.rawQuery<{prompt_id:string;snapshot_id:string}>("SELECT prompt_id,snapshot_id FROM cognition_v2_chat_runs WHERE tenant='A' AND actor='alice' AND state='completed'");
  assert.ok(run);
  const snapshot=await runtime.context.readSnapshot(a,run.snapshot_id);
  const envelope=await runtime.prompts.resolve(a,run.prompt_id);
  assert.ok(snapshot);assert.ok(envelope);
  assert.equal(envelope.text,sent[0]);
  assert.equal(envelope.digest,digest({text:envelope.text,messages:envelope.messages}));
  // One sentence, one place: the card stands for its own semantic copy (founder, 26-12-2026).
  assert.ok(!snapshot.refs.some(r=>r.id===semantic.id));
  for(const id of ids.map(id=>id===semantic.id?card.id:id)){
   const ref=snapshot.refs.find(r=>r.id===id);
   const segment=snapshot.segments.find(s=>s.refId===id);
   assert.ok(ref,id);assert.ok(segment,id);
   assert.ok(envelope.text.includes(segment.text));
   assert.ok(envelope.segments.some(s=>s.id===id&&s.revision===ref.revision&&s.sourceEventId===ref.sourceEventId));
  }
  const bob=await runtime.identity("A","bob","bob","chat");
  assert.equal(await runtime.context.readSnapshot(bob,snapshot.id),null);
  for(const id of ids)assert.equal(await runtime.context.resolve(bob,id),null);
  await runtime.context.projections.revoke("A",source);
  assert.equal(await runtime.context.readSnapshot(a,snapshot.id),null);
  for(const id of ids.slice(0,4))assert.equal(await runtime.context.resolve(a,id),null);
  assert.ok(await runtime.context.resolve(a,working.id));
  const next=await runtime.context.prepared(a,"Recuerda la tarea de prueba");
  assert.ok(!next.refs.some(r=>ids.slice(0,4).includes(r.id)));
 }finally{await db.close();}
});
