import assert from "node:assert/strict";
import { test } from "node:test";
import { isRetryableClaim } from "../apps/server/src/engine/execution/capability-runner.ts";
test("G30 retries require bounded fencing and attempt identity",()=>{
 const valid={retrySafe:true,fence:1,attemptId:"attempt"};
 assert.equal(isRetryableClaim(valid),true);
 for(const fence of [0,-1,1.5,NaN,Infinity,Number.MAX_SAFE_INTEGER,undefined])
   assert.equal(isRetryableClaim({...valid,fence}),false);
 assert.equal(isRetryableClaim({...valid,attemptId:undefined}),false);
 assert.equal(isRetryableClaim({...valid,retrySafe:false}),false);
});
