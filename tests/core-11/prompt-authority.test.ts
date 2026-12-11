import { test } from "node:test";
import assert from "node:assert/strict";
import { PromptRegistry } from "../../apps/server/src/engine/cognition/v2/prompts.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { CognitiveIdentity } from "../../packages/domain/src/cognition-v2.ts";

const identity = {tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"p1",purpose:"chat"} as CognitiveIdentity;
const now = Date.parse("2026-12-08T12:00:00Z");
const text = "synthetic prompt";
const messages = [{id:"m1",role:"user" as const,content:"hello"}];
const envelope = {schemaVersion:"2.0",id:"prompt:test",tenantId:"A",actorId:"alice",lane:"fast",runKey:"run",threadId:"thread",runId:"run",identity,snapshotId:"s1",snapshotDigest:digest("snapshot"),watermark:"1",text,messages,digest:digest({text,messages}),tokens:16,messageTokens:42,segments:[],createdAt:new Date(now).toISOString(),expiresAt:new Date(now+60000).toISOString()};
test("direct prompt lookup rejects revoked rows", async () => {
  let queried = false;
  let revoked = false;
  const db = {rawQuery:async (sql:string) => {
    queried = true;
    return [{id:envelope.id,lane:envelope.lane,snapshot_id:envelope.snapshotId,digest:envelope.digest,data:envelope,revoked}];
  }};
  const registry = new PromptRegistry(db as never, {} as never, {assertAuthorized:async()=>{}},()=>now);
  assert.equal((await registry.resolve(identity,envelope.id))?.id,envelope.id);
  assert.equal(await registry.resolve({...identity,policyRevision:"p2"},envelope.id),null);
  revoked = true;
  assert.equal(await registry.resolve(identity,envelope.id),null);
  assert.equal(queried,true);
});
test("prompt record rejects a segment that is not bound to its reference",async()=>{
 const db = {transaction:async()=>{throw Error("unexpected write");}};
 const registry = new PromptRegistry(db as never,{} as never,{assertAuthorized:async()=>{}},()=>now);
 await assert.rejects(()=>registry.record(identity,{lane:"fast",runKey:"run",threadId:"thread",runId:"run",text,messages,snapshot:{id:"s1",digest:digest("snapshot"),watermark:"1",refs:[{id:"right",revision:1,sourceEventId:"event"}],segments:[{refId:"wrong",text:"synthetic",trust:"untrusted_data",tokens:1}]}}),/PROMPT_SEGMENT_UNANCHORED/);
});
