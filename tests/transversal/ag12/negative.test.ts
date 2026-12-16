import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { referencePorts, identity, persona } from "./reference-ports.ts";
import type { TransferProposal } from "../../../packages/domain/src/transversal.ts";

async function proposal(f: ReturnType<typeof referencePorts>, id: string, target: string): Promise<TransferProposal> {
  const intent=await f.ports.classifier.classify(identity,{text:"pásame con "+target,current:persona("laia"),names:[target]});
  return {schemaVersion:1,proposalId:id,idempotencyKey:id,tenantId:identity.tenantId,actorId:identity.actorId,threadId:"thread",originRunId:id,from:persona("laia"),to:persona(target),reason:"human_request",intent,expectedRevision:0,createdAt:f.ports.clock.now().toISOString(),authority:"none"};
}
test("reference: duplicate receipt and stale revision cannot apply twice",async()=>{
  const f=referencePorts();
  const a=await proposal(f,"a","ana"), b=await proposal(f,"b","marcos");
  const da=await f.ports.authority.decide(identity,a), db=await f.ports.authority.decide(identity,b);
  assert.equal(da.status,"allowed");assert.equal(db.status,"allowed");
  const first=await f.ports.threads.apply(identity,a,da);
  assert.equal(first.state,"applied");
  const replay=await f.ports.threads.apply(identity,a,da);
  assert.equal(replay.state,"duplicate");assert.equal(replay.receiptId,first.receiptId);
  assert.equal((await f.ports.threads.apply(identity,b,db)).state,"stale");
  assert.equal((await f.ports.threads.read(identity,"thread")).revision,1);
});
test("reference: disabled destination and revoked identity are denied",async()=>{
  const f=referencePorts(), a=await proposal(f,"a","ana");
  f.disabled.add("ana");
  assert.equal((await f.ports.authority.decide(identity,a)).status,"denied");
  f.revoked.add(identity.actorId);
  assert.equal((await f.ports.authority.decide(identity,a)).status,"denied");
});
test("reference: abort before classification",async()=>{
  const f=referencePorts(), c=new AbortController();c.abort();
  await assert.rejects(()=>f.ports.classifier.classify(identity,{text:"pásame con Ana",current:persona("laia"),names:["Ana"],signal:c.signal}),/ABORTED/);
});
test("reference: bridge excludes text exceeding byte budget",async()=>{
  const f=referencePorts(), a=await proposal(f,"a","ana"), d=await f.ports.authority.decide(identity,a);
  assert.equal(d.status,"allowed");
  const receipt=await f.ports.threads.apply(identity,a,d);
  const text="á".repeat(10);
  f.journal.push({tenantId:identity.tenantId,actorId:identity.actorId,threadId:"thread",segment:{sourceRunId:"source",sourceInterlocutor:persona("laia"),role:"user",text,digest:createHash("sha256").update(text).digest("hex")}});
  const bridge=await f.ports.bridge.build(identity,{threadId:"thread",receipt,budgetBytes:10});
  assert.equal(bridge.segments.length,0);
  assert.deepEqual(bridge.omitted,[{sourceRunId:"source",reason:"budget"}]);
});
