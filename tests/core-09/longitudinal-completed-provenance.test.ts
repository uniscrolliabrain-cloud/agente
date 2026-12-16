import { test } from "node:test";
import assert from "node:assert/strict";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import type { Observable } from "rxjs";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { installLongitudinal } from "../../apps/server/src/engine/cognition/v2/longitudinal/memory.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";

const collect = (events:Observable<BaseEvent>) => new Promise<BaseEvent[]>((resolve,reject)=>{
 const all:BaseEvent[]=[];
 events.subscribe({next:e=>all.push(e),error:reject,complete:()=>resolve(all)});
});

test("C03/C15: mounted longitudinal evidence requires a current completed receipt even without explicit origin",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  await installLongitudinal(db);
  const memberships=new TenantService(db,testConfig());
  for(const actor of ["alice","bob"]){
   await memberships.addMembership(actor,"A","member");
   await db.put("system","users",{id:actor,data:{active:true}});
  }
  const runtime=new CognitionV2Runtime(db,db,new Set(["A"]),memberships,{
   stream:async (_request,_prompt,_profile,_signal,emit)=>{
    emit({type:EventType.TEXT_MESSAGE_CONTENT,messageId:"reply",delta:"Recibido"});
    return "Recibido";
   },
  },undefined,true);
  const memory=runtime.longitudinal;
  assert.ok(memory);
  const identity=await runtime.identity("A","alice","alice","chat");
  const request:RunAgentInput={threadId:"longitudinal-thread",runId:"longitudinal-run",state:{},context:[],tools:[],forwardedProps:{},
   messages:[{id:"message",role:"user",content:"fixture longitudinal provenance"}]};
  const events=await collect(runInTenantScope({tenantId:"A",actorId:"alice"},()=>runtime.chat("alice",request)));
  assert.equal(events.at(-1)?.type,EventType.RUN_FINISHED);
  const [entry]=await runtime.humanTurns.thread(identity,request.threadId);
  assert.ok(entry);
  const ref={tenantId:"A",kind:"event",id:entry.event.id,revision:1};
  const origin={threadId:request.threadId,runId:request.runId};
  const chunks=await memory.resolveSource(identity,ref.id,16);
  assert.ok(chunks?.length);
  assert.equal((await runtime.context.resolveInferenceEvidence(identity,ref))?.body,JSON.stringify(chunks));
  assert.ok(await runtime.context.resolveInferenceEvidence(identity,ref,origin));
  assert.equal(await runtime.context.resolveInferenceEvidence(identity,ref,{...origin,runId:"wrong"}),null);
  const bob=await runtime.identity("A","bob","bob","chat");
  assert.equal(await runtime.context.resolveInferenceEvidence(bob,ref),null);
  const receipt=await runtime.humanTurns.readReceipt(identity,origin.threadId,origin.runId,ref.id);
  assert.ok(receipt);
  const [row]=await db.rawQuery<{receipt_id:string}>("SELECT receipt_id FROM cognition_v2_chat_runs WHERE tenant=$1 AND actor=$2 AND input_event_id=$3",["A","alice",ref.id]);
  assert.ok(row?.receipt_id);
  // A journal excerpt may still exist after the server-consumer receipt is
  // revoked. It must not be used as evidence for derived cards or memories.
  const original=memory.resolveSource.bind(memory);
  memory.resolveSource=async (...args)=>{
   const result=await original(...args);
   await runtime.context.projections.revoke("A",row.receipt_id);
   return result;
  };
  assert.equal(await runtime.context.resolveInferenceEvidence(identity,ref),null,"receipt revoked during retrieval");
  memory.resolveSource=original;
  assert.equal(await runtime.context.resolveInferenceEvidence(identity,ref),null,"receipt already revoked");
  assert.equal(await runtime.context.resolveInferenceEvidence(identity,ref,origin),null);
 }finally{await db.close();}
});
