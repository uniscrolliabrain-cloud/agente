import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../apps/server/src/db.ts";
import {runInTenantScope} from "../apps/server/src/tenant-scope.ts";
import {EventBus} from "../apps/server/src/engine/events/bus.ts";
import {installCognitionV2,DurableEventSink,digest,CognitiveProjectionStore} from "../apps/server/src/engine/cognition/v2/storage.ts";
import {RepresentationPublication,readActiveRepresentation} from "../apps/server/src/engine/cognition/v2/representation-publication.ts";
import {ContextServingFacade} from "../apps/server/src/engine/cognition/v2/context.ts";
import {CognitiveGraphQuery} from "../apps/server/src/engine/cognition/v2/graph.ts";
import {representationOntologySchema} from "../packages/domain/src/representation-ontology.ts";

const scope={tenantId:"A",actorId:"alice"};
const app={family:"app",key:"agntia"} as const;
const view={family:"view",key:"chat"} as const;
const target={family:"intent",key:"read"} as const;
const identity={...scope,owner:"alice",purpose:"chat" as const,policyRevision:"1"};
function manifest(revision=1,lexiconRevision=1){
  return representationOntologySchema.parse({schemaVersion:"1.0",revision,
    lexicon:{schemaVersion:"1.0",revision:lexiconRevision,bindings:[
      {semantic:app,source:"web",nativeId:"App"},{semantic:view,source:"web",nativeId:"Chat"},
      {semantic:target,source:"runtime",nativeId:"read"}
    ]},surfaces:[{identity:app,revision:"r1",mode:"static"},{identity:view,revision:"r1",mode:"static",viewKind:"detail"}],
    relations:[{from:app,to:view,kind:"contains"},{from:view,to:target,kind:"supports-intent"}]});
}
async function fixture(approve:(...args:unknown[])=>Promise<void>=async()=>{}){
  const db=await createStore();await installCognitionV2(db);
  const bus=new EventBus(db,new DurableEventSink(db,db,new Set(["A","B"])));
  const service=new RepresentationPublication(db,bus,approve);
  const publish=(value=manifest(),approvalId="approval-1",actor=scope)=>runInTenantScope(actor,()=>service.publish(actor,value,approvalId,digest(value)));
  return {db,service,publish,bus};
}
test("publication, immutable history and event are one exact replay; graph shares proof",async()=>{
  const {db,publish}=await fixture();
  try{
    const first=await publish();
    assert.deepEqual(await publish(),first);
    assert.equal(first.authority,"none");
    assert.equal((await db.rawQuery("SELECT event_id FROM cognition_v2_events WHERE tenant='A'")).length,1);
    const graph=new CognitiveGraphQuery(new ContextServingFacade(new CognitiveProjectionStore(db),{authorize:async()=>true}));
    assert.equal((await graph.representations(identity,target))?.publicationEventId,first.eventId);
    assert.equal(await graph.representations({...identity,tenantId:"B"},target),null);
    await assert.rejects(publish(manifest(),"different-approval"),/REPRESENTATION_REPLAY_BINDING_INVALID/);
    await assert.rejects(publish(manifest(),"approval-1",{...scope,actorId:"bob"}),/REPRESENTATION_REPLAY_BINDING_INVALID/);
    await db.rawQuery("DELETE FROM records WHERE owner='A' AND kind='representation-revisions' AND id='1'");
    await assert.rejects(graph.representations(identity,target),/REPRESENTATION_ACTIVE_INVALID|REPRESENTATION_HISTORY_DRIFT/);
  }finally{await db.close();}
});
test("monotonic revisions and exact lexicon/surface revisions; old pointer cannot be restored",async()=>{
  const {db,publish}=await fixture();
  try{
    await publish();
    const old=await db.get<{id:string}>("A","representation-ontologies","active");
    const changed=manifest(2);changed.lexicon.bindings[1]!.nativeId="Other";
    await assert.rejects(publish(changed,"approval-2"),/REPRESENTATION_LEXICON_REVISION_CONFLICT/);
    const surfaceChanged=manifest(2);surfaceChanged.surfaces[1]!.mode="adaptive";
    await assert.rejects(publish(surfaceChanged,"approval-2"),/REPRESENTATION_SURFACE_REVISION_CONFLICT/);
    await publish(manifest(2,2),"approval-2");
    await assert.rejects(publish(manifest(3,1),"approval-3"),/REPRESENTATION_LEXICON_REVISION_CONFLICT/);
    await assert.rejects(publish(manifest(),"approval-1"),/REPRESENTATION_REVISION_CONFLICT/);
    await db.put("A","representation-ontologies",old!);
    await assert.rejects(readActiveRepresentation(db,"A"),/REPRESENTATION_ACTIVE_INVALID/);
    await db.remove("A","representation-ontologies","active");
    await assert.rejects(readActiveRepresentation(db,"A"),/REPRESENTATION_ACTIVE_MISSING/);
  }finally{await db.close();}
});
test("revocation or primary journal loss blocks discovery and replay",async()=>{
  const {db,publish}=await fixture();
  try{
    const result=await publish();
    await db.rawQuery("INSERT INTO cognition_v2_revocations(tenant,source) VALUES($1,$2)",["A","approval-1"]);
    await assert.rejects(publish(),/REPRESENTATION_PUBLICATION_UNVERIFIED/);
    await db.rawQuery("DELETE FROM cognition_v2_revocations WHERE tenant='A'");
    await db.rawQuery("DELETE FROM records WHERE kind='system-events' AND id=$1",[result.eventId]);
    await assert.rejects(readActiveRepresentation(db,"A"),/REPRESENTATION_PUBLICATION_UNVERIFIED/);
  }finally{await db.close();}
});
test("final approval failure rolls back pointer, history and both event stores",async()=>{
  let calls=0;
  const {db,publish,service}=await fixture(async()=>{if(++calls===3)throw Error("APPROVAL_REVOKED");});
  try{
    await assert.rejects(service.publish(scope,manifest(),"approval-1",digest(manifest())),/REPRESENTATION_SCOPE_DENIED/);
    await assert.rejects(runInTenantScope(scope,()=>service.publish(scope,manifest(),"approval-1","0".repeat(64))),/REPRESENTATION_APPROVAL_BINDING_INVALID/);
    await assert.rejects(publish(),/APPROVAL_REVOKED/);
    assert.equal(await readActiveRepresentation(db,"A"),null);
    assert.equal((await db.rawQuery("SELECT event_id FROM cognition_v2_events WHERE tenant='A'")).length,0);
    assert.equal((await db.rawQuery("SELECT id FROM records WHERE kind='system-events' AND data->>'tenantId'='A'")).length,0);
  }finally{await db.close();}
});

test("mismatched transaction store is denied before the bus stages an event",async()=>{
  const {db,bus}=await fixture();
  const separate=await createStore();
  try{
    const service=new RepresentationPublication(separate,bus,async()=>{});
    await assert.rejects(runInTenantScope(scope,()=>service.publish(scope,manifest(),"approval-1",digest(manifest()))),/REPRESENTATION_TRANSACTION_STORE_MISMATCH/);
    assert.equal((await db.rawQuery("SELECT event_id FROM cognition_v2_events WHERE tenant='A'")).length,0);
  }finally{await separate.close();await db.close();}
});

import {HumanTurnJournal} from "../apps/server/src/engine/cognition/v2/human-turns.ts";
import {RepresentationSelection} from "../apps/server/src/engine/cognition/v2/representation-selection.ts";
import {RepresentationReceipts,readRepresentationReceipts} from "../apps/server/src/engine/cognition/v2/representation-receipts.ts";
async function receiptFixture(){
  const {db,publish}=await fixture();
  const context=new ContextServingFacade(new CognitiveProjectionStore(db),{authorize:async()=>true});
  const journal=new HumanTurnJournal(db,new DurableEventSink(db,db,new Set(["A","B"])),context);
  const threadId="thread",runId="run";
  const inputEventId=await runInTenantScope(scope,()=>db.transaction(async()=>{
    await db.rawQuery("INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state) VALUES($1,$2,$3,'accepted')",
      ["A",digest(["A","alice",threadId,runId]),"alice"]);
    return journal.admit(identity,{threadId,runId,messageId:"message",text:"Read",inputDigest:digest("Read")});
  }));
  const origin={threadId,runId,inputEventId},request={target,modes:["static"]};
  return {db,publish,journal,origin,request,graph:new CognitiveGraphQuery(context)};
}
test("receipt is idempotent for an exact decision and historic after successor publication",async()=>{
  const {db,publish,journal,origin,request,graph}=await receiptFixture();
  try{
    await publish();
    const service=new RepresentationReceipts(db,new RepresentationSelection(graph,async()=>true),journal);
    const select=()=>runInTenantScope(scope,()=>service.selectAndRecord(identity,origin,request));
    const first=await select();assert.ok(first);
    assert.deepEqual(await select(),first);
    let read=await readRepresentationReceipts(db,identity,origin,journal);
    assert.equal(read.receipts[0]?.publicationState,"current-revision");
    assert.equal(read.receipts[0]?.authorization,"not-revalidated");
    await publish(manifest(2,2),"approval-2");
    read=await readRepresentationReceipts(db,identity,origin,journal);
    assert.equal(read.receipts[0]?.publicationState,"historical-revision");
    await db.rawQuery("INSERT INTO cognition_v2_revocations(tenant,source) VALUES($1,$2)",["A",first.receiptId]);
    assert.deepEqual(await readRepresentationReceipts(db,identity,origin,journal),{receipts:[],truncated:true});
    await assert.rejects(readRepresentationReceipts(db,{...identity,tenantId:"B"},origin,journal),/REPRESENTATION_ORIGIN_DENIED/);
  }finally{await db.close();}
});
test("invalid origin and policy drift during write leave no selection receipt",async()=>{
  const {db,publish,journal,origin,request,graph}=await receiptFixture();
  try{
    await publish();
    let calls=0;
    const service=new RepresentationReceipts(db,new RepresentationSelection(graph,async()=>++calls<=3),journal);
    await assert.rejects(runInTenantScope(scope,()=>service.selectAndRecord(identity,{...origin,runId:"other"},request)),/REPRESENTATION_ORIGIN_DENIED/);
    await assert.rejects(runInTenantScope(scope,()=>service.selectAndRecord(identity,origin,request)),/REPRESENTATION_RECEIPT_CHANGED_RETRY|REPRESENTATION_POLICY_CHANGED_RETRY/);
    assert.equal((await db.rawQuery("SELECT id FROM records WHERE owner='A' AND kind='representation-receipts'")).length,0);
  }finally{await db.close();}
});
test("rewritten receipt request is denied even when its row exists",async()=>{
  const {db,publish,journal,origin,request,graph}=await receiptFixture();
  try{
    await publish();
    const service=new RepresentationReceipts(db,new RepresentationSelection(graph,async()=>true),journal);
    const first=await runInTenantScope(scope,()=>service.selectAndRecord(identity,origin,request));assert.ok(first);
    await db.rawQuery("UPDATE records SET data=jsonb_set(data,'{request,modes}','[\"adaptive\"]'::jsonb) WHERE owner='A' AND kind='representation-receipts' AND id=$1",[first.receiptId]);
    await assert.rejects(readRepresentationReceipts(db,identity,origin,journal),/REPRESENTATION_RECEIPT_INVALID/);
  }finally{await db.close();}
});
