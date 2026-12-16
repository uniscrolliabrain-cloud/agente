import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL_WORKSPACES } from "../packages/workspaces/src/index.ts";
import { WorkspaceModuleRegistry } from "../apps/server/src/engine/workspaces/registry.ts";
import { WorkspaceDispatcher } from "../apps/server/src/engine/workspaces/dispatcher.ts";
import { createAuthorizedWorkspaceReferenceResolver } from "../apps/server/src/engine/views/authorized-reference.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
test("trusted reference resolver re-reads native workspace and denies mismatched or revoked scope",async()=>{
 const registry=new WorkspaceModuleRegistry();registry.registerAll(ALL_WORKSPACES);
 let active=true;
 const denied=async()=>{throw Error("unexpected raw store access");};
 const dispatcher=new WorkspaceDispatcher({db:{get:denied,list:denied,put:denied,insertIfAbsent:denied,remove:denied}},{
  authorizeRead:async()=>active,
  readSharedProjection:async()=>[{tenantId:"tenant-a",value:{id:"project-a",name:"Authorized project"}}],
 });
 const resolve=createAuthorizedWorkspaceReferenceResolver(registry,dispatcher);
 const principal={tenantId:"tenant-a",actorId:"alice",owner:"alice"};
 const hint={workspaceId:"acme-obras",viewId:"detalle",entityId:"project-a"};
 const scoped=<T>(fn:()=>Promise<T>)=>runInTenantScope({tenantId:"tenant-a",actorId:"alice"},fn);
 const view=await scoped(()=>resolve(principal,hint));
 assert.equal(view?.source.entityId,"project-a");
 assert.equal(view?.freshness.stale,true);
 assert.deepEqual(view?.permissions.canAct,[]);
 assert.equal(await scoped(()=>resolve(principal,{...hint,entityId:"foreign"})),null);
 assert.equal(await scoped(()=>resolve({...principal,actorId:"bob",owner:"bob"},hint)),null);
 assert.equal(await resolve(principal,hint),null);
 await assert.rejects(scoped(()=>resolve(principal,{...hint,spec:{}})));
 active=false;
 assert.equal(await scoped(()=>resolve(principal,hint)),null);
});
