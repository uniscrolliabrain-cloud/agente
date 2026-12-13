// PLANNER_CAPS_INJECT_V1 - capabilities como contexto explicito.
// PLANNER_V1 - genera un Plan desde un Goal + contexto + capabilities.

import type { Goal, Plan } from "../../../../../packages/domain/src/index.ts";
import { planSchema, planStepSchema, type PlanStatus, type PlanStep } from "../../../../../packages/domain/src/plan.ts";

export interface PlannerInput {
  goal: Goal;
  context: Record<string, unknown>;
  capabilities: Array<{ id: string; kind: string }>;
}

export interface Planner {
  plan(input: PlannerInput): Promise<Plan>;
}

/** Validate and deterministically topologically order the existing Plan contract.
 * No dropped dependencies, invented step ids, or implicit partial acceptance. */
export function orderValidatedPlanSteps(raw:unknown):PlanStep[] {
  if(!Array.isArray(raw)||raw.length===0||raw.length>MAX_PLAN_STEPS)throw Error("PLAN_STEP_BUDGET");
  const steps=raw.map(step=>planStepSchema.parse(step));
  const pending=new Map(steps.map(step=>[step.id,step]));
  if(pending.size!==steps.length)throw Error("PLAN_DUPLICATE_STEP");
  for(const step of steps){
    if(new Set(step.dependsOn).size!==step.dependsOn.length||step.dependsOn.some(id=>!pending.has(id)||id===step.id))
      throw Error("PLAN_DEPENDENCY_INVALID");
  }
  const done=new Set<string>(),ordered:PlanStep[]=[];
  while(pending.size){
    const ready=[...pending.values()].filter(step=>step.dependsOn.every(id=>done.has(id)));
    if(!ready.length)throw Error("PLAN_DEPENDENCY_CYCLE");
    ready.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
    for(const step of ready){ordered.push(step);done.add(step.id);pending.delete(step.id);}
  }
  return ordered;
}

/** PLANNER_PARSE_V1 - parsea la respuesta del LLM a PlanStep[]. */
export function parsePlannerResponse(
  raw: string,
  planId: string,
  tenantId: string,
  owner: string,
  goalId: string,
): Plan | null {
  try {
    const trimmed = raw.trim();
    const fenced=trimmed.match(/^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i);
    const parsed:unknown=JSON.parse(fenced?.[1]??trimmed);
    if(!Array.isArray(parsed)||parsed.length===0||parsed.length>MAX_PLAN_STEPS)return null;
    const steps=orderValidatedPlanSteps(parsed.map(step=>{
      if(!step||typeof step!=="object"||Array.isArray(step))throw Error("PLAN_STEP_INVALID");
      return planStepSchema.strict().parse({...step,status:"pending"});
    }));
    const now = new Date().toISOString();
    return planSchema.parse({
      id: planId,
      tenantId,
      owner,
      goalId,
      version: 1,
      status: "draft" satisfies PlanStatus,
      steps,
      reason: "Plan generado por LLM",
      createdAt: now,
      updatedAt: now,
    });
  } catch {
    return null;
  }
}

export class StubPlanner implements Planner {
  async plan(input: PlannerInput): Promise<Plan> {
    const now = new Date().toISOString();
    return {
      id: `plan-${Date.now()}`,
      tenantId: input.goal.tenantId,
      owner: input.goal.owner,
      goalId: input.goal.id,
      version: 1,
      status: "draft" satisfies PlanStatus,
      steps: [],
      reason: "stub planner: no implementado",
      createdAt: now,
      updatedAt: now,
    };
  }
}
// PLANNER_VALIDATE_POST_V1 - elimina o marca pasos con capabilityId
// inexistente. Se llama justo despues de parsear el plan del LLM.
export function validatePlanCapabilities<T extends { steps: Array<{ id: string; capabilityId?: string }> }>(
  plan: T,
  knownCapabilityIds: Set<string>,
): T {
  if(plan.steps.some(s=>!s.capabilityId||!knownCapabilityIds.has(s.capabilityId)))throw Error("PLAN_CAPABILITY_UNAVAILABLE");
  return plan;
}
// PLANNER_TOKEN_BUDGET_V1 - tope duro de pasos por plan.
export const MAX_PLAN_STEPS = 50;
export function enforcePlanBudget<T extends { steps: unknown[] }>(plan: T): T {
  if(plan.steps.length===0||plan.steps.length>MAX_PLAN_STEPS)throw Error("PLAN_STEP_BUDGET");
  return plan;
}