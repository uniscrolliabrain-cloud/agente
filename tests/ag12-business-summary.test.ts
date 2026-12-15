import assert from "node:assert/strict";
import { test } from "node:test";
import { businessEffectState,summarizeBusinessTurn,type BusinessReceiptReader } from "../apps/server/src/engine/cognition/v2/business-receipts.ts";

test("AG12 business summary preserves uncertainty and exact receipt identity",()=>{
  type Result=Awaited<ReturnType<BusinessReceiptReader["readTurn"]>>;
  type Receipt=Result["tasks"][number]["receipts"][number];
  const receipt:Receipt={id:"receipt-a",stepId:"step-a",capabilityId:"search_drive_files",status:"accepted",fence:1,attemptId:"attempt-a",
    dispatch:"not_established",confirmation:"unconfirmed",effectState:businessEffectState("accepted","accepted")};
  const result:Result={tasks:[{taskId:"task-a",receipts:[receipt],truncated:false}],truncated:false};
  const summary=summarizeBusinessTurn(result);
  assert.equal(summary.receipts[0].effectState,"accepted_unconfirmed");
  assert.equal(summary.receipts[0].receiptId,receipt.id);
  assert.equal(summary.receipts[0].taskId,"task-a");
  assert.equal(summary.authority,"none");
  assert.equal(summary.incomplete,false);
  assert.equal(summarizeBusinessTurn({tasks:[{taskId:"task-b",receipts:[],truncated:false}],truncated:false}).incomplete,true);
  const large=summarizeBusinessTurn({tasks:[{taskId:"task-a",receipts:Array.from({length:30},(_,i)=>({...receipt,id:"r"+i})),truncated:false}],truncated:false},256);
  assert.ok(Buffer.byteLength(JSON.stringify(large),"utf8")<=256);
  assert.ok(large.omitted>0);
  assert.equal(large.incomplete,true);
  assert.equal(businessEffectState("done","confirmed"),"adapter_confirmed");
  assert.equal(businessEffectState("outcome_unknown",null),"uncertain");
});
