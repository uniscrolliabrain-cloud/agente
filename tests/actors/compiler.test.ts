import { test } from "node:test";
import assert from "node:assert/strict";
import { compileActor, canonical, sha256 } from "../../packages/domain/src/actors/compiler.ts";
const identity=JSON.stringify({personality:{tone:"sereno"},language:"es",values:[]});
const professional=JSON.stringify({role:"Supervisión",responsibilities:[],domainRefs:[],capabilityRefs:["calendar-read"],sopRefs:[],skillRefs:[]});
const manifest={schemaVersion:"1.0",identityId:"agntia-laia",revision:1,family:"agntia",status:"reviewed",displayName:"LAIA",aliases:[],provenance:[{path:"README.md",commit:"a".repeat(40)}],components:{identity:{path:"identity.json",sha256:sha256(identity)},professional:{path:"professional.json",sha256:sha256(professional)}}};
const request={tenantId:"tenant-a",personaId:"laia",identityId:manifest.identityId,revision:1,digest:sha256(canonical(manifest)),assignments:[]};
const read=async(path:string)=>Buffer.from(path==="identity.json"?identity:professional);
test("deterministic disabled candidate with unresolved references",async()=>{
 const a=await compileActor(manifest,request,read);
 assert.deepEqual(a,await compileActor(manifest,request,read));
 assert.equal(a.installable,false);assert.equal(a.activation.enabled,false);assert.deepEqual(a.persona.capabilities.domains,[]);assert.equal(a.persona.capabilities.crossTenant,false);
 assert.deepEqual(a.unresolved,[{kind:"capability",id:"calendar-read"}]);
});
test("reject revision, digest, draft and tampering",async()=>{
 await assert.rejects(compileActor(manifest,{...request,revision:2},read),/REVISION/);
 await assert.rejects(compileActor(manifest,{...request,digest:"0".repeat(64)},read),/DIGEST/);
 await assert.rejects(compileActor({...manifest,status:"draft"},request,read),/NOT_REVIEWED/);
 await assert.rejects(compileActor(manifest,request,async()=>Buffer.from("{}")),/INTEGRITY/);
});
test("canonical object order is stable",()=>assert.equal(canonical({b:1,a:2}),canonical({a:2,b:1})));
