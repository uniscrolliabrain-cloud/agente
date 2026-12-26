// OPERATION_EXECUTOR_V1 - el runtime de una decision aceptada por la puerta.
// Corre como tarea durable del TaskWorker de siempre (kind "operation") y
// ejecuta cada paso con el CapabilityRunner gobernado: claim, PDP en el efecto,
// binding de aprobacion, revalidacion del contrato y recibo. No hay otra cola.
import { z } from "zod";
import { procedureSchema, type Procedure } from "../../../../../packages/domain/src/kernel-contracts.ts";
import { operationProposalSchema, type OperationProposal } from "../../../../../packages/domain/src/operation-proposal.ts";
import type { AgentTask } from "../../../../../packages/domain/src/agent.ts";
import type { CapabilityRunner } from "../execution/capability-runner.ts";
import type { TaskContext } from "../worker.ts";
import { runProcedure, summarizeProcedureResults } from "./procedure.ts";
import { digest as authorityDigest, KERNEL_OWNER } from "./gate.ts";

export const operationStateSchema = z.strictObject({
  decisionId: z.string().min(1),
  procedure: procedureSchema,
  /** Digest de contrato fijado por la puerta para cada capacidad del procedimiento. */
  digests: z.record(z.string(), z.string().regex(/^[a-f0-9]{64}$/)),
  input: z.record(z.string(), z.unknown()),
  /** Operacion ligada a la revision (`kind` del registro de aprobacion). */
  operation: z.string().min(1),
  requiresApproval: z.boolean(),
  /** Capacidades sin efectos: se leen sin claim (no hay efecto que proteger). */
  reads: z.array(z.string()).default([]),
  step: z.number().int().nonnegative().default(0),
  results: z.record(z.string(), z.unknown()).default({}),
});
export type OperationState = z.infer<typeof operationStateSchema>;

export interface OperationDeps {
  runner: Pick<CapabilityRunner, "runWithResult" | "readWithResult">;
  slowProposalCurrent?(proposal: OperationProposal): Promise<boolean>;
  store: {
    get<T>(owner: string, kind: string, id: string): Promise<T | null>;
    compareAndSwap<T>(owner: string, kind: string, id: string, expected: Record<string, unknown>, patch: Record<string, unknown>): Promise<T | null>;
  };
}

/** Un objetivo de capacidad es un procedimiento de un paso. */
export function singleStep(capabilityId: string, version = 1): Procedure {
  return { schemaVersion: 2, id: `capability:${capabilityId}`, version, name: capabilityId,
    steps: [{ id: "run", capabilityId, input: { "*": "{{input}}" }, required: true }] };
}

export class OperationExecutor {
  constructor(private readonly deps: OperationDeps) {}

  async execute(owner: string, task: AgentTask, ctx: TaskContext): Promise<Partial<AgentTask>> {
    const op = operationStateSchema.parse(task.state.operation);
    const roleId = typeof task.state.roleId === "string" ? task.state.roleId : undefined;
    const actorId = task.assignedBy;
    if (!roleId || !actorId || !task.tenantId) throw Error("OPERATION_PRINCIPAL_REQUIRED");
    const assertDecision = async () => {
      const decision = await this.deps.store.get<{ status: string; taskId?: string; tenantId: string; owner: string; roleId?: string; reviewId?: string; proposalId?: string; requestDigest?: string;
        revision?: string; proposerKind?: OperationProposal["proposer"]["kind"] }>(
        KERNEL_OWNER, "operation-decisions", op.decisionId);
      if (!decision || decision.status !== "accepted" || decision.taskId !== task.id || decision.tenantId !== task.tenantId || decision.owner !== owner || decision.owner !== actorId || decision.roleId !== roleId)
        throw Error("OPERATION_DECISION_REVOKED");
      if (decision.reviewId && task.state.approvalId !== decision.reviewId) throw Error("OPERATION_REVIEW_BINDING_MISMATCH");
      if (decision.proposerKind === "slow") {
        if (!decision.reviewId || !decision.revision) throw Error("SLOW_PROVENANCE_DENIED");
        const review = await this.deps.store.get<{ status: string; tenantId: string; taskId: string; operationDecisionId: string; principal: string;
          hash: string; data: unknown }>(owner, "actions", decision.reviewId);
        if (!review || !["executing", "succeeded"].includes(review.status) || review.tenantId !== task.tenantId ||
            review.operationDecisionId !== op.decisionId || review.taskId !== task.id ||
            review.principal !== owner || review.hash !== decision.revision || authorityDigest(review.data) !== authorityDigest(op.input))
          throw Error("OPERATION_REVIEW_BINDING_MISMATCH");
        const row = await this.deps.store.get<{ proposal: unknown }>(KERNEL_OWNER, "operation-proposals", op.decisionId);
        const parsed = operationProposalSchema.safeParse(row?.proposal);
        if (!parsed.success) throw Error("SLOW_PROVENANCE_DENIED");
        const { createdAt: _createdAt, ...request } = parsed.data;
        if (request.id !== decision.proposalId || request.tenantId !== task.tenantId ||
            request.proposer.kind !== "slow" || request.proposer.actorId !== actorId || request.executorRoleId !== roleId ||
            authorityDigest(request) !== decision.requestDigest || !await this.deps.slowProposalCurrent?.(parsed.data))
          throw Error("SLOW_PROVENANCE_DENIED");
      }
    };
    await assertDecision();
    // La aprobacion, si la hubo, es el registro de revision ligado a esta tarea.
    const approvalId = typeof task.state.approvalId === "string" ? task.state.approvalId : undefined;
    if (op.requiresApproval && !approvalId) throw Error("OPERATION_APPROVAL_REQUIRED");
    // Parent approval cannot be borrowed by multiple individual effects.
    if(op.requiresApproval&&op.procedure.steps.length!==1)throw Error("OPERATION_STEP_APPROVAL_BINDING_REQUIRED");
    let current = task;
    const results = await runProcedure(op.procedure, op.input, {
      start: op.step,
      results: op.results,
      runStep: async (step, raw) => {
        await ctx.guard();
        await assertDecision();
        const data = Object.keys(raw).length === 1 && "*" in raw ? raw["*"] : raw;
        if(!data||typeof data!=="object"||Array.isArray(data))throw Error("OPERATION_STEP_INPUT_INVALID");
        const digest = Object.hasOwn(op.digests,step.capabilityId)?op.digests[step.capabilityId]:undefined;
        if (!digest) throw Error("OPERATION_CONTRACT_NOT_PINNED");
        if (op.reads?.includes(step.capabilityId)) {
          const read = await this.deps.runner.readWithResult(
            { tenantId: task.tenantId!, owner, actorId, roleId, role: "agent", requestId: task.id, taskId: task.id },
            { id: step.id, title: step.title ?? step.capabilityId, capabilityId: step.capabilityId, dependsOn: [], status: "pending",
              inputs: data as Record<string, unknown> },
            { expectedContractDigest: digest, signal: ctx.signal, beforeDispatch: async () => {
              await (ctx.guardEffect ? ctx.guardEffect() : ctx.guard());
              await assertDecision();
            } });
          return { value: read.value, contractDigest: read.contractDigest };
        }
        const receipt = await this.deps.runner.runWithResult(
          { tenantId: task.tenantId!, owner, actorId, roleId, role: "agent", requestId: task.id, taskId: task.id,
            ...(op.requiresApproval && approvalId ? { approvalId } : {}) },
          { id: step.id, title: step.title ?? step.capabilityId, capabilityId: step.capabilityId, dependsOn: [], status: "pending",
            inputs: (op.requiresApproval ? { kind: op.operation, data } : data) as Record<string, unknown> },
          { expectedContractDigest: digest, signal: ctx.signal, beforeDispatch: async () => {
            await (ctx.guardEffect ? ctx.guardEffect() : ctx.guard());
            await assertDecision();
          } });
        return { value: receipt.value, claimId: receipt.claimId, contractDigest: receipt.contractDigest };
      },
      checkpoint: async (next, partial) => {
        await ctx.guard();
        await assertDecision();
        current = await ctx.checkpoint({ state: { ...current.state, operation: { ...op, step: next, results: partial } } });
      },
    });
    await ctx.guard();
    await assertDecision();
    const outcome=summarizeProcedureResults(op.procedure.steps.map(step=>step.id),results);
    // A reviewed effect cannot be settled as successful if its step was omitted.
    if(op.requiresApproval&&outcome.kind!=="completed")throw Error("OPERATION_APPROVED_EFFECT_NOT_EXECUTED");
    if (approvalId)
      await this.deps.store.compareAndSwap(owner, "actions", approvalId, { status: "executing", taskId: task.id },
        { status: "succeeded", completedAt: new Date().toISOString() });
    const summary = `Operacion ${op.procedure.name}: ${outcome.executed} paso(s) ejecutados, ${outcome.skipped} omitidos (${outcome.kind}).`;
    await ctx.guard();
    await ctx.event("result", "Work completed", summary);
    return {
      status: "succeeded",
      result: summary,
      state: { ...current.state, operationOutcome:outcome },
      evidence: [...current.evidence, ...outcome.completedStepIds.map(id=>[id,results[id]] as const).map(([id, r]) => ({
        id: `${task.id}:${id}`, kind: "user" as const, title: `Recibo ${id}`,
        excerpt: JSON.stringify(r).slice(0, 2000) }))],
      plan: current.plan.map((s) => ({ ...s, status: "succeeded" as const,
        ...(outcome.skippedStepIds.includes(s.id)?{detail:"Skipped (no receipt)"}:{}) })),
    };
  }
}
