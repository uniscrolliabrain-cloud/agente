// SLOW_PROPOSALS_V1 (A04) - lo unico que Slow puede pedir: un borrador. El
// servidor pone todo lo que da autoridad (empresa, proponente, clave, fecha,
// rol ejecutor) y lo pasa por la misma puerta que cualquier otra propuesta.
// AG2 anade `proposals: operationDraftSchema[]` a la salida de Slow y llama a
// `proposeFromSlow` desde su worker, nunca desde Fast.
import { z } from "zod";
import { cognitiveRefSchema } from "../../../../../packages/domain/src/cognitive-reference.ts";
import { operationProposalSchema, operationTargetSchema, type AuthorityDecision } from "../../../../../packages/domain/src/operation-proposal.ts";
import { agentActor } from "../../../../../packages/domain/src/actor.ts";
import { digest, type AuthorityGate } from "./gate.ts";

export const operationDraftSchema = z.strictObject({
  target: operationTargetSchema,
  input: z.record(z.string(), z.unknown()).default({}),
  rationale: z.string().min(1).max(2000),
  evidence: z.array(cognitiveRefSchema).min(1).max(30),
});
export type OperationDraft = z.infer<typeof operationDraftSchema>;

export interface SlowJob { tenantId: string; actorId: string; jobId: string; executorRoleId: string }

const bindingSchema = z.strictObject({ tenantId: z.string().min(1).max(200), actorId: z.string().min(1).max(200), roleId: z.string().min(1).max(200) });
export function readSlowExecutorBindings(raw: string | undefined) {
  const bindings = z.array(bindingSchema).max(100).parse(raw ? JSON.parse(raw) : []);
  const roles = new Map<string, string>();
  for (const { tenantId, actorId, roleId } of bindings) {
    const key = digest([tenantId, actorId]);
    if (roles.has(key)) throw Error("DUPLICATE_SLOW_EXECUTOR_BINDING");
    roles.set(key, roleId);
  }
  return (tenantId: string, actorId: string) => roles.get(digest([tenantId, actorId]));
}

const draftKey = (tenantId: string, jobId: string, index: number, draft: OperationDraft) => digest([tenantId, jobId, index, draft.target]);
export function matchesSlowDraft(proposal: z.infer<typeof operationProposalSchema>, drafts: OperationDraft[]): boolean {
  const { proposer, tenantId } = proposal;
  if (proposer.kind !== "slow") return false;
  return drafts.some((draft, index) => {
    const key = draftKey(tenantId, proposer.jobId, index, draft);
    return proposal.id === `slow:${key.slice(0, 32)}` && proposal.idempotencyKey === `slow:${key}` &&
      digest(draft) === digest({ target: proposal.target, input: proposal.input, rationale: proposal.rationale, evidence: proposal.evidence });
  });
}

export async function proposeFromSlow(gate: Pick<AuthorityGate, "authorize">, job: SlowJob, drafts: readonly unknown[]): Promise<AuthorityDecision[]> {
  if (drafts.length > 3) throw Error("SLOW_PROPOSALS_LIMIT");
  const decisions: AuthorityDecision[] = [];
  for (const [index, raw] of drafts.entries()) {
    const draft = operationDraftSchema.parse(raw);
    const key = draftKey(job.tenantId, job.jobId, index, draft);
    const proposal = operationProposalSchema.parse({
      schemaVersion: 2, id: `slow:${key.slice(0, 32)}`, tenantId: job.tenantId,
      proposer: { kind: "slow", actorId: job.actorId, jobId: job.jobId },
      target: draft.target, input: draft.input, rationale: draft.rationale, evidence: draft.evidence,
      idempotencyKey: `slow:${key}`, createdAt: new Date().toISOString(), authority: "none", executorRoleId: job.executorRoleId,
    });
    const actor = agentActor({ tenantId: job.tenantId, actorId: job.actorId, roleId: job.executorRoleId });
    decisions.push(await gate.authorize(proposal, { tenantId: job.tenantId, actor }));
  }
  return decisions;
}
