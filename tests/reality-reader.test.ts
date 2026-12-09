import assert from "node:assert/strict";
import {test} from "node:test";
import {createRealityReader,type RealityPackage} from "../apps/server/src/engine/reality/reader.ts";
import {runInTenantScope} from "../apps/server/src/tenant-scope.ts";
import {syntheticHumanActor} from "../apps/server/src/tenant-principal.ts";
const manifest={schemaVersion:1,bundleId:"agntia-reality",version:"0.3.0-rc.9",authority:"host-only",mode:"read-only",classification:"designed-work-not-operational-fact",kinds:["plan","knowledge","candidate"],tenants:["agntia","agntia-iadev","agntia-sevende"],limits:{pageSize:20,responseBytes:32768,queryChars:160}};
const context=(tenantId:string)=>({tenantId,actor:syntheticHumanActor("same-human",tenantId)});
const inScope=<T>(tenantId:string,fn:()=>T)=>runInTenantScope({tenantId,actorId:"same-human"},fn);
const pkg:RealityPackage={getManifest:()=>manifest,queryReality:input=>({version:manifest.version,authority:manifest.authority,classification:manifest.classification,items:input.allowedContentIds.slice(0,input.limit).map(id=>({id,kind:id.startsWith("candidate:")?"candidate":id.startsWith("plan:")?"plan":"knowledge",title:"Editorial",sourceIds:[],secret:"never project"})),nextCursor:null})};
test("scope and independent content decision, same human in two companies",async()=>{
 const reader=createRealityReader(pkg,{authorizeRead:async()=>true,authorizeContent:async(_ctx,id)=>id.endsWith(":sell")});
 const a=await inScope("agntia",()=>reader(context("agntia"),{}));
 const b=await inScope("agntia-iadev",()=>reader(context("agntia-iadev"),{}));
 assert.deepEqual(a.items.map(x=>x.id),["candidate:agntia:sell"]);
 assert.deepEqual(b.items.map(x=>x.id),["candidate:agntia-iadev:sell"]);
 assert.equal("secret" in a.items[0]!,false);
});
test("no content authority, wrong scope or caller-supplied grants are denied",async()=>{
 const reader=createRealityReader(pkg,{authorizeRead:async()=>true});
 await assert.rejects(inScope("agntia",()=>reader(context("agntia"),{})));
 await assert.rejects(inScope("agntia",()=>reader(context("agntia-iadev"),{})));
 await assert.rejects(inScope("agntia",()=>reader(context("agntia"),{allowedContentIds:["candidate:agntia:sell"]})));
});
test("revoked content cannot escape after query",async()=>{
 let active=true;
 const reader=createRealityReader({...pkg,queryReality(input){const result=pkg.queryReality(input);active=false;return result;}},{authorizeRead:async()=>true,authorizeContent:async()=>active});
 await assert.rejects(inScope("agntia",()=>reader(context("agntia"),{})));
});
test("invalid package version and foreign returned id rejected",async()=>{
 assert.throws(()=>createRealityReader({...pkg,getManifest:()=>({...manifest,version:"0.2.0"})},{authorizeRead:async()=>true}));
 const reader=createRealityReader({...pkg,queryReality:()=>({version:manifest.version,authority:manifest.authority,classification:manifest.classification,items:[{id:"candidate:agntia-iadev:sell",kind:"candidate",title:"Foreign",sourceIds:[]}],nextCursor:null})},{authorizeRead:async()=>true,authorizeContent:async()=>true});
 await assert.rejects(inScope("agntia",()=>reader(context("agntia"),{})));
});
