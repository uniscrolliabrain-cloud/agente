import { z } from "zod";
import { goalSchema, type Goal } from "../../../../../packages/domain/src/goal.ts";
import { planSchema, type Plan, type PlanStepStatus } from "../../../../../packages/domain/src/plan.ts";
import { operationProposalSchema, operationTargetSchema } from "../../../../../packages/domain/src/operation-proposal.ts";
import { cognitiveRefSchema } from "../../../../../packages/domain/src/cognitive-reference.ts";
import { digest } from "../authority/gate.ts";
import { orderValidatedPlanSteps } from "../planner/planner.ts";

/** Shared preflight, not authority. Use the same rule for planner and C4. */
export function goalPreflight(goal:Goal, now=Date.now()):string|null {
 if(goal.status!=="active"||!goal.successCriteria.length||goal.achievedAt)return "GOAL_NOT_EXECUTABLE";
 if(new Set(goal.successCriteria.map(c=>c.id)).size!==goal.successCriteria.length||
    new Set(goal.constraints.map(c=>c.id)).size!==goal.constraints.length)return "GOAL_AMBIGUOUS_CRITERIA";
 if(!Number.isFinite(now)||(goal.deadline&&Date.parse(goal.deadline)<=now))return "GOAL_DEADLINE_EXPIRED";
 return null;
}
export function validateGoalPlan(goal:Goal, raw:unknown):Plan {
 const plan=planSchema.parse(raw);
 if(plan.tenantId!==goal.tenantId||plan.owner!==goal.owner||plan.goalId!==goal.id||plan.status!=="draft")throw Error("GOAL_PLAN_SCOPE");
 const steps=orderValidatedPlanSteps(plan.steps);
 if(steps.some(s=>s.status!=="pending"))throw Error("GOAL_PLAN_STEP_STATE");
 return {...plan,steps};
}
const id=z.string().min(1).max(200);
const bindingSchema=z.strictObject({stepId:id,tenantId:id,executorRoleId:id,target:operationTargetSchema});
const scopeSchema=z.strictObject({tenantId:id,actorId:id,owner:id,jobId:id,evidence:z.array(cognitiveRefSchema).min(1).max(30)});
/** Pure conversion. Bindings must come from authorized native catalog resolution.
 * Only dependency-free steps are eligible for initial admission; later steps
 * require terminal receipts and a fresh goal/plan revision check by Runtime. */
export function compileGoalProposals(rawGoal:unknown,rawPlan:unknown,rawScope:unknown,rawBindings:unknown){
 const goal=goalSchema.parse(rawGoal),scope=scopeSchema.parse(rawScope);
 if(goal.tenantId!==scope.tenantId||goal.owner!==scope.owner)throw Error("GOAL_PLAN_SCOPE");
 const blocked=goalPreflight(goal);
 if(blocked)throw Error(blocked);
 const plan=validateGoalPlan(goal,rawPlan),steps=plan.steps;
 const bindings=z.array(bindingSchema).max(50).parse(rawBindings);
 const byStep=new Map(bindings.map(b=>[b.stepId,b]));
 if(byStep.size!==steps.length||bindings.length!==steps.length)throw Error("GOAL_BINDING_AMBIGUOUS");
 const goalDigest=digest(goal),planDigest=digest({...plan,steps});

 const proposals=steps.map(step=>{
   const binding=byStep.get(step.id);
   if(!binding||binding.tenantId!==goal.tenantId||binding.target.kind!=="capability"||
      binding.target.capabilityId!==step.capabilityId||(goal.roleId!==undefined&&binding.executorRoleId!==goal.roleId))throw Error("GOAL_TARGET_UNRESOLVED");
   const key=digest(["goal-step",goal.tenantId,goal.owner,goal.id,goal.version,goalDigest,plan.id,plan.version,planDigest,step.id]);
   const proposalId=digest([key,scope.actorId,scope.jobId,binding.executorRoleId,binding.target,scope.evidence]);
   const proposal=operationProposalSchema.parse({schemaVersion:2,id:proposalId,tenantId:goal.tenantId,
     proposer:{kind:"slow",actorId:scope.actorId,jobId:scope.jobId},target:binding.target,
     executorRoleId:binding.executorRoleId,input:step.inputs,rationale:step.title,evidence:scope.evidence,
     idempotencyKey:key,createdAt:plan.createdAt,authority:"none"});
   return {stepId:step.id,dependsOn:step.dependsOn,proposal};
 });
 return {goalDigest,planDigest,goalRevision:goal.version,planRevision:plan.version,
   goalId:goal.id,planId:plan.id,tenantId:goal.tenantId,owner:goal.owner,
   ready:proposals.filter(p=>p.dependsOn.length===0),waiting:proposals.filter(p=>p.dependsOn.length>0),
   authority:"none" as const,installable:false as const};
}

/** D13 projection of declared state only. It never credits effects without
 * the native D03 terminal receipt reader. In particular succeeded in a plan
 * is not a verified effect. Only draft roots can be proposed, never retried. */
const declaredStepStatus = {
 pending: "blocked", ready: "blocked", running: "unknown-effect", failed: "unknown-effect",
 succeeded: "unverified-result", skipped: "not-completed", compensated: "not-completed",
} as const satisfies Record<PlanStepStatus, string>;
export function projectGoalPlanning(rawGoal:unknown,rawPlan:unknown){
 const goal=goalSchema.parse(rawGoal),plan=planSchema.parse(rawPlan);
 if(goal.tenantId!==plan.tenantId||goal.owner!==plan.owner||goal.id!==plan.goalId)throw Error("GOAL_PLAN_SCOPE");
 const steps=orderValidatedPlanSteps(plan.steps);
 const blocked=goalPreflight(goal);
 const freshDraft=plan.status==="draft"&&steps.every(s=>s.status==="pending")&&!blocked;
 const projected=steps.map(s=>{
   const status=freshDraft&&s.status==="pending"
     ? (s.dependsOn.length ? "waiting-dependencies" : "ready-for-admission")
     : declaredStepStatus[s.status];
   return {id:s.id,title:s.title,...(s.capabilityId?{capabilityId:s.capabilityId}:{}),
     dependsOn:[...s.dependsOn],status,declaredStatus:s.status};
 });
 return {goalId:goal.id,goalRevision:goal.version,goalDigest:digest(goal),
   planId:plan.id,planRevision:plan.version,planDigest:digest({...plan,steps}),
   goalStatus:goal.status,planStatus:plan.status,blockedReason:blocked,
   steps:projected,verifiedCompleted:0,totalSteps:steps.length,
   authority:"none" as const,execution:freshDraft?"not-admitted" as const:"unverified" as const};
}
