import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../apps/server/src/db.ts";
import { installCognitionV2,CognitiveProjectionStore } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { ContextServingFacade } from "../../apps/server/src/engine/cognition/v2/context.ts";
import { record } from "../fixtures/cognition-v2/record.ts";
import type { CognitiveIdentity } from "../../packages/domain/src/cognition-v2.ts";
const identity:CognitiveIdentity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat"};
test("C03 duplicate candidates consume the context budget only once",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const store=new CognitiveProjectionStore(db),source=record();
  await store.apply(source,"1");
  const latest=store.latest.bind(store);
  store.latest=async (...args)=>{const rows=await latest(...args);return [...rows,...rows];};
  const context=new ContextServingFacade(store,{authorize:async()=>true});
  const snapshot=await context.getSnapshot(identity,{query:"",maxTokens:4000,maxRefs:10});
  assert.equal(snapshot.refs.length,1);
  assert.equal(snapshot.segments.length,1);
  assert.equal(snapshot.usedTokens,snapshot.segments[0].tokens);
  assert.ok(await context.readSnapshot(identity,snapshot.id));
 }finally{await db.close();}
});
test("C03 refuses changed content during final snapshot revalidation",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const store=new CognitiveProjectionStore(db),source=record();
  await store.apply(source,"1");
  const context=new ContextServingFacade(store,{authorize:async()=>true});
  const resolve=context.resolve.bind(context);
  context.resolve=async (...args)=>{
   const current=await resolve(...args);
   return current?{...current,body:"changed after selection"}:null;
  };
  await assert.rejects(context.getSnapshot(identity,{query:"",maxTokens:4000,maxRefs:10}),/CONTEXT_CHANGED_RETRY/);
  assert.equal((await db.rawQuery("SELECT id FROM cognition_v2_snapshots")).length,0);
 }finally{await db.close();}
});
