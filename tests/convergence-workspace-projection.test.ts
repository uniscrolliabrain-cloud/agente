import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorkspaceSharedProjectionReader } from "../apps/server/src/engine/workspaces/shared-projection.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import type { AuthzDeps } from "../apps/server/src/engine/authz/pdp.ts";
import type { TenantScopedStore } from "../apps/server/src/db-tenant.ts";

const req={tenantId:"tenant-a",actorId:"employee",owner:"employee",workspaceId:"acme-obras",queryId:"obras.resumen",queryVersion:1,kind:"projects",limit:10};
const run=<T>(fn:()=>Promise<T>)=>runInTenantScope({tenantId:"tenant-a",actorId:"employee"},fn);
const rows=[{owner:"colleague",value:{id:"project-1",tenantId:"tenant-a",name:"Shared",description:"Hidden field",credential:"never return"}},
 {owner:"private-owner",value:{id:"private",tenantId:"tenant-a",name:"Private"}}];
const db={scanByPrefix:async <T>()=>structuredClone(rows) as unknown as {owner:string;value:T}[]} satisfies Pick<TenantScopedStore,"scanByPrefix">;
const fieldFilter:AuthzDeps["fieldFilter"]={filter:async(_ctx,_resource,record)=>record};
test("shared reader delegates record and field authority to the existing PDP",async()=>{
 const pdp:AuthzDeps["pdp"]={can:async(ctx,action,resource,field,target)=>{
  assert.equal(ctx.tenantId,"tenant-a");assert.equal(ctx.actor.id,"employee");assert.equal(action,"read");assert.equal(resource,"project");
  return target.ownerId==="colleague"&&field!=="description"?"allow":"deny";
 }};
 const read=createWorkspaceSharedProjectionReader({db,pdp,fieldFilter,authorizeRead:async()=>true});
 assert.deepEqual(await run(()=>read(req)),[{tenantId:"tenant-a",value:{id:"project-1",name:"Shared"}}]);
});
test("shared reader has no implicit grant from tenant membership",async()=>{
 const pdp:AuthzDeps["pdp"]={can:async()=>"deny"};
 const read=createWorkspaceSharedProjectionReader({db,pdp,fieldFilter,authorizeRead:async()=>true});
 assert.deepEqual(await run(()=>read(req)),[]);
});
test("shared reader rejects unbound resources and missing native policies before reading",async()=>{
 const pdp:AuthzDeps["pdp"]={can:async()=>"allow"};
 const dbDenied={scanByPrefix:async <T>():Promise<{owner:string;value:T}[]>=>{throw Error("UNEXPECTED_SCAN");}};
 const read=createWorkspaceSharedProjectionReader({db:dbDenied,pdp,fieldFilter,authorizeRead:async()=>true});
 await assert.rejects(run(()=>read({...req,kind:"credentials"})),/Consulta compartida no autorizada/);
 await assert.rejects(run(()=>read({...req,workspaceId:"acme-clientes",queryId:"clientes.bandeja",kind:"whatsapp-inbox"})),/Politica de proyeccion no disponible/);
 await assert.rejects(run(()=>read({...req,tenantId:"tenant-b"})),/Acceso denegado/);
});
test("shared reader rejects a foreign source even if the storage port is defective",async()=>{
 const pdp:AuthzDeps["pdp"]={can:async()=>"allow"};
 const foreign={scanByPrefix:async <T>()=>[{owner:"colleague",value:{id:"foreign",tenantId:"tenant-b"} as unknown as T}]};
 const read=createWorkspaceSharedProjectionReader({db:foreign,pdp,fieldFilter,authorizeRead:async()=>true});
 await assert.rejects(run(()=>read(req)),/WORKSPACE_SHARED_SOURCE_TENANT_MISMATCH/);
});

test("shared reader denies disclosure when an earlier field is revoked during later reads",async()=>{
 let revoked=false;
 const pdp:AuthzDeps["pdp"]={can:async(_ctx,_action,_resource,field,target)=>{
   if(target.ownerId==="private-owner"){revoked=true;return "deny";}
   return revoked&&field==="name"?"deny":"allow";
 }};
 const read=createWorkspaceSharedProjectionReader({db,pdp,fieldFilter,authorizeRead:async()=>true});
 await assert.rejects(run(()=>read(req)),/Acceso revocado/);
});
