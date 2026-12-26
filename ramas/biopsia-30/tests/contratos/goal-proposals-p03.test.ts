import test from "node:test";
import assert from "node:assert/strict";
import { goalSchema } from "../../packages/domain/src/goal.ts";
import { planSchema } from "../../packages/domain/src/plan.ts";
import { compileGoalProposals, goalPreflight, validateGoalPlan } from "../../apps/server/src/engine/orchestrator/goal-proposals.ts";

const at="2026-01-01T00:00:00.000Z";
const goal=goalSchema.parse({id:"g",tenantId:"company-a",owner:"u",roleId:"sales",title:"Review",status:"active",successCriteria:[{id:"count",kind:"count",key:"count",operator:">=",value:1}],createdAt:at,updatedAt:at});
const plan=planSchema.parse({id:"p",tenantId:goal.tenantId,owner:goal.owner,goalId:goal.id,createdAt:at,updatedAt:at,steps:[{id:"b",title:"Second",capabilityId:"read",dependsOn:["a"]},{id:"a",title:"First",capabilityId:"read"}]});
const scope={tenantId:goal.tenantId,owner:goal.owner,actorId:"u",jobId:"job",evidence:[{tenantId:goal.tenantId,kind:"event",id:"e",revision:1}]};
const bindings=plan.steps.map(s=>({stepId:s.id,tenantId:goal.tenantId,executorRoleId:"sales",target:{kind:"capability",capabilityId:"read",contractDigest:"a".repeat(64)}}));
test("only DAG roots ready; replay preserves exact C4 proposal identity",()=>{
 const a=compileGoalProposals(goal,plan,scope,bindings);
 const b=compileGoalProposals(goal,{...plan,steps:[...plan.steps].reverse()},scope,[...bindings].reverse());
 assert.deepEqual(a,b);
 assert.deepEqual(a.ready.map(s=>s.stepId),["a"]);
 assert.deepEqual(a.waiting.map(s=>s.stepId),["b"]);
 assert.equal(a.ready[0].proposal.authority,"none");
 assert.equal(a.installable,false);
 assert.notEqual(a.ready[0].proposal.id,compileGoalProposals(goal,plan,{...scope,jobId:"another"},bindings).ready[0].proposal.id);
 assert.notEqual(a.ready[0].proposal.id,compileGoalProposals(goal,plan,scope,bindings.map(b=>({...b,target:{...b.target,contractDigest:"b".repeat(64)}}))).ready[0].proposal.id);
});
test("reject foreign tenant, role drift, duplicate binding and stale state",()=>{
 assert.throws(()=>compileGoalProposals(goal,plan,{...scope,tenantId:"company-b"},bindings),/GOAL_PLAN_SCOPE/);
 assert.throws(()=>compileGoalProposals(goal,plan,scope,bindings.map(b=>({...b,executorRoleId:"other"}))),/GOAL_TARGET_UNRESOLVED/);
 assert.throws(()=>compileGoalProposals(goal,plan,scope,[bindings[0],bindings[0]]),/GOAL_BINDING_AMBIGUOUS/);
 assert.throws(()=>compileGoalProposals({...goal,status:"waiting"},plan,scope,bindings),/GOAL_NOT_EXECUTABLE/);
 assert.throws(()=>validateGoalPlan(goal,{...plan,status:"paused"}),/GOAL_PLAN_SCOPE/);
 assert.throws(()=>validateGoalPlan(goal,{...plan,steps:plan.steps.map(s=>({...s,dependsOn:[s.id==="a"?"b":"a"]}))}),/PLAN_DEPENDENCY_CYCLE/);
});
test("preflight rejects expired deadline, achieved marker and duplicate constraint ids",()=>{
 assert.equal(goalPreflight({...goal,deadline:at},Date.parse(at)),"GOAL_DEADLINE_EXPIRED");
 assert.equal(goalPreflight({...goal,achievedAt:at}),"GOAL_NOT_EXECUTABLE");
 const constraint={id:"c",kind:"budget" as const,value:10};
 assert.equal(goalPreflight({...goal,constraints:[constraint,constraint]}),"GOAL_AMBIGUOUS_CRITERIA");
});
