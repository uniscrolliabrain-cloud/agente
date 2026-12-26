import test from "node:test";
import assert from "node:assert/strict";
import {Hono} from "hono";
import {createStore} from "../../apps/server/src/db.ts";
import {TenantScopedStore} from "../../apps/server/src/db-tenant.ts";
import {currentTenantScope,runInTenantScope} from "../../apps/server/src/tenant-scope.ts";
import {portfolioRoutes,type PortfolioManualPorts} from "../../apps/server/src/portfolio-routes.ts";
import type {AuthzDeps,PolicyContext} from "../../apps/server/src/engine/authz/pdp.ts";
import {AppError} from "../../apps/server/src/errors.ts";
const actorId="founder";
const stamp="2026-12-14T10:00:00.000Z";
const method={methodId:"qualification",purpose:"customer-qualification",revision:1,documentId:"relaciones-01",sourceRevision:1,blockId:"b1",sourceDigest:"a".repeat(64)};
const input={requestId:"123e4567-e89b-42d3-a456-426614174000",expectedUpdatedAt:stamp,method,result:"Llamada realizada manualmente."};
test("manual result scope, idempotency, stale method, permission and zero tasks",async()=>{
 const raw=await createStore();
 try{
  const db=new TenantScopedStore(raw,async()=>currentTenantScope()!.tenantId);
  let writable=true,methodCurrent=true,active=true;
  const authz:AuthzDeps={pdp:{can:async(_ctx,action)=>active&&action==="read"?"allow":"deny"},fieldFilter:{filter:async(_ctx,_resource,record)=>record}};
  const ports:PortfolioManualPorts={resolveConfirmedMethod:async()=>methodCurrent?method:null,listMethods:async()=>methodCurrent?[method]:[],canRecord:async()=>writable};
  const app=new Hono<{Variables:{owner:string;ctx:PolicyContext}}>();
  app.onError((e,c)=>e instanceof AppError?c.json({error:e.message},e.status as 403|404|409|503):c.json({error:e.message},500));
  app.use("*",async(c,next)=>{
   const tenantId=c.req.header("x-test-tenant")??"alpha";
   c.set("owner",actorId);
   c.set("ctx",{tenantId,actor:{kind:"human",id:actorId,userId:actorId,tenantId,active:true,roles:["owner"],profile:{name:"Founder",language:"es"}}});
   return runInTenantScope({tenantId,actorId},()=>next());
  });
  app.route("/",portfolioRoutes(db,authz,async()=>active,ports));
  const path="/projects/same/manual-results";
  const send=(tenantId:string,body:unknown)=>app.request(path,{method:"POST",headers:{"x-test-tenant":tenantId,"content-type":"application/json"},body:JSON.stringify(body)});
  const get=(tenantId:string)=>app.request(path+"/"+input.requestId,{headers:{"x-test-tenant":tenantId}});
  for(const tenantId of ["alpha","beta"])await runInTenantScope({tenantId,actorId},()=>db.put(actorId,"projects",{id:"same",name:tenantId,updatedAt:stamp}));
  writable=false;assert.equal((await send("alpha",input)).status,403);writable=true;
  assert.equal((await send("alpha",{...input,expectedUpdatedAt:"2026-12-13T10:00:00.000Z"})).status,409);
  methodCurrent=false;assert.equal((await send("alpha",input)).status,409);methodCurrent=true;
  const first=await send("alpha",input);assert.equal(first.status,200,await first.clone().text());
  const replay=await send("alpha",input);assert.equal(replay.status,200);assert.deepEqual(await first.json(),await replay.json());
  assert.equal((await send("alpha",{...input,result:"different"})).status,409);
  assert.equal((await get("beta")).status,404);
  const own=await get("alpha");assert.equal(own.status,200);
  assert.equal((await own.json() as {receipt:{result:string}}).receipt.result,input.result);
  const list=async(tenantId:string)=>(await app.request(path,{headers:{"x-test-tenant":tenantId}})).json() as Promise<{results:{result:string}[]}>;
  assert.deepEqual((await list("alpha")).results.map(r=>r.result),[input.result]);assert.deepEqual((await list("beta")).results,[]);
  active=false;assert.equal((await get("alpha")).status,403);assert.equal((await app.request(path,{headers:{"x-test-tenant":"alpha"}})).status,403);active=true;
  for(const tenantId of ["alpha","beta"])await runInTenantScope({tenantId,actorId},async()=>{assert.equal((await db.list(actorId,"tasks")).length,0);assert.equal((await db.list(actorId,"project-manual-results")).length,tenantId==="alpha"?1:0);});
 }finally{await raw.close();}
});
