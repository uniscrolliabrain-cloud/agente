import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyCurrentTransfer } from "../../../apps/server/src/engine/transversal/bridge/verify-transfer.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import type { TransferReceipt, ThreadInterlocutorState } from "../../../packages/domain/src/transversal.ts";
const identity={tenantId:"tenant-a",actorId:"actor-a",owner:"owner-a"} as CognitiveIdentity;
const receipt:TransferReceipt={receiptId:"r",proposalId:"p",decisionId:"d",tenantId:"tenant-a",threadId:"t",from:{kind:"default"},to:{kind:"persona",personaId:"ana"},revisionBefore:0,revisionAfter:1,state:"applied",appliedAt:"2026-12-16T00:00:00Z"};
const state:ThreadInterlocutorState={tenantId:"tenant-a",actorId:"actor-a",threadId:"t",current:receipt.to,revision:1,profileDigest:null,lastReceiptId:"r",updatedAt:receipt.appliedAt};
const check=(patch:Partial<ThreadInterlocutorState>={},r:TransferReceipt=receipt,history:TransferReceipt[]=[receipt])=>verifyCurrentTransfer({async read(){return {...state,...patch}},async history(){return history}})(identity,{threadId:"t",receipt:r,budgetBytes:6000});
test("recibo durable vigente y duplicado legítimo",async()=>{
 assert.equal(await check(),true);
 assert.equal(await check({}, {...receipt,state:"duplicate"}),true);
});
test("rechaza otro actor, tenant, hilo, revisión y destino",async()=>{
 for(const patch of [{actorId:"b"},{tenantId:"b"},{threadId:"b"},{revision:2},{lastReceiptId:"other"},{current:{kind:"default" as const}}]) assert.equal(await check(patch),false);
});
test("rechaza recibo inexistente, alterado u obsoleto",async()=>{
 assert.equal(await check({},receipt,[]),false);
 assert.equal(await check({}, {...receipt,decisionId:"forged"}),false);
 assert.equal(await check({}, {...receipt,state:"stale"}),false);
});
