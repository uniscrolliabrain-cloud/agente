import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { inspectOperation, type InspectionPorts } from "../apps/server/src/engine/authority/inspection.ts";
import { chatSopCatalogRoutes } from "../apps/server/src/chat-sop-catalog-routes.ts";
import type { PolicyContext } from "../apps/server/src/engine/authz/pdp.ts";
import type { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import type { ResolvedTarget } from "../apps/server/src/engine/authority/gate.ts";

const digest="a".repeat(64);
const ctx=(tenantId:string):PolicyContext=>({tenantId,actor:{kind:"human",id:"same",userId:"same",tenantId,roles:["owner"],active:true,profile:{name:"Founder",language:"es"}}});
const req={target:{kind:"capability",capabilityId:"example",contractDigest:digest},input:{},executorRoleId:"role"};
const target:ResolvedTarget={kind:"capability",id:"example",digest,tags:[],risk:"low",effects:["write"],requiresApproval:true,operation:"example"};
function fixture(){
 const forbidden:string[]=[];
 const trap=(name:string)=>async()=>{forbidden.push(name);throw Error(name);};
 const ports:InspectionPorts & Record<string,unknown>={
  member:async()=>({roles:["owner"],canApprove:true}),
  resolveTarget:async(t,_o,ref)=>t==="a"&&ref.kind==="capability"&&ref.contractDigest===digest?target:null,
  validateInput:async()=>true,executorRole:async()=>true,rules:async()=>[],
  enqueue:trap("enqueue"),release:trap("release"),audit:trap("audit"),
  store:{insertIfAbsent:trap("insert"),compareAndSwap:trap("cas")},
  runner:{runWithResult:trap("claim/dispatch"),readWithResult:trap("read adapter")},
 };
 return {ports,forbidden};
}
test("inspection requires review without admission, claims or dispatch",async()=>{
 const {ports,forbidden}=fixture();
 const result=await runInTenantScope({tenantId:"a",actorId:"same"},()=>inspectOperation(ports,ctx("a"),req));
 assert.equal(result.status,"review_required");
 assert.equal(result.authority,"none");
 assert.equal(result.stoppedBefore,"admission");
 assert.equal(result.dispatched,false);
 assert.deepEqual(forbidden,[]);
});
test("same actor and target IDs across tenants do not bypass reference resolution",async()=>{
 const {ports,forbidden}=fixture();
 const result=await runInTenantScope({tenantId:"b",actorId:"same"},()=>inspectOperation(ports,ctx("b"),req));
 assert.equal(result.status,"denied");
 await assert.rejects(runInTenantScope({tenantId:"b",actorId:"same"},()=>inspectOperation(ports,ctx("a"),req)),/INSPECTION_SCOPE_DENIED/);
 assert.deepEqual(forbidden,[]);
});
test("stale revision and missing role do not create an approval",async()=>{
 const {ports,forbidden}=fixture();
 const call=(input:unknown)=>runInTenantScope({tenantId:"a",actorId:"same"},()=>inspectOperation(ports,ctx("a"),input));
 assert.equal((await call({...req,target:{...req.target,contractDigest:"b".repeat(64)}})).status,"denied");
 assert.equal((await call({target:req.target,input:{}})).status,"incomplete");
 assert.deepEqual(forbidden,[]);
});
test("route denies absent composition without calling a store",async()=>{
 const app=new Hono<{Variables:{owner:string;ctx:PolicyContext}}>();
 app.use("*",async(c,next)=>{c.set("owner","same");c.set("ctx",ctx("a"));await next();});
 app.onError((e,c)=>c.json({error:e.message},503));
 const db=new Proxy({}, {get(){throw Error("unexpected store call");}}) as TenantScopedStore;
 app.route("/",chatSopCatalogRoutes(db,{pdp:{can:async()=>"allow"},fieldFilter:{filter:async(_c,_r,record)=>record}},async()=>true));
 const response=await runInTenantScope({tenantId:"a",actorId:"same"},()=>app.request("/capabilities"));
 assert.equal(response.status,503);
 assert.match(await response.text(),/Inspection unavailable/);
});
