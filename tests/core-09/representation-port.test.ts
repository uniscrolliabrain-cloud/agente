import {test} from "node:test";
import assert from "node:assert/strict";
import {Hono} from "hono";
import {cognitionV2Routes} from "../../apps/server/src/cognition-v2-routes.ts";
import type {CognitionV2Runtime} from "../../apps/server/src/engine/cognition/v2/runtime.ts";
test("representation admission requires a trusted composition port and uses session identity",async()=>{
 const actor={tenantId:"A",actorId:"alice",owner:"alice",purpose:"chat",policyRevision:"1"};
 const runtime={identity:async()=>actor,context:{assertAuthorized:async()=>{}}} as unknown as CognitionV2Runtime;
 const app=new Hono<{Variables:{owner:string;ctx:{tenantId:string;actorId:string}}}>();
 app.use("*",async(c,next)=>{c.set("owner","alice");c.set("ctx",{tenantId:"A",actorId:"alice"});await next();});
 app.route("/",cognitionV2Routes(runtime));
 const input={origin:{threadId:"thread",runId:"run",inputEventId:"event"},request:{target:{family:"actor",key:"pedro"},modes:["served"]}};
 const post=()=>app.request("/representation/select",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
 assert.equal((await post()).status,503);
 let called=0;
 runtime.representationReceipts={selectAndRecord:async(identity,origin,request)=>{
   called++;assert.deepEqual(identity,actor);assert.deepEqual(origin,input.origin);assert.deepEqual(request,input.request);return null;
 }};
 assert.equal((await post()).status,404);assert.equal(called,1);
});
