import test from "node:test";
import assert from "node:assert/strict";
import {sameScope,refKey,scopedKey,sameRevision,unavailableRead,unavailableIntent,type Scope,type Read} from "../src/product/base/contracts.ts";
import {readMessage,outcomeMessage,countLabel,metricLabel} from "../src/product/base/language.ts";
import {createReadController} from "../src/product/base/read-controller.ts";
const scope:Scope={tenantId:"a",actorId:"u",sessionRevision:1};
const ref={source:"tasks",kind:"task",id:"1",revision:"r1"};
test("scope and references do not collide",()=>{
 assert.equal(sameScope(scope,{...scope,actorId:"v"}),false);
 assert.notEqual(scopedKey(scope,ref),scopedKey({...scope,tenantId:"b"},ref));
 assert.notEqual(refKey(ref),refKey({...ref,source:"planning"}));
 assert.equal(sameRevision(ref,{...ref,revision:undefined}),false);
 assert.equal(sameRevision(ref,{...ref}),true);
});
test("unconnected ports never claim success",async()=>{
 assert.deepEqual(await unavailableRead(),{state:"unavailable"});
 assert.deepEqual(await unavailableIntent(),{state:"unavailable"});
});
test("unknown is not zero; acceptance is not confirmation",()=>{
 assert.equal(metricLabel(null),"Sin datos suficientes");
 assert.equal(metricLabel(0),"0");
 assert.equal(countLabel(0,"partial"),"0 registros consultados");
 assert.equal(countLabel(-1,"complete"),"Sin datos suficientes");
 assert.notEqual(outcomeMessage({state:"admitted",ref}),outcomeMessage({state:"confirmed",ref,receipt:ref}));
 assert.ok(readMessage({state:"ready",value:[],coverage:"unknown",asOf:"2026-12-16"}));
});
test("late response from previous session discarded",async()=>{
 let current=scope;
 let resolve!:(v:Read<number>)=>void;
 const c=createReadController<void,number>(()=>new Promise(r=>{resolve=r}),()=>current);
 const pending=c.read(scope,undefined);
 current={...scope,tenantId:"b"};
 resolve({state:"ready",value:1,coverage:"complete",asOf:"2026-12-16"});
 assert.equal(await pending,null);
});
test("newer read wins even if old port ignores abort",async()=>{
 const pending:Array<(v:Read<number>)=>void>=[];
 const c=createReadController<void,number>(()=>new Promise(r=>pending.push(r)),()=>scope);
 const old=c.read(scope,undefined),next=c.read(scope,undefined);
 const result:Read<number>={state:"ready",value:2,coverage:"complete",asOf:"2026-12-16"};
 pending[1](result);assert.deepEqual(await next,result);
 pending[0](result);assert.equal(await old,null);
});
test("cancel and errors are distinguished",async()=>{
 const c=createReadController<void,number>(async()=>{throw Error("private diagnostic");},()=>scope);
 assert.deepEqual(await c.read(scope,undefined),{state:"failed"});
 const d=createReadController<void,number>(async()=>({state:"unavailable"}),()=>scope);
 const p=d.read(scope,undefined);d.cancel();assert.equal(await p,null);
});
