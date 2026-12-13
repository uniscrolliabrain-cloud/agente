import { test } from "node:test";
import assert from "node:assert/strict";
import { assertCodeRunReceipt, matchesPendingCodeTurn } from "../../apps/web/src/workspaces/code-v1/adapters/CodeContinuity.ts";
const input={sessionId:"session-A",requestId:"run-123"};
test("Code receipt must match both session and request",()=>{
 assert.doesNotThrow(()=>assertCodeRunReceipt(input,{accepted:true,sessionId:"session-A",runId:"run-123",replayed:true}));
 for(const result of [{accepted:true,sessionId:"session-B",runId:"run-123"},{accepted:true,sessionId:"session-A",runId:"other"},{accepted:false,sessionId:"session-A",runId:"run-123"}])
  assert.throws(()=>assertCodeRunReceipt(input,result),/CODE_UNCONFIRMED_RECEIPT/);
});
test("legacy receipt still requires matching session",()=>{
 assert.doesNotThrow(()=>assertCodeRunReceipt({sessionId:"session-A"},{accepted:true,sessionId:"session-A"}));
 assert.throws(()=>assertCodeRunReceipt({sessionId:"session-A"},{accepted:true,sessionId:"session-B"}));
});
test("pending recovery never acknowledges another session or mismatching request",()=>{
 assert.equal(matchesPendingCodeTurn(input,{sessionId:"session-A",id:"run-123"}),true);
 assert.equal(matchesPendingCodeTurn(input,{sessionId:"session-B",id:"run-123"}),false);
 assert.equal(matchesPendingCodeTurn(input,{sessionId:"session-A",id:"other"}),false);
 assert.equal(matchesPendingCodeTurn({sessionId:"session-A"},{sessionId:"session-A",id:"run-123"}),false);
});
