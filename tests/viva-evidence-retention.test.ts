import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../apps/server/src/db.ts";
import { DurableEventSink, CognitiveProjectionStore, installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { CognitiveProjector } from "../apps/server/src/engine/cognition/v2/projector.ts";
import { ContextServingFacade } from "../apps/server/src/engine/cognition/v2/context.ts";
import { EventBus } from "../apps/server/src/engine/events/bus.ts";
import type { SystemEvent } from "../apps/server/src/engine/events/types.ts";
import { record } from "./fixtures/cognition-v2/record.ts";
const identity = { tenantId:"A", actorId:"alice", owner:"alice", purpose:"chat" as const, policyRevision:"1" };
function event(id: string): SystemEvent {
  return { id, tenantId:"A", owner:"alice", type:"system.maintenance", schemaVersion:"1.0",
    emittedAt:"2026-11-15T00:00:00Z", source:{kind:"system",id:"fixture"}, payload:{} };
}
async function fixture(db: Awaited<ReturnType<typeof createStore>>) {
  await installCognitionV2(db);
  const sink = new DurableEventSink(db, db, new Set(["A"]));
  const store = new CognitiveProjectionStore(db);
  const projector = new CognitiveProjector(store);
  const context = new ContextServingFacade(store,{authorize:async()=>true});
  const card = record();
  await sink.write(event("source"));
  await sink.write({...event("proposal"), type:"cognition.v2.record.proposed", payload:{record:card}});
  assert.equal(await projector.tick("A"),2);
  return {sink,store,projector,context,card};
}
test("automatic TTL cannot delete primary event evidence; unrelated retention stays available", async()=>{
  const db=await createStore();
  try {
    await fixture(db);
    await db.put("alice","activity",{id:"old"});
    await db.rawQuery("UPDATE records SET updated_at='2020-01-01' WHERE kind IN ('system-events','activity')");
    assert.equal(await new EventBus(db).purge(1),0);
    assert.equal(await db.purgeOlderThan("system-events",1),0);
    assert.equal(await db.count("alice","system-events"),2);
    assert.equal(await db.purgeOlderThan("activity",1),1);
  } finally {await db.close();}
});
test("missing proposal invalidates served record and historical snapshot", async()=>{
  const db=await createStore();
  try {
    const {context,card}=await fixture(db);
    const snapshot=await context.getSnapshot(identity,{query:"Dato",maxTokens:8000,maxRefs:10});
    assert.ok(snapshot.refs.some(r=>r.id===card.id));
    assert.ok(await context.readSnapshot(identity,snapshot.id));
    await db.rawQuery("DELETE FROM cognition_v2_events WHERE tenant='A' AND event_id='proposal'");
    assert.equal(await context.resolve(identity,card.id),null);
    assert.equal(await context.readSnapshot(identity,snapshot.id),null);
    await assert.rejects(context.getSnapshot(identity,{query:"Dato",maxTokens:8000,maxRefs:10}),/CONTEXT_CHANGED_RETRY/);
  } finally {await db.close();}
});
test("missing explicit event dependency invalidates an otherwise intact projection",async()=>{
  const db=await createStore();
  try {
    const {context,card}=await fixture(db);
    const snapshot=await context.getSnapshot(identity,{query:"Dato",maxTokens:8000,maxRefs:10});
    await db.rawQuery("DELETE FROM cognition_v2_events WHERE tenant='A' AND event_id='source'");
    assert.equal(await context.resolve(identity,card.id),null);
    assert.equal(await context.readSnapshot(identity,snapshot.id),null);
  } finally {await db.close();}
});
test("revoked source and tampered watermark receipt cannot be restored by old snapshot",async()=>{
  const db=await createStore();
  try {
    const {context,store,card}=await fixture(db);
    const snapshot=await context.getSnapshot(identity,{query:"Dato",maxTokens:8000,maxRefs:10});
    await db.rawQuery("UPDATE cognition_v2_inbox SET digest='invalid' WHERE tenant='A' AND consumer='cognitive-v2.1' AND event_id='proposal'");
    assert.equal(await context.readSnapshot(identity,snapshot.id),null);
    await store.revoke("A","source");
    assert.equal(await context.resolve(identity,card.id),null);
  } finally {await db.close();}
});
