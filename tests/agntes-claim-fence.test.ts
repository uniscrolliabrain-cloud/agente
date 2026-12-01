import assert from "node:assert/strict";
import { test } from "node:test";
import { isRetryableClaim } from "../apps/server/src/engine/execution/capability-runner.ts";
test("G30 retries require bounded fencing and attempt identity",()=>{
 const valid={retrySafe:true,fence:1,attemptId:"attempt",outcome:"failed_without_effect"};
 assert.equal(isRetryableClaim(valid),true);
 for(const fence of [0,-1,1.5,NaN,Infinity,Number.MAX_SAFE_INTEGER,undefined])
   assert.equal(isRetryableClaim({...valid,fence}),false);
 assert.equal(isRetryableClaim({...valid,attemptId:undefined}),false);
 assert.equal(isRetryableClaim({...valid,retrySafe:false}),false);
 for(const outcome of ["not_dispatched","rejected_before_dispatch","failed_without_effect"])
   assert.equal(isRetryableClaim({...valid,outcome}),true);
 for(const outcome of ["unknown","accepted","confirmed","",undefined])
   assert.equal(isRetryableClaim({...valid,outcome}),false);
 assert.equal(isRetryableClaim({...valid,attemptId:"  "}),false);
});
