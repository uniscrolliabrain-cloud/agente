import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../../apps/server/src/db.ts";
import { DurableThreadInterlocutorStore, ensureSchema } from "../../../apps/server/src/engine/transversal/thread/index.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import type { TransferProposal, TransferDecision } from "../../../packages/domain/src/transversal.ts";
import type { TransversalBusEvent } from "../../../packages/domain/src/transversal.ts";
const identity: CognitiveIdentity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat"};
const at="2026-12-16T00:00:00.000Z";
const proposal: TransferProposal={schemaVersion:1,proposalId:"p1",idempotencyKey:"p1",tenantId:"A",actorId:"alice",threadId:"thread",originRunId:"run",from:{kind:"default"},to:{kind:"persona",personaId:"marcos"},reason:"human_request",intent:{schemaVersion:1,kind:"transfer",mentions:[],classifier:"lexicon",confidence:1,inputDigest:"a".repeat(64),authority:"none"},expectedRevision:0,createdAt:at,authority:"none"};
const decision: Extract<TransferDecision,{status:"allowed"}>={status:"allowed",proposalId:"p1",decisionId:"d1",policyRevision:"1",profileDigest:"b".repeat(64),decidedAt:at};
async function fixture(fn:(store:DurableThreadInterlocutorStore, events:TransversalBusEvent[])=>Promise<void>, schema=true){
 const db=await createStore(); let n=0; const events:TransversalBusEvent[]=[];
 try {if(schema)await ensureSchema(db); await fn(new DurableThreadInterlocutorStore(db,{now:()=>new Date(at),id:p=>p+ ++n},{emit:async(_i,name)=>{events.push(name);}}),events);}finally{await db.close();}
}
test("default state",async()=>fixture(async s=>{const state=await s.read(identity,"thread");assert.equal(state.revision,0);assert.deepEqual(state.current,{kind:"default"});}));
test("apply and durable read",async()=>fixture(async(s,e)=>{const receipt=await s.apply(identity,proposal,decision);assert.equal(receipt.state,"applied");assert.equal((await s.read(identity,"thread")).revision,1);assert.deepEqual((await s.read(identity,"thread")).current,proposal.to);assert.deepEqual(e,["conversation.routed"]);}));
test("duplicate and stale",async()=>fixture(async(s,e)=>{const first=await s.apply(identity,proposal,decision);const duplicate=await s.apply(identity,proposal,decision);assert.equal(duplicate.state,"duplicate");assert.equal(duplicate.receiptId,first.receiptId);assert.equal((await s.apply(identity,{...proposal,proposalId:"p2",idempotencyKey:"p2"},{...decision,proposalId:"p2",decisionId:"d2"})).state,"stale");assert.equal(e.length,1);}));
test("concurrent revisions",async()=>fixture(async(s)=>{const results=await Promise.all([s.apply(identity,proposal,decision),s.apply(identity,{...proposal,proposalId:"p2",idempotencyKey:"p2"},{...decision,proposalId:"p2",decisionId:"d2"})]);assert.deepEqual(results.map(x=>x.state).sort(),["applied","stale"]);}));
test("tenant and actor isolation",async()=>fixture(async s=>{await s.apply(identity,proposal,decision);for(const other of [{...identity,tenantId:"B"},{...identity,actorId:"bob",owner:"bob"}]){assert.equal((await s.read(other,"thread")).revision,0);assert.deepEqual(await s.history(other,"thread",10),[]);await assert.rejects(s.apply(other,proposal,decision));}}));
test("ordered history",async()=>fixture(async s=>{await s.apply(identity,proposal,decision);await s.apply(identity,{...proposal,proposalId:"p2",idempotencyKey:"p2",expectedRevision:1,from:proposal.to,to:{kind:"default"}},{...decision,proposalId:"p2",decisionId:"d2",profileDigest:null});const h=await s.history(identity,"thread",10);assert.equal(h.length,2);assert.deepEqual(h.map(x=>x.revisionAfter),[2,1]);}));

test("event observes committed revision and rollback emits nothing",async()=>{
 const db=await createStore();let n=0;const observed:number[]=[];
 try{await ensureSchema(db);const clock={now:()=>new Date(at),id:(p:string)=>p+ ++n};
 const s=new DurableThreadInterlocutorStore(db,clock,{emit:async()=>{observed.push((await s.read(identity,"thread")).revision);}});
 await assert.rejects(db.transaction(async()=>{await s.apply(identity,proposal,decision);throw Error("rollback");}),/rollback/);
 assert.equal((await s.read(identity,"thread")).revision,0);assert.deepEqual(observed,[]);
 await s.apply(identity,proposal,decision);assert.deepEqual(observed,[1]);
 const restarted=new DurableThreadInterlocutorStore(db,clock,{emit:async()=>{}});
 assert.deepEqual((await restarted.read(identity,"thread")).current,proposal.to);
 }finally{await db.close();}
});
test("measure transfer latency",async()=>fixture(async s=>{const start=performance.now();await s.apply(identity,proposal,decision);console.log("AG04 apply ms:",performance.now()-start);}));
const postgres=process.env.COGNITION_TEST_POSTGRES_URL;
test("native Postgres concurrency",{skip:!postgres},async()=>{
 const db=await createStore({databaseUrl:postgres}),other=await createStore({databaseUrl:postgres});
 const i={...identity,tenantId:"ag04-"+crypto.randomUUID()};let n=0;const clock={now:()=>new Date(at),id:(p:string)=>p+ ++n};const sink={emit:async()=>{}};
 try{await ensureSchema(db);const a=new DurableThreadInterlocutorStore(db,clock,sink),b=new DurableThreadInterlocutorStore(other,clock,sink);
 const p={...proposal,tenantId:i.tenantId};const q={...p,proposalId:"p2",idempotencyKey:"p2"};
 const results=await Promise.all([a.apply(i,p,decision),b.apply(i,q,{...decision,proposalId:"p2",decisionId:"d2"})]);
 assert.deepEqual(results.map(x=>x.state).sort(),["applied","stale"]);assert.equal((await b.read(i,p.threadId)).revision,1);
 }finally{await db.close();await other.close();}
});

test("conflicting retry never masquerades as duplicate",async()=>fixture(async(s,e)=>{
 await s.apply(identity,proposal,decision);
 await assert.rejects(s.apply(identity,{...proposal,to:{kind:"persona",personaId:"ana"}},decision),/IDEMPOTENCY_CONFLICT/);
 await assert.rejects(s.apply(identity,{...proposal,proposalId:"p2"},{...decision,proposalId:"p2"}),/IDEMPOTENCY_CONFLICT/);
 assert.equal((await s.read(identity,"thread")).revision,1);assert.equal(e.length,1);
}));
test("mismatched policy and decision cannot write",async()=>fixture(async(s,e)=>{
 await assert.rejects(s.apply(identity,proposal,{...decision,policyRevision:"old"}),/INVALID_TRANSFER_DECISION/);
 await assert.rejects(s.apply(identity,proposal,{...decision,proposalId:"other"}),/INVALID_TRANSFER_DECISION/);
 assert.equal((await s.read(identity,"thread")).revision,0);assert.deepEqual(e,[]);
}));
test("stale first request does not create row",async()=>{
 const db=await createStore();try{await ensureSchema(db);const s=new DurableThreadInterlocutorStore(db,{now:()=>new Date(at),id:p=>p+"1"},{emit:async()=>{throw Error("unexpected event");}});
 assert.equal((await s.apply(identity,{...proposal,expectedRevision:9},decision)).state,"stale");
 assert.equal((await db.rawQuery("SELECT * FROM transversal_ag04_thread_state")).length,0);
 }finally{await db.close();}
});
test("invalid limits rejected",async()=>fixture(async s=>{for(const n of [0,-1,NaN,1.5,1001])await assert.rejects(s.history(identity,"thread",n),/INVALID_HISTORY_LIMIT/);}));
