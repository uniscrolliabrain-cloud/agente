import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../../apps/server/src/db.ts";
import {FeedbackScoring} from "../../apps/server/src/engine/feedback/scoring.ts";
import {contextScorer} from "../../apps/server/src/engine/cognition/v2/context.ts";
import {record} from "../fixtures/cognition-v2/record.ts";
test("V2 feedback is owner-scoped and changes relevance only",async()=>{
 const db=await createStore();
 try{
  for(const [id,owner,rating] of [["one","alice","useful"],["two","bob","not_useful"]]){
    await db.put("A","feedback",{id,tenantId:"A",owner,taskId:"t",rating,createdAt:new Date().toISOString()});
  }
  const weights=await new FeedbackScoring(db).multipliersFor("A","alice");
  assert.equal(weights.t,1.5);
  assert.deepEqual(await new FeedbackScoring(db).multipliersFor("B","alice"),{});
  const memory={...record(),kind:"memory" as const,memoryKind:"episodic" as const,body:JSON.stringify({source:{kind:"task",id:"t"}})};
  assert.equal(contextScorer("",weights)(memory),contextScorer("")(memory)*1.5);
  assert.equal(memory.epistemic,record().epistemic);
  assert.equal(contextScorer("",weights)(record()),contextScorer("")(record()));
 }finally{await db.close();}
});
