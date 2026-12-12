import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { ExecutionContext } from "../../../../../packages/domain/src/index.ts";
import type { Goal } from "../../../../../packages/domain/src/goal.ts";
import type { Plan } from "../../../../../packages/domain/src/plan.ts";
import { cognitiveRefSchema } from "../../../../../packages/domain/src/cognitive-reference.ts";
import { z } from "zod";
import { digest } from "../cognition/v2/storage.ts";
import type { GatePorts } from "../authority/gate.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { goalPreflight, validateGoalPlan } from "./goal-proposals.ts";

const jobSchema=z.strictObject({jobId:z.string().min(1).max(200),tenantId:z.string(),actorId:z.string(),owner:z.string(),
 goalDigest:z.string(),planDigest:z.string(),evidence:z.array(cognitiveRefSchema).min(1).max(30)});
export interface GoalBindingDeps {
 resolveBundle(tenantId:string,strict:true):Promise<{version:number;capabilities:readonly unknown[]}>;
 gate:Pick<GatePorts,"member"|"resolveTarget"|"executorRole"|"validateInput">;
 /** Server-owned authorized Slow job reader; never derive evidence from a prompt. */
 readJob(ctx:ExecutionContext,goal:Goal,plan:Plan):Promise<unknown>;
}
/** Preparation only. C5 must independently authorize; this grants nothing. */
export function createGoalBindingResolver(deps:GoalBindingDeps){
 return {async resolve(ctx:ExecutionContext,goal:Goal,rawPlan:Plan){
  const scope=currentTenantScope(),role=ctx.roleId,actor=ctx.actorId;
  if(!scope||!role||!actor||scope.tenantId!==ctx.tenantId||scope.actorId!==actor||
     goal.tenantId!==ctx.tenantId||goal.owner!==ctx.owner||goalPreflight(goal)||
     (goal.roleId!==undefined&&goal.roleId!==role))throw Error("GOAL_BINDING_SCOPE");
  const plan=validateGoalPlan(goal,rawPlan);
  const gd=digest(goal),pd=digest(plan);
  const job=jobSchema.parse(await deps.readJob(ctx,goal,plan));
  if(job.tenantId!==ctx.tenantId||job.actorId!==actor||job.owner!==ctx.owner||
     job.goalDigest!==gd||job.planDigest!==pd||job.evidence.some(e=>e.tenantId!==ctx.tenantId))
    throw Error("GOAL_JOB_BINDING");
  if(!await deps.gate.member(ctx.tenantId,actor))throw Error("GOAL_MEMBER_REVOKED");
  const bundle=await deps.resolveBundle(ctx.tenantId,true);
  const contracts=bundle.capabilities.map(c=>capabilityContractSchema.parse(c));
  const map=new Map(contracts.map(c=>[c.id,c]));
  if(map.size!==contracts.length)throw Error("GOAL_CATALOG_DUPLICATE");
  const bindings=[];
  for(const step of plan.steps){
   const c=step.capabilityId&&map.get(step.capabilityId);
   if(!c)throw Error("GOAL_TARGET_UNRESOLVED");
   const target={kind:"capability" as const,capabilityId:c.id,contractDigest:digest(c)};
   const resolved=await deps.gate.resolveTarget(ctx.tenantId,ctx.owner,target);
   if(!resolved||resolved.kind!=="capability"||resolved.id!==c.id||resolved.digest!==target.contractDigest||
      !await deps.gate.executorRole(ctx.tenantId,role,resolved)||
      !await deps.gate.validateInput(ctx.tenantId,resolved,step.inputs))throw Error("GOAL_TARGET_DENIED");
   bindings.push({stepId:step.id,tenantId:ctx.tenantId,executorRoleId:role,target});
  }
  const fresh=await deps.resolveBundle(ctx.tenantId,true);
  if(fresh.version!==bundle.version||digest(fresh.capabilities.map(c=>capabilityContractSchema.parse(c)))!==digest(contracts))
    throw Error("GOAL_CATALOG_DRIFT");
  if(!await deps.gate.member(ctx.tenantId,actor)||digest(goal)!==gd||digest(plan)!==pd||goalPreflight(goal))
    throw Error("GOAL_BINDING_STALE");
  const latest=jobSchema.parse(await deps.readJob(ctx,goal,plan));
  if(digest(latest)!==digest(job))throw Error("GOAL_JOB_DRIFT");
  return {scope:{tenantId:ctx.tenantId,actorId:actor,owner:ctx.owner,jobId:job.jobId,evidence:job.evidence},bindings};
 }};
}
