import { validatePlanCapabilities } from "../planner/planner.ts";
import { goalSchema } from "../../../../../packages/domain/src/goal.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { digest } from "../authority/gate.ts";
import { compileGoalProposals, projectGoalPlanning, goalPreflight, validateGoalPlan } from "./goal-proposals.ts";
// ORCHESTRATOR_REAL_DEPS_V2 - planner y replanner reales con fallback.
// ORCHESTRATOR_GUARDRAILS_V1 - cada paso pasa por GuardrailService.
// BUSINESS_OS_ORCHESTRATOR_V1 - ciclo completo Goal -> Verify -> Replan.

import type {
  ExecutionContext,
  Goal,
} from "../../../../../packages/domain/src/index.ts";

export interface GoalResult {
  status: "achieved" | "partial" | "blocked" | "failed";
  summary: string;
  /** D13 read projection, not an admission or effect receipt. */
  planning?: ReturnType<typeof projectGoalPlanning>;
  prepared?: { ready: string[]; waiting: string[]; authority: "none" };
}

export interface OrchestratorDeps {
  /** Optional server-owned resolver; never a client payload or an admission port. */
  goalBindings?: { resolve(ctx:ExecutionContext, goal:Goal, plan:import("../../../../../packages/domain/src/plan.ts").Plan):Promise<{scope:unknown;bindings:unknown}> };
  guardrails?: { checkTaskCreation: (tenantId: string, current: number) => Promise<void> };
  // ORCHESTRATOR_LEARNING_WIRE_V1 - observador opcional.
  observer?: {
    observe(input: {
      tenantId: string;
      goal: Goal;
      plan: import("../../../../../packages/domain/src/plan.ts").Plan;
      outcome: import("../../../../../packages/domain/src/outcome.ts").Outcome;
    }): Promise<void>;
  };
  context: {
    assemble(
      owner: string,
      input: { roleId: string; entityId?: string; query: string; actorId?: string; sessionId?: string },
    ): Promise<Record<string, unknown>>;
  };
  capabilities: { list(filter?: { kind?: string; tag?: string; risk?: string }): Promise<Array<{ id: string; kind: string }>> };
  planner: { plan(input: { goal: Goal; context: Record<string, unknown>; capabilities: Array<{ id: string; kind: string }> }): Promise<import("../../../../../packages/domain/src/plan.ts").Plan> };
  executor: {
    execute(
      ctx: ExecutionContext,
      plan: import("../../../../../packages/domain/src/plan.ts").Plan,
    ): Promise<{ status: "succeeded" | "failed" | "blocked"; steps: Array<{ id: string; status: string; error?: string }> }>;
  };
  verifier: {
    verify(goal: Goal, outcome: import("../../../../../packages/domain/src/outcome.ts").Outcome): Promise<import("../../../../../packages/domain/src/verification.ts").VerificationResult>;
  };
  replanner: {
    replan(input: {
      goal: Goal;
      previousPlan: import("../../../../../packages/domain/src/plan.ts").Plan;
      failedStepId: string;
      error: string;
    }): Promise<import("../../../../../packages/domain/src/plan.ts").Plan | null>;
  };
}

export class BusinessOSOrchestrator {
  constructor(private readonly deps?: OrchestratorDeps) {}

  async runGoal(
    ctx: ExecutionContext,
    goal: Goal,
  ): Promise<GoalResult> {
    // ORCHESTRATOR_REAL_V1 - ciclo completo si hay deps cableadas.
    if (!this.deps) {
      return {
        status: "blocked",
        summary: `Orquestador sin deps (goal ${goal.id})`,
      };
    }

    const parsedGoal=goalSchema.safeParse(goal);
    const scope=currentTenantScope();
    if(!parsedGoal.success || !scope || scope.tenantId!==ctx.tenantId || scope.actorId!==ctx.actorId ||
       goal.tenantId!==ctx.tenantId || goal.owner!==ctx.owner || !ctx.actorId)
      return {status:"blocked",summary:"GOAL_SCOPE_OR_STATE_INVALID"};
    goal=parsedGoal.data;
    if(!ctx.roleId || (goal.roleId!==undefined && goal.roleId!==ctx.roleId))
      return {status:"blocked",summary:"GOAL_EXECUTOR_ROLE_REQUIRED"};
    const blocked=goalPreflight(goal);
    if(blocked)return {status:"blocked",summary:blocked};
    // ORCHESTRATOR_ACTOR_PROPAGATE_V1 - propaga actorId y sessionId si estan.
    // ORCHESTRATOR_CONTEXT_BLOCKED_V1 - un rol inexistente o un contexto que
    // no se puede montar devolvia una excepcion y la tarea moria sin outcome.
    // El ciclo debe declarar `blocked` con el motivo, no romperse.
    let context: Record<string, unknown>;
    try {
      context = await this.deps.context.assemble(ctx.owner, {
        roleId: ctx.roleId,
        ...(goal.entityId ? {entityId:goal.entityId} : {}),
        query: goal.description || goal.title,
        ...(ctx.actorId ? { actorId: ctx.actorId } : {}),
        ...(ctx.sessionId ? { sessionId: ctx.sessionId } : {}),
      });
    } catch (error) {
      const detail = error instanceof Error ? error.message : "contexto no disponible";
      return { status: "blocked", summary: `Contexto no disponible: ${detail}` };
    }

    const goalDigest=digest(goal);
    let plan:import("../../../../../packages/domain/src/plan.ts").Plan;
    try {
      const capabilities = await this.deps.capabilities.list();
      plan=validatePlanCapabilities(validateGoalPlan(goal,await this.deps.planner.plan({goal,context,capabilities})),new Set(capabilities.map(c=>c.id)));
      if(digest(goal)!==goalDigest)return {status:"blocked",summary:"GOAL_CHANGED_DURING_PLANNING"};
      const afterPlanning=goalPreflight(goal);
      if(afterPlanning)return {status:"blocked",summary:afterPlanning};
    } catch {
      return {status:"blocked",summary:"GOAL_PLAN_INVALID"};
    }
    // C4 v2 admission is not mounted here. The legacy executor has no
    // durable task/review/terminal-receipt binding for goal revisions.
    // Never dispatch it as a substitute for the authority gate.
    const planning=projectGoalPlanning(goal,plan);
    if(!this.deps.goalBindings)return {status:"blocked",summary:"GOAL_NATIVE_ADMISSION_REQUIRED",planning};
    try {
      const planDigest=digest(plan);
      const resolved=await this.deps.goalBindings.resolve(ctx,goal,plan);
      if(digest(goal)!==goalDigest||digest(plan)!==planDigest||goalPreflight(goal))
        return {status:"blocked",summary:"GOAL_CHANGED_DURING_BINDING"};
      const compiled=compileGoalProposals(goal,plan,resolved.scope,resolved.bindings);
      const all=[...compiled.ready,...compiled.waiting];
      if(all.some(s=>s.proposal.proposer.kind!=="slow"||s.proposal.proposer.actorId!==ctx.actorId||
         s.proposal.executorRoleId!==ctx.roleId))
        return {status:"blocked",summary:"GOAL_BINDING_PRINCIPAL_MISMATCH"};
      return {status:"blocked",summary:"GOAL_NATIVE_ADMISSION_REQUIRED",planning,
        prepared:{ready:compiled.ready.map(s=>s.proposal.id),waiting:compiled.waiting.map(s=>s.proposal.id),authority:"none"}};
    } catch {return {status:"blocked",summary:"GOAL_BINDINGS_UNAVAILABLE",planning};}
  }
}
