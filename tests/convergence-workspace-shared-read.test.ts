import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL_WORKSPACES } from "../packages/workspaces/src/index.ts";
import { WorkspaceDispatcher } from "../apps/server/src/engine/workspaces/dispatcher.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import type { WorkspaceContext } from "../packages/workspaces/src/contracts/index.ts";

const module = ALL_WORKSPACES.find(m=>m.manifest.id==="acme-obras")!;
const ctx:WorkspaceContext={tenantId:"tenant-a",owner:"employee",actorId:"employee",actorKind:"user",workspaceId:"acme-obras",permissions:[],correlationId:"test"};
const envelope={id:"q",workspaceId:"acme-obras",query:"obras.resumen",version:1,parameters:{},limit:10};
const db={get:async()=>{throw Error("RAW_STORE");},list:async()=>{throw Error("RAW_STORE");},put:async()=>{throw Error("RAW_STORE");},insertIfAbsent:async()=>{throw Error("RAW_STORE");},remove:async()=>{throw Error("RAW_STORE");}};
const run=<T>(fn:()=>Promise<T>)=>runInTenantScope({tenantId:"tenant-a",actorId:"employee"},fn);

test("shared read is denied without a trusted projection",async()=>{
 const dispatcher=new WorkspaceDispatcher({db},{authorizeRead:async()=>true});
 assert.equal((await run(()=>dispatcher.dispatchQuery(module,ctx,envelope))).status,"forbidden");
});
test("shared query receives only the bound projection request",async()=>{
 const dispatcher=new WorkspaceDispatcher({db},{authorizeRead:async()=>true,readSharedProjection:async request=>{
  assert.deepEqual(request,{tenantId:"tenant-a",owner:"employee",actorId:"employee",workspaceId:"acme-obras",queryId:"obras.resumen",queryVersion:1,kind:"projects",limit:10});
  return [{tenantId:"tenant-a",value:{id:"project-1",name:"Shared project"}}];
 }});
 const result=await run(()=>dispatcher.dispatchQuery(module,ctx,envelope));
 assert.equal(result.status,"ok");
 assert.deepEqual(result.items,[{id:"project-1",name:"Shared project"}]);
});
test("shared projection rejects foreign tenants",async()=>{
 const dispatcher=new WorkspaceDispatcher({db},{authorizeRead:async()=>true,readSharedProjection:async()=>[{tenantId:"tenant-b",value:{id:"foreign"}}]});
 await assert.rejects(run(()=>dispatcher.dispatchQuery(module,ctx,envelope)),/WORKSPACE_SHARED_RESULT_SCOPE_INVALID/);
});
test("revoked membership blocks shared results",async()=>{
 let active=true;
 const dispatcher=new WorkspaceDispatcher({db},{authorizeRead:async()=>active,readSharedProjection:async()=>{
  active=false;return [{tenantId:"tenant-a",value:{id:"project-1"}}];
 }});
 await assert.rejects(run(()=>dispatcher.dispatchQuery(module,ctx,envelope)),/WORKSPACE_SHARED_SCOPE_DENIED/);
});
