import assert from "node:assert/strict";
import {test} from "node:test";
import {createStore} from "../apps/server/src/db.ts";
import {capabilityContractSchema} from "../packages/domain/src/capability.ts";
import {CapabilityRegistry} from "../apps/server/src/engine/capabilities/registry.ts";
import {CapabilityRunner} from "../apps/server/src/engine/execution/capability-runner.ts";
import {confirmed} from "../apps/server/src/engine/execution/outcome.ts";
import {digest} from "../apps/server/src/engine/cognition/v2/storage.ts";
import type {ExecutionContext,PlanStep} from "../packages/domain/src/index.ts";

test("governed result replay returns the same durable receipt, never dispatches again",async()=>{
 const db=await createStore();
 try{
  const contract=capabilityContractSchema.parse({id:"save_artifact",name:"Save",kind:"tool",sideEffects:[{kind:"write",target:"artifacts",reversible:true}]});
  const registry=new CapabilityRegistry();registry.register(contract);
  let calls=0,allowed=true;
  const pdp={canExecuteTool:async()=>({allowed}),canExecuteAction:async()=>({allowed})};
  const runner=new CapabilityRunner(registry,new Map([[contract.id,{run:async()=>{calls++;return confirmed({id:"artifact-1"});}}]]),pdp,
    async()=>({id:"role",name:"Role",active:true} as never),db,"governed_v2");
  const ctx:ExecutionContext={tenantId:"receipt-tenant",owner:"owner",actorId:"actor",roleId:"role",role:"agent",requestId:"request",taskId:"task"};
  const step:PlanStep={id:"save",title:"Save",capabilityId:contract.id,inputs:{title:"Report"},dependsOn:[],status:"pending"};
  const options={expectedContractDigest:digest(contract),beforeDispatch:async()=>{}};
  const first=await runner.runWithResult(ctx,step,options);
  assert.equal(first.outcome,"confirmed");assert.deepEqual(first.value,{id:"artifact-1"});
  assert.deepEqual(await runner.runWithResult(ctx,step,options),first);
  assert.equal(calls,1);
  allowed=false;
  await assert.rejects(runner.runWithResult(ctx,step,options),/authz denied/);
  allowed=true;
  await assert.rejects(runner.runWithResult(ctx,{...step,inputs:{title:"Changed"}},options),/CLAIM_BINDING_CHANGED_RECONCILE/);
  assert.equal(calls,1);
 }finally{await db.close();}
});
test("pre-dispatch fencing failure never calls adapter",async()=>{
 const db=await createStore();
 try{
  const contract=capabilityContractSchema.parse({id:"save_artifact",name:"Save",kind:"tool",sideEffects:[{kind:"write",target:"artifacts",reversible:true}]});
  const registry=new CapabilityRegistry();registry.register(contract);
  let calls=0;
  const runner=new CapabilityRunner(registry,new Map([[contract.id,{run:async()=>{calls++;return confirmed({id:"artifact"});}}]]),
    {canExecuteTool:async()=>({allowed:true}),canExecuteAction:async()=>({allowed:true})},async()=>({id:"role",name:"Role"} as never),db,"governed_v2");
  const ctx:ExecutionContext={tenantId:"receipt-denied",owner:"owner",actorId:"actor",roleId:"role",role:"agent",requestId:"request",taskId:"task"};
  const step:PlanStep={id:"save",title:"Save",capabilityId:contract.id,inputs:{title:"Report"},dependsOn:[],status:"pending"};
  await assert.rejects(runner.runWithResult(ctx,step,{expectedContractDigest:digest(contract),beforeDispatch:async()=>{throw Error("revoked");}}),/revoked/);
  assert.equal(calls,0);
 }finally{await db.close();}
});


test("expired reserved claim is fenced before a replacement worker dispatches",async()=>{
 const db=await createStore();
 try{
  const contract=capabilityContractSchema.parse({id:"save_artifact",name:"Save",kind:"tool",sideEffects:[{kind:"write",target:"artifacts",reversible:true}]});
  const registry=new CapabilityRegistry();registry.register(contract);
  let calls=0;
  const runner=new CapabilityRunner(registry,new Map([[contract.id,{run:async()=>{calls++;return confirmed({id:"artifact"});}}]]),
    {canExecuteTool:async()=>({allowed:true}),canExecuteAction:async()=>({allowed:true})},async()=>({id:"role",name:"Role"} as never),db,"governed_v2");
  const ctx:ExecutionContext={tenantId:"receipt-reservation",owner:"owner",actorId:"actor",roleId:"role",role:"agent",requestId:"request",taskId:"task"};
  const step:PlanStep={id:"save",title:"Save",capabilityId:contract.id,inputs:{title:"Report"},dependsOn:[],status:"pending"};
  let release!:()=>void,entered!:()=>void;
  const waiting=new Promise<void>(resolve=>{release=resolve;});
  const barrier=new Promise<void>(resolve=>{entered=resolve;});
  const options={expectedContractDigest:digest(contract),beforeDispatch:async()=>{}};
  const first=runner.runWithResult(ctx,step,{...options,beforeDispatch:async()=>{entered();await waiting;}});
  const stopped=assert.rejects(first,/CLAIM_FENCE_LOST/);
  try{
    await Promise.race([barrier,first.then(()=>{throw Error("worker bypassed barrier");})]);
    const claims=await db.list<{id:string;dispatchPhase:string}>(ctx.tenantId,"idempotency-claims");
    assert.equal(claims.length,1);assert.equal(claims[0]?.dispatchPhase,"reserved");
    await db.compareAndSwap(ctx.tenantId,"idempotency-claims",claims[0]!.id,{status:"claimed",dispatchPhase:"reserved"},{claimedAt:"2000-01-01T00:00:00.000Z"});
    await assert.rejects(runner.runWithResult(ctx,step,options),/CLAIM_RESERVATION_RECOVERED/);
    assert.equal(calls,0);
    const receipt=await runner.runWithResult(ctx,step,options);
    assert.equal(receipt.outcome,"confirmed");assert.equal(calls,1);
  }finally{release();await stopped;}
  assert.equal(calls,1);
 }finally{await db.close();}
});
