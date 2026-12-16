import test from "node:test";
import assert from "node:assert/strict";
import {availableChoices,prepareDecision,effectLabel,decisionResultLabel,type Decision} from "../src/product/decisions/model.ts";
import {createDecisionController} from "../src/product/decisions/controller.ts";
import type {Scope,Outcome} from "../src/product/base/contracts.ts";
const ref={source:"review",kind:"decision",id:"a",revision:"r1"};
const d:Decision={ref,title:"Revisar propuesta",expiresAt:"2026-12-17T00:00:00Z",exactContentAvailable:true,description:"Propuesta concreta",allowed:["approve","reject"]};
const now=Date.parse("2026-12-16T00:00:00Z");
const scope:Scope={tenantId:"t",actorId:"u",sessionRevision:1};
test("approval requires exact content and source permission",()=>{
 assert.deepEqual(availableChoices(d,now),["approve","reject"]);
 assert.deepEqual(availableChoices({...d,exactContentAvailable:false},now),["reject"]);
 assert.deepEqual(availableChoices({...d,description:" "},now),["reject"]);
 assert.deepEqual(availableChoices({...d,allowed:[]},now),[]);
});
test("expired or unversioned decisions cannot be sent",()=>{
 assert.equal(prepareDecision(d,"approve","i",Date.parse(d.expiresAt)),null);
 assert.equal(prepareDecision({...d,ref:{...ref,revision:undefined}},"reject","i",now),null);
 assert.equal(prepareDecision(d,"approve","",now),null);
 assert.equal(prepareDecision(d,"approve","i",now)?.expectedRevision,"r1");
});
test("receipt states do not imply unverified effects",()=>{
 const r={ref,title:"Trabajo",state:"confirmed" as const};
 assert.equal(effectLabel(r),"Pendiente de comprobar");
 assert.equal(effectLabel({...r,evidence:{...ref,kind:"receipt"}}),"Resultado confirmado");
 assert.notEqual(effectLabel({...r,state:"accepted_unconfirmed"}),effectLabel({...r,evidence:{...ref,kind:"receipt"}}));
 assert.match(decisionResultLabel({state:"confirmed",ref,receipt:ref}),/No implica/);
});
test("uncertain decisions cannot be repeated",async()=>{
 let calls=0;
 const c=createDecisionController(async()=>{calls++;return {state:"uncertain"};},()=>scope,()=>now);
 assert.deepEqual(await c.decide(scope,d,"reject","i"),{state:"uncertain"});
 assert.deepEqual(await c.decide(scope,d,"approve","j"),{state:"busy"});
 assert.equal(calls,1);
});
test("scope change discards late results",async()=>{
 let current=scope;let finish!:(o:Outcome)=>void;
 const c=createDecisionController(()=>new Promise(r=>{finish=r}),()=>current,()=>now);
 const p=c.decide(scope,d,"reject","i");
 assert.deepEqual(await c.decide(scope,d,"reject","j"),{state:"busy"});
 current={...scope,actorId:"other"};finish({state:"confirmed",ref,receipt:ref});
 assert.deepEqual(await p,{state:"stale"});
});
test("confirmation of another reference remains uncertain",async()=>{
 const c=createDecisionController(async()=>({state:"confirmed",ref:{...ref,id:"other"},receipt:ref}),()=>scope,()=>now);
 assert.deepEqual(await c.decide(scope,d,"reject","i"),{state:"uncertain"});
});
