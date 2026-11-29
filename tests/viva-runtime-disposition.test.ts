import assert from "node:assert/strict";
import {test} from "node:test";
import {Executor} from "../apps/server/src/engine/execution/executor.ts";
import {RuntimeStepFailure} from "../apps/server/src/engine/execution/outcome.ts";
import type {ExecutionContext,Plan,PlanStep} from "../packages/domain/src/index.ts";
const ctx={tenantId:"tenant",owner:"owner",actorId:"actor",roleId:"role",role:"agent",requestId:"request"} as ExecutionContext;
const step=(id:string,dependsOn:string[]=[]):PlanStep=>({id,title:id,capabilityId:id,inputs:{},dependsOn,status:"pending",retry:{maxAttempts:3,strategy:"fixed",baseMs:100}});
const plan=(steps:PlanStep[])=>({steps,tenantId:"tenant",owner:"owner"} as Plan);
test("unknown effect stops without retries, dependent work or compensation",async()=>{
 const calls:string[]=[];
 const first={...step("first"),compensation:{capabilityId:"undo",inputs:{}}};
 const result=await new Executor({run:async(_ctx,s)=>{calls.push(s.id);if(s.id==="second")throw Error("timeout");}}).execute(ctx,plan([first,step("second",["first"]),step("third",["second"])]));
 assert.deepEqual(calls,["first","second"]);assert.equal(result.status,"blocked");
 assert.equal(result.steps.at(-1)?.status,"reconciliation_required");
});
test("only explicit runtime evidence allows a retry",async()=>{
 let calls=0;
 const result=await new Executor({run:async()=>{if(++calls===1)throw new RuntimeStepFailure("no effect","retry_safe");}}).execute(ctx,plan([step("first")]));
 assert.equal(result.status,"succeeded");assert.equal(calls,2);
});
test("partial dependency coverage is not reported as successful",async()=>{
 const result=await new Executor({run:async()=>{}}).execute(ctx,plan([step("first"),step("orphan",["missing"])]));
 assert.equal(result.status,"blocked");
});
