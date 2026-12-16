// PENDING(2027-01-31) campana circuito-completo; los consumen C01, C02, C04, C11 y C12 al construirse: ReviewContent, SlowDraftPage, SlowDraftSubmit, TeamView, JevConsent, TenantCapabilities.
// CIRCUITO_COMPLETO_V1 - contratos compartidos de la campana circuito-completo.
// Cada contrato tiene un productor (servidor) y un consumidor (web o runtime).
// Es la unica definicion: nadie declara una copia local ni lo cambia sin pasar
// por la integracion. Ninguno concede autoridad.
import { z } from "zod";
import { cognitiveRefSchema } from "./cognitive-reference.ts";
import { operationTargetSchema, pendingReviewViewSchema, authorityDecisionSchema } from "./operation-proposal.ts";

const id = z.string().min(1).max(200);
const hex64 = z.string().regex(/^[a-f0-9]{64}$/);
const at = z.string().datetime({ offset: true });
const text = (max: number) => z.string().min(1).max(max);

/** C01 - GET /api/operations/reviews/:reviewId/content
 * Contenido exacto que se aprueba. Solo aprobadores de la empresa, sin cache.
 * El servidor comprueba que `input` corresponde a `review.content.inputDigest`
 * y a `review.revision`; si no corresponde responde 409, nunca contenido parcial.
 * Se decide con POST /reviews/:reviewId/decide y esa misma `revision`. */
export const reviewContentSchema = z.strictObject({
  review: pendingReviewViewSchema,
  title: text(200),
  rationale: text(2000),
  input: z.record(z.string(), z.json()),
  proposerKind: z.enum(["human", "slow", "system"]),
  risk: z.string().min(1).max(50),
  effects: z.array(z.string().min(1).max(200)).max(50),
  evidenceCount: z.number().int().nonnegative(),
});
export type ReviewContent = z.infer<typeof reviewContentSchema>;

/** C02 - GET /api/cognition-v2/slow-drafts: borradores de Slow del propio actor.
 * Se envian con POST /api/cognition-v2/slow-drafts/:jobId/submit, sin cuerpo:
 * el servidor recupera el origen del trabajo; la web nunca lo aporta. */
export const slowDraftJobSchema = z.strictObject({
  jobId: id,
  createdAt: at.nullable(),
  drafts: z.array(z.strictObject({ target: operationTargetSchema, rationale: text(2000), input: z.record(z.string(), z.json()) })).min(1).max(3),
  /** null: se puede enviar. Otro valor explica por que no. */
  blocked: z.enum(["EXECUTOR_ROLE_MISSING", "EVIDENCE_REVOKED", "ALREADY_SUBMITTED"]).nullable(),
});
export const slowDraftPageSchema = z.strictObject({ tenantId: id, items: z.array(slowDraftJobSchema).max(25), truncated: z.boolean() });
export const slowDraftSubmitSchema = z.strictObject({ jobId: id, decisions: z.array(authorityDecisionSchema).min(1).max(3) });
export type SlowDraftPage = z.infer<typeof slowDraftPageSchema>;
export type SlowDraftSubmit = z.infer<typeof slowDraftSubmitSchema>;

/** C03 - hechos operativos que el servidor lee para una pregunta del chat.
 * `missing` es obligatorio cuando falta un dato: ausencia nunca es un cero. */
export const operationalFactsSchema = z.strictObject({
  tenantId: id,
  question: z.enum(["automation_stopped", "appointments_confirmed", "lead_context", "customer_reply_draft"]),
  range: z.strictObject({ from: at, to: at, timeZone: text(64) }).nullable(),
  facts: z.array(z.strictObject({ label: text(120), value: text(500),
    source: z.strictObject({ kind: text(60), id, at: at.nullable() }) })).max(30),
  missing: z.array(text(200)).max(20),
  generatedAt: at,
});
export type OperationalFacts = z.infer<typeof operationalFactsSchema>;

/** C04 - GET /api/team: personas y profesionales de la empresa activa.
 * Nunca correo, telefono ni datos de otra empresa. */
export const teamViewSchema = z.strictObject({
  tenantId: id,
  people: z.array(z.strictObject({ id, name: text(120), role: z.enum(["owner", "admin", "member"]), isYou: z.boolean() })).max(200),
  professionals: z.array(z.strictObject({ id, name: text(120), position: z.string().max(200).nullable(), active: z.boolean() })).max(200),
  truncated: z.boolean(),
});
export type TeamView = z.infer<typeof teamViewSchema>;

/** C09 - POST /api/view-match {intent}: que vista corresponde a un mensaje.
 * Solo identifica; no lee filas. Despues se abre con POST /api/views/resolve,
 * que vuelve a autorizar. match:null es la respuesta normal a una charla. */
export const viewMatchSchema = z.strictObject({
  match: z.strictObject({ workspaceId: z.string().min(1).max(100), viewId: id, title: text(200) }).nullable(),
});
export type ViewMatch = z.infer<typeof viewMatchSchema>;

/** C10 - conocimiento documental autorizado de un profesional publicado. */
export const professionalKnowledgeSchema = z.strictObject({
  publicationId: hex64, publicationDigest: hex64, activationReceiptId: hex64,
  activationRevision: z.number().int().min(1),
  pins: z.array(z.strictObject({ sourceId: id, sourceVersion: hex64 })).max(100),
});
export type ProfessionalKnowledge = z.infer<typeof professionalKnowledgeSchema>;

/** C11 - consentimiento de salida de datos hacia JEV, por empresa. Lo firma una
 * persona propietaria. Sin registro vigente no sale nada. */
export const jevConsentSchema = z.strictObject({
  id: z.literal("jev"), tenantId: id, consentId: id, revision: id,
  grantedBy: id, grantedAt: at, expiresAt: at, revokedAt: at.nullable(),
  maxDailyRequests: z.number().int().min(1).max(100000), maxInFlight: z.number().int().min(1).max(100),
});
export type JevConsent = z.infer<typeof jevConsentSchema>;

/** C12 - GET /api/tenant-capabilities: que hay instalado y que esta publicado
 * para la empresa activa. Solo el propietario. Descriptivo: no da permiso. */
export const tenantCapabilitiesSchema = z.strictObject({
  tenantId: id,
  mode: text(50),
  bundleVersion: z.number().int().nonnegative().nullable(),
  items: z.array(z.strictObject({ capabilityId: id, name: text(200), packageName: z.string().max(200).nullable(),
    packageVersion: z.string().max(100).nullable(), requiresApproval: z.boolean(),
    state: z.enum(["published", "installed", "published_missing"]) })).max(500),
});
export type TenantCapabilities = z.infer<typeof tenantCapabilitiesSchema>;

/** Respuesta de una pieza cuyo contrato existe y cuya implementacion no. */
export const CIRCUITO_PENDIENTE = "CIRCUITO_PENDIENTE";

// cognitiveRefSchema se reexporta para que los borradores usen la misma evidencia.
export { cognitiveRefSchema };
