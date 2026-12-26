import {test} from "node:test";
import assert from "node:assert/strict";
import {validateRepresentationSelection,selectRepresentation,type RepresentationRequest} from "../src/api/representation.ts";
import {setSession} from "../src/api/client.ts";
const hash="a".repeat(64),target={family:"entity",key:"customer"} as const,surface={family:"view",key:"customer-detail"} as const;
const request:RepresentationRequest={target,preferred:surface,modes:["served"]};
const raw={authority:"none",receiptId:hash,decisionDigest:hash,surface:{identity:surface,revision:"1",mode:"served"},provenance:{tenantId:"A",actorId:"alice",publicationEventId:"publication",manifestDigest:hash,requestDigest:hash,lexiconRevision:1,ontologyRevision:1,truncated:false,selectionRule:"ordered-mode-semantic-key-v1",target,surface,surfaceRevision:"1",mode:"served",actor:null,capability:null}};
test("selection is descriptive, not a view or permission grant",()=>{
 const result=validateRepresentationSelection(raw,request,"A");
 assert.deepEqual(result,{receiptId:hash,decisionDigest:hash,identity:surface,revision:"1",mode:"served",authority:"none"});
 for(const invalid of [{...raw,authority:"write"},{...raw,receiptId:"bad"},{...raw,provenance:{...raw.provenance,tenantId:"B"}},{...raw,provenance:{...raw.provenance,surfaceRevision:"2"}},{...raw,provenance:{...raw.provenance,truncated:true}},{...raw,surface:{...raw.surface,mode:"static"}}])assert.throws(()=>validateRepresentationSelection(invalid,request,"A"));
 assert.throws(()=>validateRepresentationSelection(raw,{...request,preferred:{family:"view",key:"other"}},"A"));
});
test("selection distinguishes unavailable, absent, denied and changed session",async t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,"localStorage"),storage=new Map<string,string>();
 Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
 t.after(()=>{if(old)Object.defineProperty(globalThis,"localStorage",old);else Reflect.deleteProperty(globalThis,"localStorage");});
 setSession({token:"live",mode:"live",tenantId:"A"});
 let status=503,change=false;
 t.mock.method(globalThis,"fetch",async(path:unknown,init:RequestInit)=>{
  assert.equal(path,"/api/cognition-v2/representation/select");
  assert.equal(new Headers(init.headers).get("X-Tenant-Id"),"A");
  if(change)setSession({token:"live",mode:"live",tenantId:"B"});
  return new Response(JSON.stringify(status===200?raw:{error:"unavailable"}),{status,headers:{"Content-Type":"application/json","X-Tenant-Id":"A"}});
 });
 const call=()=>selectRepresentation({threadId:"thread",runId:"run",inputEventId:"event"},request,new AbortController().signal);
 assert.deepEqual(await call(),{status:"unavailable"});
 status=404;assert.deepEqual(await call(),{status:"no-selection"});
 status=403;await assert.rejects(call(),{status:403});
 status=200;assert.equal((await call()).status,"selected");
 change=true;await assert.rejects(call(),{status:409});
});
