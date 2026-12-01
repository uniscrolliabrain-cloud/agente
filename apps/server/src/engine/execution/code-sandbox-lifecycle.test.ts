import {test} from "node:test";
import assert from "node:assert/strict";
import {CodeSandboxLifecycle} from "./code-sandbox-lifecycle.ts";
import type {CodeSessionStore,CodeSessionRecord} from "./code-session-store.ts";
const id="123e4567-e89b-42d3-a456-426614174000";
const session={id,repository:"org/repo",expiresAt:"2030-01-01T00:00:00Z",scope:{tenantId:"t",owner:"o",actorId:"a",connectionId:"c",connectionGeneration:"1",repositoryId:"r",correlationId:"x",revision:"a".repeat(40)}};
function fixture(allow=true,fail=false){
 let row:CodeSessionRecord|undefined;let calls=0;
 const store={create:async()=>row={id,session,state:"preparing",version:1},get:async()=>row,transition:async(_id:string,v:number,state:CodeSessionRecord["state"],fields={})=>{if(!row||row.version!==v)throw Error("CAS");return row={...row,...fields,state,version:v+1};}} as unknown as CodeSessionStore;
 const provider={prepare:async()=>{calls++;return "p"},execute:async()=>{calls++;if(fail)throw Error("lost");return {exitCode:0,output:"{}",truncated:false}},destroy:async()=>{calls++}};
 return {service:new CodeSandboxLifecycle(store,provider,async()=>allow,()=>0),calls:()=>calls,row:()=>row};
}
test("denied open never dispatches",async()=>{const f=fixture(false);await assert.rejects(f.service.open(session));assert.equal(f.calls(),0)});
test("read-only lifecycle",async()=>{const f=fixture();await f.service.open(session);await f.service.run(id,{sessionId:id,operationId:id,kind:"status"});await f.service.close(id);assert.equal(f.row()?.state,"closed")});
test("legacy write denied before dispatch",async()=>{const f=fixture();await f.service.open(session);await assert.rejects(f.service.run(id,{sessionId:id,operationId:id,kind:"push",expectedHead:"a".repeat(40),expectedRemoteHead:null}));assert.equal(f.calls(),1)});
test("provider failure quarantines",async()=>{const f=fixture(true,true);await f.service.open(session);await assert.rejects(f.service.run(id,{sessionId:id,operationId:id,kind:"status"}));assert.equal(f.row()?.state,"unknown")});
