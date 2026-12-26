import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {CodeOnboardingReceipts} from "../apps/server/src/engine/execution/code-onboarding-receipts.ts";
import type {TenantScopedStore} from "../apps/server/src/db-tenant.ts";
const binding={tenantId:"t",owner:"o",taskId:"task",repositoryId:"123",revision:"a".repeat(40),planDigest:"b".repeat(64)};
function fixture(){
 const rows=new Map<string,Record<string,unknown>>();
 const db={
 get:async(_o:string,_k:string,id:string)=>structuredClone(rows.get(id)),
 insertIfAbsent:async(_o:string,_k:string,row:Record<string,unknown>&{id:string})=>{if(rows.has(row.id))return null;rows.set(row.id,structuredClone(row));return row;},
 compareAndSwap:async(_o:string,_k:string,id:string,expected:Record<string,unknown>,patch:Record<string,unknown>)=>{const row=rows.get(id);if(!row||Object.entries(expected).some(([k,v])=>JSON.stringify(row[k])!==JSON.stringify(v)))return null;const next={...row,...patch};rows.set(id,structuredClone(next));return next;}
 } as unknown as TenantScopedStore;
 return ()=>new CodeOnboardingReceipts(db,"t","o");
}
const evidence={binding,stage:"discover",receiptId:"receipt",evidenceDigest:"c".repeat(64),state:"confirmed"};
test("unresolved reservation survives restart and denies duplicate dispatch",async()=>{const store=fixture();assert.equal((await store().claimStage(binding,"discover")).dispatch,true);await assert.rejects(store().claimStage(binding,"discover"),/RECONCILIATION_REQUIRED/);});
test("only reserved attempt can finalize; identical receipt replays",async()=>{const store=fixture();const c=await store().claimStage(binding,"discover");assert.ok(c.dispatch);await assert.rejects(store().recordStage(evidence,randomUUID()),/FENCE_DENIED/);await store().recordStage(evidence,c.claim.attemptId);assert.deepEqual(await store().recordStage(evidence,c.claim.attemptId),evidence);assert.equal((await store().claimStage(binding,"discover")).dispatch,false);await assert.rejects(store().recordStage({...evidence,receiptId:"other"},c.claim.attemptId),/CONFLICT/);});
test("later stage requires confirmed predecessor",async()=>{const store=fixture();await assert.rejects(store().claimStage(binding,"manifest"),/PREDECESSOR/);});
test("another task cannot silently reclaim same revision stage",async()=>{const store=fixture();await store().claimStage(binding,"discover");await assert.rejects(store().claimStage({...binding,taskId:"other"},"discover"));});
test("tenant mismatch is rejected",async()=>{await assert.rejects(fixture()().claimStage({...binding,tenantId:"other"},"discover"),/SCOPE_DENIED/);});
