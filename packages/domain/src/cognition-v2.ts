// C01_COGNITION_CONTRACTS_V2: information contracts, never execution authority.
import { z } from "zod";
import { cognitiveRefSchema } from "./cognitive-reference.ts";
import { cardOntologyAnnotationSchema, cardOntologyProposalSchema, semanticProviderEvidenceSchema } from "./card-ontology.ts";
import { runtimeOutcomeSchema } from "./runtime-outcome.ts";
export { cognitiveRefSchema } from "./cognitive-reference.ts";
const id = z.string().min(1).max(200);
const time = z.iso.datetime({ offset: true });
const uniqueIds = z.array(id).max(100).refine((xs) => new Set(xs).size === xs.length, "duplicate IDs");
export const cognitiveIdentitySchema = z.strictObject({
  tenantId: id, actorId: id, owner: id, policyRevision: id,
  purpose: z.enum(["chat", "task", "presenter", "audit"]),
});
export type CognitiveIdentity = z.infer<typeof cognitiveIdentitySchema>;
export const cognitiveVisibilitySchema = z.strictObject({
  tenantId: id, ownerActorId: id, scope: z.enum(["private", "tenant"]),
  allowedActorIds: uniqueIds, policyRevision: id,
});
export const epistemicSchema = z.enum(["reported_fact", "inference", "hypothesis", "unknown", "contradicted", "verified_fact"]);
export const attentionSignalsSchema = z.strictObject({
  relevance: z.number().min(0).max(1), confidence: z.number().min(0).max(1),
  novelty: z.number().min(0).max(1), urgency: z.number().min(0).max(1),
  contradiction: z.number().min(0).max(1),
});
export const memoryKindSchema = z.enum(["episodic", "semantic", "procedural", "autobiographical", "working"]);
export const classificationV2Schema = z.strictObject({
  classifier: z.enum(["rules", "jev"]), version: id,
  labels: z.array(z.enum(["risk", "question", "summary", "uncertain"])).max(4),
  uncertainty: z.number().min(0).max(1), review: z.literal("proposed"),
  ontology: cardOntologyProposalSchema.optional(),
  fallbackReason: z.enum(["invalid_response", "unanchored_evidence", "context_mismatch", "timeout", "provider_error"]).optional(),
  providerEvidence: semanticProviderEvidenceSchema.optional(),
});
export const cognitiveRecordSchema = z.strictObject({
  schemaVersion: z.literal("2.0"), id, tenantId: id, revision: z.number().int().positive(),
  kind: z.enum(["claim", "thought_ref", "entity_ref", "memory", "card", "attention", "meta_hint"]),
  memoryKind: memoryKindSchema.optional(),
  title: z.string().min(1).max(160), body: z.string().min(1).max(16000),
  epistemic: epistemicSchema, evidence: z.array(cognitiveRefSchema).min(1).max(100),
  inferenceDependencies: z.array(cognitiveRefSchema).max(30).optional(),
  // MEMORIA_QUE_MADURA_V1 - how this note stands towards others. A link between pieces of information, never proof nor authority.
  relations: z.array(z.strictObject({ relation: z.enum(["supports", "contradicts", "about"]), to: cognitiveRefSchema })).min(1).max(8).optional(),
  sourceEventId: id, sourceRevision: z.number().int().positive(),
  visibility: cognitiveVisibilitySchema, signals: attentionSignalsSchema,
  classification: classificationV2Schema.optional(),
  ontology: cardOntologyAnnotationSchema.optional(),
  runtimeOutcome: runtimeOutcomeSchema.optional(),
  lifecycle: z.enum(["active", "superseded", "revoked", "expired"]),
  createdAt: time, expiresAt: time.optional(),
}).superRefine((r, ctx) => {
  if (r.visibility.tenantId !== r.tenantId || [...r.evidence, ...(r.inferenceDependencies ?? []), ...(r.relations ?? []).map((x) => x.to)].some((e) => e.tenantId !== r.tenantId))
    ctx.addIssue({ code: "custom", message: "cross-tenant reference" });
  if (r.relations?.some((x) => x.to.id === r.id)) ctx.addIssue({ code: "custom", message: "invalid self relation" });
  if ((r.kind === "memory") !== Boolean(r.memoryKind))
    ctx.addIssue({ code: "custom", message: "memoryKind only on memory" });
  if (r.memoryKind === "working" && !r.expiresAt)
    ctx.addIssue({ code: "custom", message: "working memory requires expiry" });
  if (r.epistemic === "verified_fact" && !r.evidence.some((e) => e.kind === "receipt"))
    ctx.addIssue({ code: "custom", message: "verified fact requires receipt" });
  if (r.ontology) {
    if (r.kind !== "card") ctx.addIssue({ code: "custom", message: "card ontology only on cards" });
  }
  if (r.runtimeOutcome) {
    const ref = r.runtimeOutcome.receiptRef;
    if (r.kind !== "card" || r.epistemic !== "verified_fact" || r.ontology || ref.tenantId !== r.tenantId ||
      !r.evidence.some(e => e.kind === ref.kind && e.id === ref.id && e.tenantId === ref.tenantId && e.revision === ref.revision))
      ctx.addIssue({code:"custom",message:"runtime outcome requires its own verified receipt and no semantic proposal"});
  }
  for (const proposal of [...(r.ontology?.assessments.map(a => a.proposal) ?? []), ...(r.classification?.ontology ? [r.classification.ontology] : [])]) {
      for (const ref of [...proposal.evidenceRefs, ...(proposal.targetGoalRef ? [proposal.targetGoalRef] : [])]) {
        if (!r.evidence.some(e => e.tenantId===ref.tenantId && e.kind===ref.kind && e.id===ref.id && e.revision===ref.revision))
          ctx.addIssue({code:"custom",message:"unanchored ontology evidence"});
      }
  }
});
export type CognitiveRecord = z.infer<typeof cognitiveRecordSchema>;
export const cognitiveEdgeSchema = z.strictObject({
  id, tenantId: id, from: cognitiveRefSchema, to: cognitiveRefSchema,
  relation: z.enum(["supports", "contradicts", "derived_from", "about", "supersedes", "attends_to"]),
}).superRefine((e,ctx)=>{
  if(e.from.tenantId!==e.tenantId||e.to.tenantId!==e.tenantId)ctx.addIssue({code:"custom",message:"cross-tenant edge"});
  if(e.from.id===e.to.id&&(e.relation!=="supersedes"||e.from.kind!==e.to.kind||e.from.revision<=e.to.revision))
    ctx.addIssue({code:"custom",message:"invalid self relation"});
  if(e.relation==="supersedes"&&(e.from.id!==e.to.id||e.from.kind!==e.to.kind||e.from.revision<=e.to.revision))
    ctx.addIssue({code:"custom",message:"supersedes requires newer revision of same logical object"});
});
export const slowOutputSchema = z.strictObject({
  title: z.string().min(1).max(160), body: z.string().min(1).max(16000),
  epistemic: z.enum(["hypothesis", "inference", "unknown"]),
  evidence: z.array(cognitiveRefSchema).min(1).max(100),
  ontology: cardOntologyProposalSchema.optional(),
  // Notes already in force that this one touches. The server fills the exact reference; a person decides which one stands.
  changes: z.array(z.strictObject({ to: cognitiveRefSchema, relation: z.enum(["precisa", "discute", "sustituye"]) })).max(3).optional(),
});
export const contextRequestV2Schema = z.strictObject({
  /** `question`: the words of the person alone, when `query` also carries topics that only help to order. */
  query: z.string().max(4000), question: z.string().max(4000).optional(), maxTokens: z.number().int().min(64).max(16000),
  maxRefs: z.number().int().min(1).max(100),
});
export const deliveryAckV2Schema = z.strictObject({
  deliveryId: id, fence: z.number().int().positive(), receiptId: id,
});
export const chromaticOntologyV2Schema = z.strictObject({
  schemaVersion: z.literal("2.0"), ontologyId: id, version: id,
  status: z.enum(["draft", "approved", "retired"]),
  definitionDigest: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  axes: z.array(z.strictObject({ id, positivePole: id, negativePole: id })).max(20),
  dimensions: uniqueIds, approvalReceiptId: id.optional(),
}).refine((o) => o.status !== "approved" || Boolean(o.approvalReceiptId), "approval receipt required")
  .refine((o) => new Set(o.axes.map((a) => a.id)).size === o.axes.length, "duplicate axes");

/** Server-authenticated human input, information provenance only; never an action proposal. */
export const cognitiveHumanTurnPayloadSchema = z.strictObject({
  schemaVersion: z.literal("1.0"),
  identity: cognitiveIdentitySchema,
  threadId: id, runId: id, messageId: id,
  text: z.string().min(1).max(24000),
  inputDigest: z.string().regex(/^[a-f0-9]{64}$/),
}).refine(value => value.identity.purpose === "chat" && value.identity.actorId === value.identity.owner,
  "human chat provenance requires a self-owned authenticated chat identity");
export type CognitiveHumanTurnPayload = z.infer<typeof cognitiveHumanTurnPayloadSchema>;
