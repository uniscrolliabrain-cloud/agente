// SLOW_PROPOSALS_V1 (A04) - lo unico que Slow puede pedir: un borrador. El
// servidor pone todo lo que da autoridad (empresa, proponente, clave, fecha,
// rol ejecutor) y lo pasa por la misma puerta que cualquier otra propuesta.
// Slow deja `proposals: operationDraftSchema[]` en su salida y el worker las trae
// aqui (`deliverProposals`, en cognition/v2/slow.ts), nunca Fast.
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

export interface SlowJob { tenantId: string; actorId: string; jobId: string; executorRoleId: string; origin?: { threadId: string; runId: string; inputEventId: string } }
/** Trusted context assembled by the worker, never from model output. */
export interface SlowEvidenceBinding {
  readonly authorizedEvidence: readonly z.infer<typeof cognitiveRefSchema>[];
}
const jobSchema = z.strictObject({ tenantId: z.string().min(1).max(200), actorId: z.string().min(1).max(200), jobId: z.string().min(1).max(200), executorRoleId: z.string().min(1).max(200),
  origin: z.strictObject({ threadId: z.string().min(1).max(200), runId: z.string().min(1).max(200), inputEventId: z.string().min(1).max(200) }).optional() });

// Operator-owned binding, scoped to an exact company and human principal.
export function readSlowExecutorBindings(raw: string | undefined) {
  const id = z.string().min(1).max(100).refine(value => value === value.trim() && !value.includes(":"));
  const bindings = z.array(z.strictObject({ tenantId: id, actorId: id, roleId: id })).max(100).parse(raw ? JSON.parse(raw) : []);
  const roles = new Map<string, string>();
  for (const { tenantId, actorId, roleId } of bindings) {
    const key = digest([tenantId, actorId]);
    if (roles.has(key)) throw Error("DUPLICATE_SLOW_EXECUTOR_BINDING");
    roles.set(key, roleId);
  }
  return (tenantId: string, actorId: string) => roles.get(digest([tenantId, actorId]));
}

const draftKey = (tenantId: string, jobId: string, index: number, draft: OperationDraft) =>
  digest([tenantId, jobId, index, draft.target]);

export function matchesSlowDraft(proposal: z.infer<typeof operationProposalSchema>, drafts: readonly OperationDraft[],
  origin?: { threadId: string; runId: string; inputEventId: string }): boolean {
  const { proposer, tenantId } = proposal;
  if (proposer.kind !== "slow") return false;
  if (proposal.cause) {
    if (!origin) return false;
    const expected = { conversationId: origin.threadId, threadId: origin.threadId,
      runId: origin.runId, inputEventId: origin.inputEventId };
    if (digest(expected) !== digest(proposal.cause)) return false;
  }
  return drafts.some((draft, index) => {
    const key = draftKey(tenantId, proposer.jobId, index, draft);
    return proposal.id === `slow:${key.slice(0, 32)}` && proposal.idempotencyKey === `slow:${key}` &&
      digest(draft) === digest({ target: proposal.target, input: proposal.input, rationale: proposal.rationale, evidence: proposal.evidence });
  });
}

export async function proposeFromSlow(gate: Pick<AuthorityPort, "authorize">, job: SlowJob, drafts: readonly unknown[], evidenceBinding?: SlowEvidenceBinding): Promise<AuthorityDecision[]> {
  if (drafts.length > 3) throw Error("SLOW_PROPOSALS_LIMIT");
  const binding = jobSchema.parse({ tenantId: job.tenantId, actorId: job.actorId, jobId: job.jobId, executorRoleId: job.executorRoleId,
    ...(job.origin ? { origin: job.origin } : {}) });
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
    const key = draftKey(binding.tenantId, binding.jobId, index, draft);
    const proposal = operationProposalSchema.parse({
      schemaVersion: 2, id: `slow:${key.slice(0, 32)}`, tenantId: binding.tenantId,
      proposer: { kind: "slow", actorId: binding.actorId, jobId: binding.jobId },
      target: draft.target, input: draft.input, rationale: draft.rationale, evidence: draft.evidence,
      idempotencyKey: `slow:${key}`, createdAt: new Date().toISOString(), authority: "none", executorRoleId: binding.executorRoleId,
      ...(binding.origin ? { cause: { conversationId: binding.origin.threadId, threadId: binding.origin.threadId,
        runId: binding.origin.runId, inputEventId: binding.origin.inputEventId } } : {}),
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
