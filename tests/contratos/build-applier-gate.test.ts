import test from "node:test";
import assert from "node:assert/strict";
import { BuildApplier } from "../../apps/server/src/engine/build-applier.ts";
test("review-only and cross-tenant artifacts cannot write",async()=>{
 for(const artifact of [{tenantId:"alpha",status:"ready_for_review"},{tenantId:"beta",status:"approved"}]){
  let writes=0;
  const db={get:async()=>({id:"build",kind:"schema",payload:{id:"default"},...artifact}),put:async()=>{writes++;}};
  await assert.rejects(()=>new BuildApplier(db as never).apply("alpha","build","human"));
  assert.equal(writes,0);
 }
});

test("approved status alone never authorizes publication",async()=>{
 let writes=0;
 const db={get:async()=>({id:"build",tenantId:"alpha",owner:"human",kind:"schema",status:"approved",payload:{id:"default",tenantId:"alpha",entities:[]}}),put:async()=>{writes++;}};
 await assert.rejects(()=>new BuildApplier(db as never).apply("alpha","build","human"),/BUILD_REVIEW_REQUIRED/);
 assert.equal(writes,0);
});
