// SLOW_PROPOSALS_V1 (A04) - lo unico que Slow puede pedir: un borrador. El
// servidor pone todo lo que da autoridad (empresa, proponente, clave, fecha,
// rol ejecutor) y lo pasa por la misma puerta que cualquier otra propuesta.
// AG2 anade `proposals: operationDraftSchema[]` a la salida de Slow y llama a
// `proposeFromSlow` desde su worker, nunca desde Fast.
import { z } from "zod";
import { cognitiveRefSchema } from "../../../../../packages/domain/src/cognitive-reference.ts";
import { operationProposalSchema, operationTargetSchema, type AuthorityDecision } from "../../../../../packages/domain/src/operation-proposal.ts";
import { agentActor } from "../../../../../packages/domain/src/actor.ts";
import { digest } from "./gate.ts";
import type { AuthorityPort } from "./contract.ts";

export const operationDraftSchema = z.strictObject({
  target: operationTargetSchema,
  input: z.record(z.string(), z.json()).default({}),
  rationale: z.string().min(1).max(2000),
  evidence: z.array(cognitiveRefSchema).min(1).max(30),
});
export type OperationDraft = z.infer<typeof operationDraftSchema>;

export interface SlowJob { tenantId: string; actorId: string; jobId: string; executorRoleId: string }
/** Trusted context assembled by the worker, never from model output. */
export interface SlowEvidenceBinding {
  readonly authorizedEvidence: readonly z.infer<typeof cognitiveRefSchema>[];
}
const jobSchema = z.strictObject({ tenantId: z.string().min(1).max(200), actorId: z.string().min(1).max(200), jobId: z.string().min(1).max(200), executorRoleId: z.string().min(1).max(200) });

export async function proposeFromSlow(gate: Pick<AuthorityPort, "authorize">, job: SlowJob, drafts: readonly unknown[], evidenceBinding?: SlowEvidenceBinding): Promise<AuthorityDecision[]> {
  if (drafts.length > 3) throw Error("SLOW_PROPOSALS_LIMIT");
  const binding = jobSchema.parse({ tenantId: job.tenantId, actorId: job.actorId, jobId: job.jobId, executorRoleId: job.executorRoleId });
  // Validate the entire batch before admitting any item. A malformed later draft
  // must not cause partial admission of earlier drafts.
  // A nonempty proposal batch requires evidence from the trusted job context.
  if (drafts.length && !evidenceBinding) throw Error("SLOW_EVIDENCE_BINDING_REQUIRED");
  const authorized = new Set((evidenceBinding?.authorizedEvidence ?? []).map(ref => {
    const parsed = cognitiveRefSchema.parse(ref);
    if (parsed.tenantId !== binding.tenantId) throw Error("SLOW_EVIDENCE_TENANT_MISMATCH");
    return digest(parsed);
  }));
  const proposals = drafts.map((raw, index) => {
    const draft = operationDraftSchema.parse(raw);
    if (draft.evidence.some(ref => !authorized.has(digest(ref)))) throw Error("SLOW_EVIDENCE_NOT_BOUND");
    // Preserve the deployed key format for retries across upgrades. The gate
    // binds the complete request digest, including input and evidence.
    const key = digest([binding.tenantId, binding.jobId, index, draft.target]);
    const proposal = operationProposalSchema.parse({
      schemaVersion: 2, id: `slow:${key.slice(0, 32)}`, tenantId: binding.tenantId,
      proposer: { kind: "slow", actorId: binding.actorId, jobId: binding.jobId },
      target: draft.target, input: draft.input, rationale: draft.rationale, evidence: draft.evidence,
      idempotencyKey: `slow:${key}`, createdAt: new Date().toISOString(), authority: "none", executorRoleId: binding.executorRoleId,
    });
    return proposal;
  });
  const actor = agentActor({ tenantId: binding.tenantId, actorId: binding.actorId, roleId: binding.executorRoleId });
  const decisions: AuthorityDecision[] = [];
  for (const proposal of proposals) {
    decisions.push(await gate.authorize(proposal, { tenantId: binding.tenantId, actor }));
  }
  return decisions;
}
