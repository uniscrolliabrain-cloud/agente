import assert from "node:assert/strict";
import {test} from "node:test";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createStore,type Store} from "../apps/server/src/db.ts";
import {CapabilityRegistry} from "../apps/server/src/engine/capabilities/registry.ts";
import {bootstrapCapabilities} from "../apps/server/src/engine/capabilities/bootstrap.ts";
import {CapabilityRunner} from "../apps/server/src/engine/execution/capability-runner.ts";
import {confirmed,accepted,classifyAdapterFailure,classifyAdapterResult} from "../apps/server/src/engine/execution/outcome.ts";
import {AgentGovernance} from "../apps/server/src/engine/agents/governance.ts";
import {PolicyEngine} from "../apps/server/src/engine/policy/engine.ts";
import {PolicyDecisionPoint} from "../apps/server/src/engine/authz/pdp.ts";
import {TenantService} from "../apps/server/src/engine/tenant.ts";
import {makeIdempotencyKey} from "../apps/server/src/engine/idempotency.ts";
import {digest} from "../apps/server/src/engine/cognition/v2/storage.ts";
import {capabilityContractSchema} from "../packages/domain/src/capability.ts";
import {agentRoleSchema,type AgentRole} from "../packages/domain/src/agent.ts";
import type {ExecutionContext,PlanStep} from "../packages/domain/src/index.ts";
import {testConfig} from "./helpers/config.ts";

const ctx:ExecutionContext={tenantId:"c10-a",owner:"human",actorId:"human",role:"agent",roleId:"role",taskId:"task",requestId:"req"};
const step:PlanStep={id:"save",title:"Save",capabilityId:"save_artifact",inputs:{title:"Synthetic",summary:"Local",data:{}},dependsOn:[],status:"pending"};
type Claim={id:string;status:string;outcome?:string;fence:number;attemptId:string;dispatchPhase:string;retrySafe?:boolean;[key:string]:unknown};
const registry=new CapabilityRegistry();bootstrapCapabilities(registry);
const cap=capabilityContractSchema.parse(await registry.get("save_artifact"));
const contractDigest=digest(cap);
const options={expectedContractDigest:contractDigest,beforeDispatch:async()=>{}};
const role=agentRoleSchema.parse({id:"role",name:"Synthetic role",active:true,allowedTools:["save_artifact"],permissions:[{resource:"action",actions:["execute"]}]});
const claimId=makeIdempotencyKey("computer",{keyVersion:2,tenantId:ctx.tenantId,owner:ctx.owner,operation:{kind:"task",id:ctx.taskId},stepId:step.id,capabilityId:step.capabilityId}).key;
const bindingDigest=makeIdempotencyKey("computer",{capabilityVersion:cap.version,inputs:step.inputs,resultProtocol:"receipt-v1",contractDigest,actorId:ctx.actorId,roleId:ctx.roleId}).key;

function build(db:Store,run:()=>Promise<unknown>,reg=registry){
  const policy=new PolicyEngine();
  const resolve=(tenant:string,id:string)=>db.get<AgentRole>(tenant,"agent-roles",id);
  const pdp=new PolicyDecisionPoint([],{engine:policy,requireExplicitAgentPermission:true,getAgentRole:resolve});
  const governance=new AgentGovernance(policy,undefined,pdp,true);
  return new CapabilityRunner(reg,new Map([[step.capabilityId!,{run}]]),governance,resolve,db,"governed_v2");
}
async function seeded<T>(fn:(db:Store)=>Promise<T>){
  const db=await createStore();
  try{await db.put(ctx.tenantId,"agent-roles",role);return await fn(db);}finally{await db.close();}
}
const read=(db:Store)=>db.get<Claim>(ctx.tenantId,"idempotency-claims",claimId);
const seed=(db:Store,patch:Partial<Claim>)=>db.put(ctx.tenantId,"idempotency-claims",{
  id:claimId,tenantId:ctx.tenantId,owner:ctx.owner,operation:{kind:"task",id:ctx.taskId},stepId:step.id,
  capabilityId:step.capabilityId,keyVersion:2,bindingDigest,status:"claimed",fence:3,attemptId:"abandoned",
  dispatchPhase:"reserved",claimedAt:new Date(Date.now()-600000).toISOString(),...patch,
});

test("negative slice: tenant, human membership and inactive account deny",async()=>seeded(async db=>{
  const tenants=new TenantService(db,testConfig());
  for(const [id,active] of [["human",true],["member",true],["inactive",false]] as const)
    await db.put("system","users",{id,data:{id,active}});
  await tenants.addMembership("human",ctx.tenantId,"owner");
  await tenants.addMembership("member",ctx.tenantId,"member");
  await tenants.addMembership("inactive",ctx.tenantId,"admin");
  assert.equal(await tenants.canRequestGovernedSop(ctx.tenantId,"human","human"),true);
  assert.equal(await tenants.canRequestGovernedSop(ctx.tenantId,"member","member"),false);
  assert.equal(await tenants.canRequestGovernedSop(ctx.tenantId,"inactive","inactive"),false);
  assert.equal(await tenants.canRequestGovernedSop("c10-b","human","human"),false);
  assert.equal(await tenants.canRequestGovernedSop(ctx.tenantId,"human","member"),false);
  let calls=0;const runner=build(db,async()=>{calls++;return confirmed({id:"effect"});});
  await assert.rejects(runner.runWithResult({...ctx,tenantId:"c10-b"},step,options));
  assert.equal(calls,0);assert.equal(await db.count("c10-b","idempotency-claims"),0);
  await tenants.removeMembership("human",ctx.tenantId);
  assert.equal(await tenants.canRequestGovernedSop(ctx.tenantId,"human","human"),false);
}));
test("negative slice: changed SOP fence after dispatch marker blocks adapter",async()=>seeded(async db=>{
  let calls=0,checks=0;
  const runner=build(db,async()=>{calls++;return confirmed({id:"effect"});});
  await assert.rejects(runner.runWithResult(ctx,step,{...options,beforeDispatch:async()=>{
    if(++checks===2){assert.equal((await read(db))?.dispatchPhase,"dispatching");throw Error("SOP_DEFINITION_CHANGED");}
  }}),/SOP_DEFINITION_CHANGED/);
  const denied=await read(db);assert.equal(calls,0);assert.equal(denied?.status,"failed");assert.equal(denied?.outcome,"not_dispatched");
  await db.put(ctx.tenantId,"agent-roles",{...role,active:false});
  await assert.rejects(runner.runWithResult(ctx,step,options));
  assert.equal(calls,0);assert.deepEqual(await read(db),denied);
}));
test("negative slice: expired, invalid and changed approval cannot dispatch",async()=>seeded(async db=>{
  const reg=new CapabilityRegistry();
  const approvedCap=capabilityContractSchema.parse({...cap,requiresApproval:true});
  reg.register(approvedCap);
  const reviewedStep={...step,inputs:{kind:"local.report",data:{title:"Synthetic"}}};
  const principal={...ctx,approvalId:"approval"};
  const approval={id:"approval",tenantId:ctx.tenantId,taskId:ctx.taskId,principal:ctx.actorId,capabilityId:cap.id,
    status:"executing",hash:"fixture-reviewed-hash",revision:"1",kind:"local.report",data:{title:"Synthetic"}};
  let calls=0;const runner=build(db,async()=>{calls++;return confirmed({id:"effect"});},reg);
  for(const expiresAt of ["not-a-date",new Date(Date.now()-1000).toISOString()]){
    await db.put(ctx.owner,"actions",{...approval,expiresAt});
    await assert.rejects(runner.runWithResult(principal,reviewedStep,{expectedContractDigest:digest(approvedCap),beforeDispatch:async()=>{}}),/approval expired/);
  }
  await db.put(ctx.owner,"actions",{...approval,expiresAt:new Date(Date.now()+60000).toISOString()});
  await assert.rejects(runner.runWithResult(principal,{...reviewedStep,inputs:{...reviewedStep.inputs,data:{title:"Different"}}},
    {expectedContractDigest:digest(approvedCap),beforeDispatch:async()=>{}}),/approval content mismatch/);
  assert.equal(calls,0);assert.equal(await db.count(ctx.tenantId,"idempotency-claims"),0);
}));
test("negative slice: stale reserved claim recoverable; stale dispatching is ambiguous",async()=>seeded(async db=>{
  await seed(db,{});
  let calls=0;const runner=build(db,async()=>{calls++;return confirmed({id:"effect"});});
  await assert.rejects(runner.runWithResult(ctx,step,options),/CLAIM_RESERVATION_RECOVERED/);
  assert.equal((await read(db))?.outcome,"not_dispatched");assert.equal(calls,0);
  const receipt=await runner.runWithResult(ctx,step,options);
  assert.equal(receipt.claimId,claimId);assert.equal((await read(db))?.fence,4);assert.equal(calls,1);
  // Separate fault-injection state: dispatch marker survives crashed worker.
  await seed(db,{dispatchPhase:"dispatching"});
  await assert.rejects(runner.runWithResult(ctx,step,options),/stale claim, reconcile first/);
  assert.equal((await read(db))?.status,"outcome_unknown");
  await assert.rejects(runner.runWithResult(ctx,step,options),/outcome_unknown/);assert.equal(calls,1);
}));
test("negative slice: invalid claim identity, clock or retry evidence blocks dispatch",async()=>seeded(async db=>{
  let calls=0;const runner=build(db,async()=>{calls++;return confirmed({id:"effect"});});
  const cases:[Partial<Claim>,RegExp][]=[
    [{owner:"foreign"},/CLAIM_IDENTITY_RECONCILE/],
    [{claimedAt:"invalid"},/CLAIM_TIME_RECONCILE/],
    [{status:"failed",retrySafe:true,outcome:"unknown"},/failed claim requires reconciliation/],
    [{status:"failed",retrySafe:true,outcome:"not_dispatched",fence:Number.MAX_SAFE_INTEGER},/failed claim requires reconciliation/],
  ];
  for(const [patch,pattern] of cases){
    await seed(db,patch);await assert.rejects(runner.runWithResult(ctx,step,options),pattern);
  }
  assert.equal(calls,0);
}));
test("negative slice: accepted, unknown and contradictory adapter responses cannot imply safe retry",async()=>seeded(async db=>{
  let calls=0;
  const runner=build(db,async()=>{calls++;return accepted({providerRef:"synthetic"});});
  await assert.rejects(runner.runWithResult(ctx,step,options),/OUTCOME_ACCEPTED_RECONCILE/);
  assert.equal((await read(db))?.status,"accepted");
  await assert.rejects(runner.runWithResult(ctx,step,options),/accepted awaiting confirmation/);
  assert.equal(calls,1);
  assert.equal(classifyAdapterFailure({outcome:"failed_without_effect",outcomeUnknown:true}).retrySafe,false);
  assert.equal(classifyAdapterResult({outcome:"confirmed",code:"outcome_unknown"}),"unknown");
}));
test("negative slice: durable replay after database reopen, no second adapter invocation",{timeout:30000},async()=>{
  const directory=await mkdtemp(join(tmpdir(),"viva-c10-reopen-"));
  let db:Store|undefined;
  let calls=0;
  const adapter=async()=>{calls++;return confirmed({id:"local-effect"});};
  try{
    db=await createStore({dataDir:directory});
    await db.put(ctx.tenantId,"agent-roles",role);
    const first=await build(db,adapter).runWithResult(ctx,step,options);
    await db.close();db=undefined;
    db=await createStore({dataDir:directory});
    const second=await build(db,adapter).runWithResult(ctx,step,options);
    assert.deepEqual(first,second);assert.equal(calls,1);
    await db.put(ctx.tenantId,"agent-roles",{...role,active:false});
    await assert.rejects(build(db,adapter).runWithResult(ctx,step,options));
    assert.equal(calls,1);assert.equal((await read(db))?.status,"done");
  }finally{try{await db?.close();}finally{await rm(directory,{recursive:true,force:true});}}
});
