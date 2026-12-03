import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../apps/server/src/db.ts";
import {TenantScopedStore} from "../apps/server/src/db-tenant.ts";
import {runInTenantScope,currentTenantScope} from "../apps/server/src/tenant-scope.ts";
import {TenantService} from "../apps/server/src/engine/tenant.ts";
import {resolveTenantPrincipal,type TenantPrincipalDeps} from "../apps/server/src/tenant-principal.ts";
import {testConfig} from "./helpers/config.ts";
import type {Actor} from "../packages/domain/src/actor.ts";
test("request scans remain scoped even after another tenant populated the process cache",async()=>{
 const db=await createStore();
 try{
  const tdb=new TenantScopedStore(db,async()=>currentTenantScope()!.tenantId);
  const run=<T>(tenantId:string,fn:()=>T)=>runInTenantScope({tenantId,actorId:"shared"},fn);
  await Promise.all(["A","B"].map(t=>run(t,()=>tdb.put("shared","tasks",{id:t,status:"queued"}))));
  for(const t of ["A","B"]){
   await run(t,async()=>{
    assert.deepEqual((await tdb.scan<{id:string}>("tasks")).map(r=>r.value.id),[t]);
    assert.deepEqual((await tdb.scanByStatus<{id:string}>("tasks",["queued"],1)).map(r=>r.value.id),[t]);
    assert.deepEqual((await tdb.scanByStatusWithTenant<{id:string}>("tasks",["queued"],1)).map(r=>r.tenantId),[t]);
    assert.deepEqual((await tdb.scanByStatusWithCursor<{id:string}>("tasks",["queued"],1)).map(r=>r.id),[t]);
    await assert.rejects(tdb.scanByPrefix("tasks",t==="A"?"B":"A"),/TENANT_STORAGE_SCOPE_MISMATCH/);
   });
  }
  const bad=new TenantScopedStore(db,async()=>"B");
  await run("A",()=>assert.rejects(bad.get("shared","tasks","B"),/TENANT_STORAGE_SCOPE_MISMATCH/));
 }finally{await db.close();}
});
test("last membership removal cannot reactivate legacy authority",async()=>{
 const db=await createStore();
 try{
  const svc=new TenantService(db,testConfig());
  await svc.setMembership("user","A");await svc.addMembership("user","A","owner");
  await svc.removeMembership("user","A");
  assert.equal(await svc.hasDurableMemberships("A"),true);
  const deps:TenantPrincipalDeps={owner:"user",legacyFallbackAllowed:true,requestId:"request",sessionTenant:async()=>undefined,
   membershipTenant:o=>svc.resolveStrict(o),membershipsFor:o=>svc.membershipsFor(o),hasDurableMemberships:t=>svc.hasDurableMemberships(t)};
  const p=await resolveTenantPrincipal(deps);assert.equal(p.ok,false);
  const jwtActor={kind:"human",id:"user",userId:"user",tenantId:"A",roles:["owner"]} as Actor;
  const jwt=await resolveTenantPrincipal({...deps,jwtActor});assert.equal(jwt.ok,false);
 }finally{await db.close();}
});
test("membership read failure cannot become default authority",async()=>{
 const result=await resolveTenantPrincipal({owner:"user",legacyFallbackAllowed:true,requestId:"request",sessionTenant:async()=>undefined,
  membershipTenant:async()=>({tenantId:"default",source:"default"}),membershipsFor:async()=>{throw Error("offline");}});
 assert.equal(result.ok,false);
 if(!result.ok)assert.equal(result.code,"DB_UNAVAILABLE");
});
test("scope is copied and restored on nested async calls",async()=>{
 const input={tenantId:"A",actorId:"user"};
 await runInTenantScope(input,async()=>{
  input.tenantId="B";assert.equal(currentTenantScope()?.tenantId,"A");
  await runInTenantScope({tenantId:"B",actorId:"user"},async()=>assert.equal(currentTenantScope()?.tenantId,"B"));
  assert.equal(currentTenantScope()?.tenantId,"A");
 });
 assert.equal(currentTenantScope(),undefined);
});
