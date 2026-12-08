import { test } from "node:test";
import assert from "node:assert/strict";
import { GlobalAttentionWorkspace } from "../../apps/server/src/engine/cognition/v2/attention.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

test("attention retains a valid mixed snapshot without inventing longitudinal signals", async () => {
  const identity = {tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"p1",purpose:"chat" as const};
  const snapshot = {id:"snapshot",digest:digest("snapshot"),watermark:"1",
    expiresAt:"2026-12-09T12:00:00.000Z",
    refs:[{id:"longitudinal:human#0",revision:1,sourceEventId:"human",kind:"longitudinal"},
      {id:"card",revision:1,sourceEventId:"event"}]};
  const signals = {relevance:0.5,confidence:0.5,novelty:0,urgency:0,contradiction:0};
  const context = {getSnapshot:async()=>snapshot,readSnapshot:async()=>snapshot,
    resolve:async(_identity:unknown,id:string)=>id==="card"?
      {id,revision:1,sourceEventId:"event",signals,epistemic:"reported_fact",title:"contract",body:"contract"}:null,
    projections:{db:{rawQuery:async()=>[]}}};
  const result = await new GlobalAttentionWorkspace(context as never).select(identity,"contract",400);
  assert.equal(result.contextSnapshotId,snapshot.id);
  assert.deepEqual(result.selected.map(record=>record.id),["card"]);
});
