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

export async function proposeFromSlow(gate: Pick<AuthorityGate, "authorize">, job: SlowJob, drafts: readonly unknown[]): Promise<AuthorityDecision[]> {
  if (drafts.length > 3) throw Error("SLOW_PROPOSALS_LIMIT");
  const decisions: AuthorityDecision[] = [];
  for (const [index, raw] of drafts.entries()) {
    const draft = operationDraftSchema.parse(raw);
    const key = digest([job.tenantId, job.jobId, index, draft.target]);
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
