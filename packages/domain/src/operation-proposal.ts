// PENDING(2027-03-31) contrato C4 del plano, lo consume Slow en el aspecto A04: OperationTarget.
// OPERATION_PROPOSAL_V1 (plano, contrato C4) - una propuesta operativa.
//
// Es lo unico que Slow (o un boton de un espacio) puede producir para que algo
// pase en la empresa. Una propuesta NO concede nada (`authority: "none"`): la
// decide la puerta de autoridad (contrato C5) y la ejecuta el runtime.
// Solo puede apuntar a algo ya instalado y publicado: un SOP o una capacidad
// del bundle de la empresa. Si la capacidad requiere aprobacion, la puerta
// abre una revision humana; la propuesta no lo decide.
//
// Lo produce el aspecto A04; lo consumen A05, A10, A15, A17, A18 y B05.
// Cambiarlo exige actualizar a todos sus consumidores (04-CONTRATOS-COMPARTIDOS).
import { z } from "zod";
import { cognitiveRefSchema } from "./cognitive-reference.ts";

const id = z.string().min(1).max(200);
const hex64 = z.string().regex(/^[a-f0-9]{64}$/);

export const operationTargetSchema = z.discriminatedUnion("kind", [
  /** Lanzar un SOP publicado de la empresa, fijado a su version. */
  z.strictObject({ kind: z.literal("sop"), sopId: id, version: z.number().int().positive() }),
  /** Ejecutar una capacidad del bundle de la empresa, fijada al digest de su contrato. */
  z.strictObject({ kind: z.literal("capability"), capabilityId: id, contractDigest: hex64 }),
]);

export const operationProposerSchema = z.discriminatedUnion("kind", [
  /** Slow: siempre con evidencia autorizada. */
  z.strictObject({ kind: z.literal("slow"), actorId: id, jobId: id }),
  /** Un humano desde un espacio de la web (boton). */
  z.strictObject({ kind: z.literal("human"), actorId: id, surface: z.string().min(1).max(100) }),
  /** OPERATION_PROPOSER_SYSTEM_V2 - un disparador registrado (cron, webhook,
   * evento). Solo con schemaVersion 2. En nombre de quien actua lo fija la
   * politica (F2); sin regla explicita la puerta deniega. */
  z.strictObject({ kind: z.literal("system"), triggerId: id,
    source: z.strictObject({ kind: z.enum(["cron", "webhook", "event"]), ref: id }) }),
]);

/** ORIGEN_OPERACION_V1 - de donde nace la propuesta, para auditar sin adivinar. */
export const operationCauseSchema = z.strictObject({
  conversationId: id.optional(),
  threadId: id.optional(),
  runId: id.optional(),
  inputEventId: id.optional(),
  messageId: id.optional(),
}).refine((cause) => Object.values(cause).some((value) => value !== undefined), "La causa debe indicar al menos un origen");
export type OperationCause = z.infer<typeof operationCauseSchema>;

export const operationProposalSchema = z.strictObject({
  /** 1: propuestas de Slow y de humanos. 2: anade proponente de sistema y rol ejecutor. */
  schemaVersion: z.union([z.literal(1), z.literal(2)]),
  id,
  tenantId: id,
  proposer: operationProposerSchema,
  target: operationTargetSchema,
  /** Entrada para el SOP o la capacidad; la valida su propio contrato en la puerta. */
  input: z.record(z.string(), z.unknown()).default({}),
  /** Por que se propone, en lenguaje claro (lo vera el humano si hay revision). */
  rationale: z.string().min(1).max(2000),
  evidence: z.array(cognitiveRefSchema).max(30).default([]),
  /** Misma clave = misma propuesta (reintentos no duplican). */
  idempotencyKey: z.string().min(8).max(200),
  createdAt: z.string().datetime({ offset: true }),
  authority: z.literal("none"),
  /** Rol (empleado digital) que ejecutara el trabajo; obligatorio para ejecutar. */
  executorRoleId: id.optional(),
  /** ORIGEN_OPERACION_V1 - conversacion, ejecucion o evento que motivo la propuesta. */
  cause: operationCauseSchema.optional(),
}).superRefine((p, ctx) => {
  if (p.schemaVersion === 1 && (p.proposer.kind === "system" || p.executorRoleId !== undefined))
    ctx.addIssue({ code: "custom", path: ["schemaVersion"], message: "Proponente de sistema y rol ejecutor exigen schemaVersion 2" });
  if (p.proposer.kind === "slow" && p.evidence.length === 0)
    ctx.addIssue({ code: "custom", path: ["evidence"], message: "Una propuesta de Slow necesita evidencia autorizada" });
  if (p.evidence.some((ref) => ref.tenantId !== p.tenantId))
    ctx.addIssue({ code: "custom", path: ["evidence"], message: "La evidencia debe ser de la misma empresa" });
});

export type OperationTarget = z.infer<typeof operationTargetSchema>;
export type OperationProposal = z.infer<typeof operationProposalSchema>;

/** Resultado de la puerta de autoridad (contrato C5). */
export const authorityDecisionSchema = z.discriminatedUnion("status", [
  /** Ejecutado (o encolado como tarea durable) con recibo. */
  z.strictObject({ status: z.literal("accepted"), proposalId: id, receiptId: id, taskId: id.optional() }),
  /** Necesita revision humana: se aprueba con el hash exacto de la revision. */
  z.strictObject({ status: z.literal("pending_approval"), proposalId: id, reviewId: id, revision: hex64 }),
  /** Denegado: permisos, objetivo no instalado, empresa distinta, caducado... */
  z.strictObject({ status: z.literal("denied"), proposalId: id, reason: z.string().min(1).max(500) }),
]);
export type AuthorityDecision = z.infer<typeof authorityDecisionSchema>;

/** PENDING_REVIEW_VIEW_V1 - bandeja de revisiones del kernel. La lista lleva solo metadatos:
 * no basta para aprobar. APROBAR_VIENDO_V1: al abrir una se añade su contenido exacto.
 * Lo produce la puerta (GET /api/operations/reviews); lo consume la bandeja web. */
export const pendingReviewViewSchema = z.strictObject({
  id: hex64,
  proposalId: id,
  tenantId: id,
  revision: hex64,
  expiresAt: z.string().datetime({ offset: true }),
  status: z.literal("awaiting_review"),
  content: z.strictObject({
    capabilityId: id,
    operation: z.string().min(1).max(220),
    roleId: id,
    principal: id,
    inputDigest: hex64,
    purpose: z.literal("operation.execute"),
    /** null: la puerta no conoce la conexion; no significa que no haga falta. */
    connection: z.strictObject({ provider: z.string().min(1), account: z.string().min(1),
      connectionId: z.string().min(1), connectionGeneration: z.string().min(1) }).nullable(),
    /** Verdadero solo al abrir una revisión: entonces viaja con ella lo que se va a hacer. */
    payloadAvailable: z.boolean(),
  }),
});
/** APROBAR_VIENDO_V1 - lo que se aprueba, tal cual se hará. La revisión (su huella) lo ata: si cambia, no vale. */
export const reviewPayloadSchema = z.strictObject({
  why: z.string().min(1).max(2000),
  input: z.record(z.string(), z.unknown()),
  risk: z.string().max(40),
  effects: z.array(z.string().max(200)).max(50),
});
export type ReviewPayload = z.infer<typeof reviewPayloadSchema>;
export type PendingReviewView = z.infer<typeof pendingReviewViewSchema>;
/** Cursor keyset opaco para el consumidor: marca de tiempo con microsegundos e id. */
export const reviewCursorSchema = z.strictObject({
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3,6}Z$/).refine((v) => Number.isFinite(Date.parse(v))),
  id: hex64,
});
export type ReviewCursor = z.infer<typeof reviewCursorSchema>;
export const REVIEW_PAGE_LIMIT = 25;
/** Una pagina puede venir vacia y tener `nextCursor`: hay mas filas por revisar. */
export const pendingReviewPageSchema = z.strictObject({
  items: z.array(pendingReviewViewSchema).max(REVIEW_PAGE_LIMIT),
  nextCursor: reviewCursorSchema.nullable(),
});
export type PendingReviewPage = z.infer<typeof pendingReviewPageSchema>;
