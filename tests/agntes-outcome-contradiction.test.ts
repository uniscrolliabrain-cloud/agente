import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyAdapterFailure, classifyAdapterResult } from "../apps/server/src/engine/execution/outcome.ts";
test("G31 uncertainty dominates contradictory adapter declarations",()=>{
 for(const marker of [{outcomeUnknown:true},{code:"outcome_unknown"}]){
   assert.equal(classifyAdapterFailure({outcome:"failed_without_effect",...marker}).retrySafe,false);
   assert.equal(classifyAdapterFailure({outcome:"accepted",...marker}).outcome,"unknown");
   assert.equal(classifyAdapterResult({outcome:"confirmed",...marker}),"unknown");
 }
 assert.equal(classifyAdapterResult({outcome:"confirmed"}),"confirmed");
 assert.equal(classifyAdapterResult({outcome:"accepted"}),"accepted");
});
