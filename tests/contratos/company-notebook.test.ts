import test from "node:test";
import assert from "node:assert/strict";
import {createHistory,commitPage,undoPage,redoPage,reorderBlocks,insertDictation,withAnswerSpaces} from "../../apps/web/src/workspaces/company-v2/notebook-model.ts";
import {companyCategories} from "../../apps/web/src/workspaces/company-v2/company-exercises.ts";
import {exerciseGuides} from "../../apps/web/src/workspaces/company-v2/company-exercise-guides.ts";
import {createStore} from "../../apps/server/src/db.ts";
import {withTenantRls} from "../../apps/server/src/db-rls.ts";
const page={blocks:[{id:"a",kind:"text" as const,text:"Hola mundo"},{id:"b",kind:"heading" as const,text:"Título"}]};
test("64 stable exercise guides",()=>{const ids=companyCategories.flatMap(c=>c.exercises.map(e=>e.id));assert.equal(companyCategories.length,8);assert.ok(companyCategories.every(c=>c.exercises.length===8));assert.equal(new Set(ids).size,64);assert.equal(Object.keys(exerciseGuides).length,64);assert.ok(ids.every(id=>exerciseGuides[id]?.questions.length===3));});
test("editor order and history preserve content",()=>{const changed={blocks:reorderBlocks(page.blocks,["b","a","b","unknown"])};assert.deepEqual(changed.blocks.map(b=>b.id),["b","a"]);const h=commitPage(createHistory(page),changed);assert.deepEqual(undoPage(h).present,page);assert.deepEqual(redoPage(undoPage(h)).present,changed);});
test("dictation rejects stale or cross-page destinations",()=>{const target={pageId:"identidad-02",blockId:"a",start:5,end:10,original:"Hola mundo"};assert.equal(insertDictation("identidad-02",page,target,"equipo")?.blocks[0].text,"Hola equipo");assert.equal(insertDictation("identidad-03",page,target,"equipo"),null);assert.equal(insertDictation("identidad-02",{blocks:[{...page.blocks[0],text:"Otro"}]},target,"equipo"),null);});
test("notebook record store rejects concurrent stale versions and separates physical tenant keys",async()=>{const db=await createStore();try{const kind="company-notebook-pages",id="identidad-02";for(const tenantId of ["alpha","beta"]){await withTenantRls(db,tenantId,async()=>{const key=tenantId+":"+tenantId;assert.ok(await db.insertIfAbsent(key,kind,{id,tenantId,version:1,blocks:page.blocks}));assert.equal(await db.insertIfAbsent(key,kind,{id,tenantId,version:1,blocks:[]}),null);});}await withTenantRls(db,"alpha",async()=>{const key="alpha:alpha";assert.ok(await db.compareAndSwap(key,kind,id,{tenantId:"alpha",version:1},{version:2,blocks:[]}));assert.equal(await db.compareAndSwap(key,kind,id,{tenantId:"alpha",version:1},{version:2}),null);});await withTenantRls(db,"beta",async()=>{const record=await db.get<{version:number;blocks:unknown[]}>("beta:beta",kind,id);assert.equal(record?.version,1);assert.deepEqual(record?.blocks,page.blocks);});}finally{await db.close();}});

import {createApp} from "../../apps/server/src/app.ts";
import {TenantService} from "../../apps/server/src/engine/tenant.ts";
import {UserService} from "../../apps/server/src/users.ts";
import {testConfig} from "../helpers/config.ts";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";

test("HTTP notebook: actual authenticated owner, two tenants, stale revision, member denied",async()=>{
 const directory=await mkdtemp(join(tmpdir(),"notebook-http-"));
 const db=await createStore({dataDir:join(directory,"db")});
 let server:Awaited<ReturnType<typeof createApp>>|undefined;
 try{
  server=await createApp(db,testConfig({dataDir:directory}));
  const app=server.app,users=new UserService(db),tenants=new TenantService(db,server.agent.config as never);
  const credentials={email:"owner@notebook.local",password:"notebook-test-password",name:"Owner"};
  const memberCredentials={email:"member@notebook.local",password:"notebook-test-password",name:"Member"};
  const owner=await users.create({...credentials,role:"user"}),member=await users.create({...memberCredentials,role:"user"});
  for(const tenantId of ["notebook-a","notebook-b"])await db.put("system","tenant-membership",{id:tenantId,tenantId,displayName:tenantId,createdAt:new Date().toISOString()});
  await tenants.setMembership(owner.id,"notebook-a");
  await tenants.addMembership(owner.id,"notebook-a","owner");
  await tenants.addMembership(owner.id,"notebook-b","owner");
  await tenants.setMembership(member.id,"notebook-a");
  await tenants.addMembership(member.id,"notebook-a","member");
  const login=async(input:typeof credentials)=>{
   const response=await app.request("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:input.email,password:input.password})});
   assert.equal(response.status,200);return ((await response.json()) as {token:string}).token;
  };
  const tokenA=await login(credentials),memberToken=await login(memberCredentials);
  const sw=await app.request("/api/auth/switch-tenant",{method:"POST",headers:{Authorization:"Bearer "+tokenA,"Content-Type":"application/json"},body:JSON.stringify({tenantId:"notebook-b"})});
  assert.equal(sw.status,200);const tokenB=((await sw.json()) as {token:string}).token;
  const route="/api/company/notebook/identidad-02";
  const request=(token:string,body?:unknown,tenant?:string)=>app.request(route,{method:body===undefined?"GET":"PUT",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",...(tenant?{"X-Tenant-Id":tenant}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
  assert.equal((await app.request(route)).status,401);
  assert.equal((await request(memberToken)).status,403);
  assert.equal((await request(memberToken,{expectedVersion:0,blocks:page.blocks})).status,403);
  const a=await request(tokenA,{expectedVersion:0,blocks:page.blocks});assert.equal(a.status,200,await a.clone().text());
  assert.equal((await request(tokenA,{expectedVersion:0,blocks:page.blocks})).status,409);
  const b=await request(tokenB);assert.equal(b.status,200,await b.clone().text());assert.equal(b.headers.get("x-tenant-id"),"notebook-b");
  assert.deepEqual(await b.json(),{tenantId:"notebook-b",id:"identidad-02",version:0,blocks:null});
  const read=await request(tokenA);assert.equal(read.status,200);assert.equal(read.headers.get("cache-control"),"no-store");assert.equal(read.headers.get("x-tenant-id"),"notebook-a");assert.deepEqual((await read.json() as {blocks:unknown}).blocks,page.blocks);
  assert.equal((await request(tokenA,undefined,"notebook-b")).status,403);
  const race=await Promise.all([request(tokenA,{expectedVersion:1,blocks:page.blocks}),request(tokenA,{expectedVersion:1,blocks:page.blocks})]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
  const initRoute="/api/company/notebook/initialize-agntia";
  const initialize=(token:string)=>app.request(initRoute,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:"{}"});
  assert.equal((await initialize(tokenB)).status,403);
  await db.put("system","tenant-membership",{id:"agntia",tenantId:"agntia",displayName:"Agntia Pro",createdAt:new Date().toISOString()});
  await tenants.addMembership(owner.id,"agntia","owner");
  await tenants.addMembership(member.id,"agntia","member");
  const switchAgntia=async(token:string)=>{
   const response=await app.request("/api/auth/switch-tenant",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({tenantId:"agntia"})});
   assert.equal(response.status,200);return ((await response.json()) as {token:string}).token;
  };
  const agntiaToken=await switchAgntia(tokenA);
  const agntiaMember=await switchAgntia(memberToken);
  assert.equal((await initialize(agntiaMember)).status,403);
  assert.equal((await request(agntiaToken,{expectedVersion:0,blocks:page.blocks})).status,200);
  const initial=await initialize(agntiaToken);assert.equal(initial.status,200,await initial.clone().text());
  assert.deepEqual(await initial.json(),{tenantId:"agntia",created:63,existing:1});
  assert.deepEqual((await (await request(agntiaToken)).json() as {blocks:unknown}).blocks,page.blocks);
  const repeat=await initialize(agntiaToken);assert.equal(repeat.status,200);
  assert.deepEqual(await repeat.json(),{tenantId:"agntia",created:0,existing:64});
  const invalid=await request(tokenA,{expectedVersion:2,blocks:[page.blocks[0],page.blocks[0]]});assert.ok(invalid.status>=400&&invalid.status<500);
 }finally{await server?.agent.stop();await db.close();await rm(directory,{recursive:true,force:true});}
});

import {collectSpeech} from "../../apps/web/src/ux/speech-recognition.ts";
test("voice: final and interim snapshots do not duplicate words",()=>{
 const event={resultIndex:1,results:[{isFinal:true,0:{transcript:" Hola "}},{isFinal:false,0:{transcript:"equipo"}}]};
 assert.equal(collectSpeech(event,true),"Hola");
 assert.equal(collectSpeech(event),"Hola equipo");
 assert.equal(collectSpeech({resultIndex:1,results:[event.results[0],{isFinal:true,0:{transcript:"equipo"}}]},true),"Hola equipo");
});
test("voice: invalid ranges, deleted blocks and whitespace are rejected",()=>{
 const t={pageId:"identidad-02",blockId:"a",start:4,end:4,original:"Hola mundo"};
 for(const patch of [{start:-1},{end:99},{start:1.5},{end:3},{blockId:"missing"}])assert.equal(insertDictation(t.pageId,page,{...t,...patch},"texto"),null);
 assert.equal(insertDictation(t.pageId,page,t,"  "),null);
 assert.equal(insertDictation(t.pageId,{blocks:[page.blocks[1]]},t,"texto"),null);
 const reordered={blocks:[page.blocks[1],page.blocks[0]]};
 const result=insertDictation(t.pageId,reordered,t," equipo");
 assert.equal(result?.blocks[0].text,"Título");
 assert.equal(result?.blocks[1].text,"Hola equipo mundo");
});
test("editor: undo history bounded and new edit discards redo",()=>{
 let h=createHistory(page);
 for(let i=0;i<100;i++)h=commitPage(h,{blocks:[{...page.blocks[0],text:String(i)}]});
 assert.equal(h.past.length,80);
 const undone=undoPage(h);assert.equal(undone.future.length,1);
 const changed=commitPage(undone,{blocks:[{...page.blocks[0],text:"nuevo"}]});
 assert.equal(changed.future.length,0);
 assert.equal(redoPage(changed),changed);
});

import {agntiaInitialBlocks} from "../../apps/server/src/agntia-notebook-seed.ts";
test("Agntia seed covers all 64 pages and never resolves for another tenant",()=>{
 for(const category of companyCategories)for(const exercise of category.exercises){
  const blocks=agntiaInitialBlocks("agntia",exercise.id);
  assert.ok(blocks);assert.equal(blocks.length,7);
  assert.equal(new Set(blocks.map(b=>b.id)).size,7);
  assert.deepEqual(blocks.filter(b=>b.id.startsWith("guide-question-")).map(b=>b.text),exerciseGuides[exercise.id].questions);
  assert.equal(blocks.filter(b=>b.id.startsWith("guide-answer-")&&b.text.trim()).length,3);
  assert.equal(agntiaInitialBlocks("other",exercise.id),null);
 }
 assert.equal(agntiaInitialBlocks("agntia","invalid"),null);
});
test("legacy notebook answer spaces preserve existing editorial content",()=>{
 const old={blocks:[{id:"guide-question-0",kind:"text" as const,text:"Original"},{id:"initial-text",kind:"text" as const,text:"Mi respuesta"}]};
 const next=withAnswerSpaces(old);
 assert.deepEqual(next.blocks,[old.blocks[0],{id:"guide-answer-0",kind:"text",text:""},old.blocks[1]]);
 assert.deepEqual(withAnswerSpaces(next),next);
});
