import {test} from "node:test";
import assert from "node:assert/strict";
import {CodeOperationReceipts} from "./code-operation-receipts.ts";
import type {TenantScopedStore} from "../../db-tenant.ts";
const id="123e4567-e89b-42d3-a456-426614174000";
const session={id,repository:"org/repo",expiresAt:"2030-01-01T00:00:00Z",scope:{tenantId:"t",owner:"o",actorId:"a",connectionId:"c",connectionGeneration:"1",repositoryId:"r",correlationId:"x",revision:"a".repeat(40)}};
const op={sessionId:id,operationId:id,kind:"replace",path:"a.ts",expectedSha256:"b".repeat(64),text:"one"};
function fixture(){const rows=new Map<string,Record<string,unknown>>();const db={get:async(_o:string,_k:string,i:string)=>rows.get(i),insertIfAbsent:async(_o:string,_k:string,v:Record<string,unknown>&{id:string})=>{if(rows.has(v.id))return null;rows.set(v.id,v);return v;},compareAndSwap:async(_o:string,_k:string,i:string,e:Record<string,unknown>,p:Record<string,unknown>)=>{const r=rows.get(i);if(!r||Object.entries(e).some(([k,v])=>r[k]!==v))return null;const n={...r,...p};rows.set(i,n);return n;}} as unknown as TenantScopedStore;return ()=>new CodeOperationReceipts(db,"t","o");}
test("restart does not redispatch claimed operation",async()=>{const f=fixture();assert.equal((await f().claim(session,op)).dispatch,true);assert.equal((await f().claim(session,op)).dispatch,false)});
test("changed payload conflicts",async()=>{const f=fixture();await f().claim(session,op);await assert.rejects(f().claim(session,{...op,text:"two"}))});
test("unknown remains non-dispatchable",async()=>{const f=fixture();const r=await f().claim(session,op);await f().finish(r.receipt,{state:"unknown"});assert.equal((await f().claim(session,op)).receipt.state,"unknown")});
test("scope denied",async()=>{await assert.rejects(fixture()().claim({...session,scope:{...session.scope,tenantId:"other"}},op))});
