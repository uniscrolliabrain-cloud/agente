// TRANSVERSAL_V3_CONTRACT (MT00, 2026-12-16) - contrato CONGELADO de la campaña
// de comunicación transversal v3. Lo comparten los 12 carriles. Ningún carril lo
// edita: si un carril necesita un cambio, lo pide en su CONTRACT-REQUEST.md y se
// resuelve en la fase de cableado. Ver docs/operaciones/2026-12-16/transversal-v3/.
//
// Circuito que describe (de punta a punta):
//   turno humano -> intención (léxico + JEV) -> resolución del interlocutor
//   -> propuesta sin autoridad -> decisión del kernel -> aplicación durable en el
//   runtime (recibo + revisión del hilo) -> puente de contexto autorizado
//   -> presentación al chat (evento AG-UI CUSTOM) -> siguiente turno de Fast
//   compuesto con el perfil, memorias y RAG del nuevo interlocutor.
//
// Nada de este archivo concede autoridad: todos los objetos que salen de un
// modelo llevan `authority: "none"`. La autoridad la decide el kernel.
import { z } from "zod";

export const TRANSVERSAL_CONTRACT_VERSION = "transversal-v3.1" as const;

const id = z.string().min(1).max(200);
const hex64 = z.string().regex(/^[0-9a-f]{64}$/);
const isoDate = z.string().datetime({ offset: true });
const shortText = (max: number) => z.string().min(1).max(max);

/* ------------------------------------------------------------------ */
/* Banderas, nombres de eventos y códigos compartidos                  */
/* ------------------------------------------------------------------ */

/** Todo el circuito queda apagado salvo TRANSVERSAL_V3=1 y el tenant en la lista. */
export const TRANSVERSAL_FLAGS = {
  master: "TRANSVERSAL_V3",
  tenants: "TRANSVERSAL_V3_TENANTS",
} as const;

/** Nombre del evento AG-UI `CUSTOM` que el chat web consume. */
export const INTERLOCUTOR_EVENT_NAME = "agntia.interlocutor.v1" as const;

/**
 * Eventos del bus reservados. `conversation.routed` ya existe en
 * apps/server/src/engine/events/schemas.ts; los demás se registran allí en la
 * fase de cableado (ningún carril edita schemas.ts).
 */
export const TRANSVERSAL_BUS_EVENTS = [
  "conversation.routed",
  "transversal.transfer.decided",
  "transversal.errand.updated",
  "transversal.delivery.created",
  "transversal.human_message.sent",
] as const;
export type TransversalBusEvent = (typeof TRANSVERSAL_BUS_EVENTS)[number];

/** Prefijo obligatorio de toda tabla nueva de la campaña: transversal_<carril>_*. */
export const TRANSVERSAL_TABLE_PREFIX = "transversal_" as const;

/** Presupuestos de latencia (ms) del camino corto de transferencia. */
export const TRANSVERSAL_LATENCY_BUDGET_MS = {
  /** Detección léxica + resolución, sin red. */
  lexicon: 15,
  /** Pregunta de intención a JEV, solo si el léxico no basta. */
  jev: 1200,
  /** Desde el final del turno humano hasta el evento `connecting`. */
  connecting: 1500,
} as const;

export const transversalErrorCodeSchema = z.enum([
  "TRANSVERSAL_DISABLED",
  "TARGET_NOT_FOUND",
  "TARGET_AMBIGUOUS",
  "TARGET_DISABLED",
  "TARGET_NOT_AUTHORIZED",
  "SAME_INTERLOCUTOR",
  "TENANT_MISMATCH",
  "IDENTITY_REVOKED",
  "HUMAN_UNAVAILABLE",
  "POLICY_DENIED",
  "STALE_REVISION",
  "CONTEXT_BUDGET",
  "CLASSIFIER_UNAVAILABLE",
]);
export type TransversalErrorCode = z.infer<typeof transversalErrorCodeSchema>;

/* ------------------------------------------------------------------ */
/* Interlocutor                                                        */
/* ------------------------------------------------------------------ */

/**
 * Quién habla con el humano en un hilo.
 * - persona: perfil digital gobernado (LAIA, Ana, Marcos...). Un perfil no es un
 *   proceso vivo: es la composición del prompt con su patrimonio.
 * - human: persona humana del mismo tenant (comunicación humano-humano).
 * - default: Fast sin persona (el comportamiento actual de main).
 */
export const interlocutorRefSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("persona"), personaId: id }),
  z.strictObject({ kind: z.literal("human"), actorId: id }),
  z.strictObject({ kind: z.literal("home") }),
]);
export type InterlocutorRef = z.infer<typeof interlocutorRefSchema>;

export const interlocutorDisplaySchema = z.strictObject({
  displayName: shortText(80),
  role: z.string().max(200),
  initials: z.string().min(1).max(3),
  /** URL publicada del retrato; null si no hay. Nunca datos privados. */
  avatarUrl: z.string().url().max(500).nullable(),
});
export type InterlocutorDisplay = z.infer<typeof interlocutorDisplaySchema>;

export const interlocutorCandidateSchema = z.strictObject({
  ref: interlocutorRefSchema,
  display: interlocutorDisplaySchema,
  matchedBy: z.enum(["id", "name", "alias", "role"]),
  score: z.number().min(0).max(1),
});
export type InterlocutorCandidate = z.infer<typeof interlocutorCandidateSchema>;

export const interlocutorResolutionSchema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("resolved"), candidate: interlocutorCandidateSchema }),
  z.strictObject({ status: z.literal("ambiguous"), candidates: z.array(interlocutorCandidateSchema).min(2).max(5) }),
  z.strictObject({ status: z.literal("not_found"), mention: shortText(120) }),
]);
export type InterlocutorResolution = z.infer<typeof interlocutorResolutionSchema>;

/* ------------------------------------------------------------------ */
/* Intención conversacional                                            */
/* ------------------------------------------------------------------ */

/**
 * - transfer: "pásame con Marcos", "quiero hablar con la publicista".
 * - return: "vuelve a ponerme con LAIA", "vuelve".
 * - errand: "dile a Ana que prepare...", "que Pedro revise esto".
 * - human_contact: "ponme con Juan (humano)", "avisa a Lorena".
 * - status: "¿cómo va lo que le pedí a Ana?".
 * - none: conversación normal (la inmensa mayoría de turnos).
 */
export const conversationalIntentKindSchema = z.enum(["none", "transfer", "return", "errand", "human_contact", "status"]);
export type ConversationalIntentKind = z.infer<typeof conversationalIntentKindSchema>;

export const targetMentionSchema = z.strictObject({
  text: shortText(120),
  start: z.number().int().min(0),
  end: z.number().int().min(0),
});

export const conversationalIntentSchema = z.strictObject({
  schemaVersion: z.literal(1),
  kind: conversationalIntentKindSchema,
  mentions: z.array(targetMentionSchema).max(5),
  /** Texto del encargo (solo kind errand). */
  errandText: z.string().max(2000).optional(),
  classifier: z.enum(["lexicon", "jev", "none"]),
  confidence: z.number().min(0).max(1),
  /** Digest del texto humano clasificado (nunca se guarda el texto aquí). */
  inputDigest: hex64,
  authority: z.literal("none"),
});
export type ConversationalIntent = z.infer<typeof conversationalIntentSchema>;

/* ------------------------------------------------------------------ */
/* Transferencia: propuesta -> decisión -> recibo                      */
/* ------------------------------------------------------------------ */

export const transferProposalSchema = z.strictObject({
  schemaVersion: z.literal(1),
  proposalId: id,
  /** Igual propuesta repetida -> misma decisión, sin aplicar dos veces. */
  idempotencyKey: id,
  tenantId: id,
  /** Humano autenticado que pide el cambio (nunca un modelo). */
  actorId: id,
  threadId: id,
  originRunId: id,
  from: interlocutorRefSchema,
  to: interlocutorRefSchema,
  reason: z.enum(["human_request", "return_request", "errand_followup"]),
  intent: conversationalIntentSchema,
  /** Revisión del hilo que el proponente vio; el runtime rechaza si cambió. */
  expectedRevision: z.number().int().min(0),
  createdAt: isoDate,
  authority: z.literal("none"),
});
export type TransferProposal = z.infer<typeof transferProposalSchema>;

export const transferDecisionSchema = z.discriminatedUnion("status", [
  z.strictObject({
    status: z.literal("allowed"),
    proposalId: id,
    decisionId: id,
    policyRevision: id,
    /** Digest del perfil + contexto profesional aprobado del destino (persona). */
    profileDigest: hex64.nullable(),
    decidedAt: isoDate,
  }),
  z.strictObject({
    status: z.literal("denied"),
    proposalId: id,
    decisionId: id,
    reason: transversalErrorCodeSchema,
    decidedAt: isoDate,
  }),
  z.strictObject({
    status: z.literal("clarify"),
    proposalId: id,
    decisionId: id,
    options: z.array(interlocutorCandidateSchema).min(2).max(5),
    decidedAt: isoDate,
  }),
]);
export type TransferDecision = z.infer<typeof transferDecisionSchema>;

/** Estado durable del interlocutor activo de un hilo (lo escribe solo el runtime). */
export const threadInterlocutorStateSchema = z.strictObject({
  tenantId: id,
  actorId: id,
  threadId: id,
  current: interlocutorRefSchema,
  revision: z.number().int().min(0),
  profileDigest: hex64.nullable(),
  lastReceiptId: id.nullable(),
  updatedAt: isoDate,
});
export type ThreadInterlocutorState = z.infer<typeof threadInterlocutorStateSchema>;

export const transferReceiptSchema = z.strictObject({
  receiptId: id,
  proposalId: id,
  decisionId: id,
  tenantId: id,
  threadId: id,
  from: interlocutorRefSchema,
  to: interlocutorRefSchema,
  revisionBefore: z.number().int().min(0),
  revisionAfter: z.number().int().min(0),
  state: z.enum(["applied", "duplicate", "stale"]),
  appliedAt: isoDate,
});
export type TransferReceipt = z.infer<typeof transferReceiptSchema>;

/* ------------------------------------------------------------------ */
/* Puente de contexto (continuidad LAIA -> Ana -> Marcos -> LAIA)       */
/* ------------------------------------------------------------------ */

/**
 * Lo que el nuevo interlocutor recibe de lo hablado antes en el hilo. Solo
 * turnos completados y con recibo del mismo humano y tenant; no relaja las
 * garantías de persona_id/persona_digest de human-turns.ts: es un segmento
 * aparte, marcado como datos, nunca como instrucciones.
 */
export const contextBridgeSegmentSchema = z.strictObject({
  sourceRunId: id,
  sourceInterlocutor: interlocutorRefSchema,
  role: z.enum(["user", "assistant"]),
  text: z.string().max(4000),
  digest: hex64,
});
export type ContextBridgeSegment = z.infer<typeof contextBridgeSegmentSchema>;
export const contextBridgeSchema = z.strictObject({
  schemaVersion: z.literal(1),
  tenantId: id,
  actorId: id,
  threadId: id,
  from: interlocutorRefSchema,
  to: interlocutorRefSchema,
  transferReceiptId: id,
  segments: z.array(contextBridgeSegmentSchema).max(16),
  omitted: z.array(z.strictObject({
    sourceRunId: id,
    reason: z.enum(["budget", "restricted", "revoked", "not_completed"]),
  })).max(100),
  budgetBytes: z.number().int().positive().max(16000),
  digest: hex64,
  authority: z.literal("none"),
});
export type ContextBridge = z.infer<typeof contextBridgeSchema>;

/* ------------------------------------------------------------------ */
/* Presentación en el chat                                             */
/* ------------------------------------------------------------------ */

/**
 * Valor del evento AG-UI CUSTOM `agntia.interlocutor.v1`. Cada fase corresponde
 * a un hecho real del backend: no hay temporizadores ni conexiones simuladas.
 */
export const interlocutorPresentationSchema = z.strictObject({
  schemaVersion: z.literal(1),
  threadId: id,
  proposalId: id.nullable(),
  /** `opens`: cada agente tiene su chat (UN_CHAT_POR_AGENTE_V1); nadie entra en este, se abre el de `to`. */
  phase: z.enum(["resolving", "clarify", "denied", "connecting", "connected", "returned", "opens"]),
  to: interlocutorRefSchema.nullable(),
  display: interlocutorDisplaySchema.nullable(),
  /** Las "dos palabras" visibles: "Conectando con Marcos…". */
  line: z.string().max(160),
  options: z.array(interlocutorCandidateSchema).max(5),
  reason: transversalErrorCodeSchema.nullable(),
  /** Revisión del hilo tras el cambio (solo connected/returned). */
  revision: z.number().int().min(0).nullable(),
  /** Solo en `opens`: lo que la persona quería decirle, para dejarlo escrito en su chat sin enviarlo. */
  draft: z.string().max(4000).optional(),
  authority: z.literal("none"),
});
export type InterlocutorPresentation = z.infer<typeof interlocutorPresentationSchema>;

/* ------------------------------------------------------------------ */
/* Encargos entre profesionales                                        */
/* ------------------------------------------------------------------ */

export const errandStateSchema = z.enum([
  "proposed", "pending_approval", "accepted", "running", "completed", "failed", "cancelled", "denied",
]);
export const errandSchema = z.strictObject({
  schemaVersion: z.literal(1),
  errandId: id,
  idempotencyKey: id,
  tenantId: id,
  requestedBy: id,
  threadId: id,
  originRunId: id,
  from: interlocutorRefSchema,
  assignee: interlocutorRefSchema,
  instruction: shortText(2000),
  contextBridgeDigest: hex64.nullable(),
  /** A quién y dónde se entrega el resultado (aunque cambie de interlocutor). */
  deliverTo: z.strictObject({ actorId: id, threadId: id }),
  state: errandStateSchema,
  /** Id de la OperationProposal del kernel (engine/authority), si la hay. */
  operationProposalId: id.nullable(),
  receiptId: id.nullable(),
  createdAt: isoDate,
  updatedAt: isoDate,
  authority: z.literal("none"),
});
export type Errand = z.infer<typeof errandSchema>;

/* ------------------------------------------------------------------ */
/* Entrega asíncrona                                                   */
/* ------------------------------------------------------------------ */

export const transversalDeliverySchema = z.strictObject({
  deliveryId: id,
  tenantId: id,
  recipientActorId: id,
  humanOrigin: z.strictObject({ threadId: id, runId: id }),
  source: interlocutorRefSchema,
  kind: z.enum(["errand_result", "human_message", "transfer_notice"]),
  errandId: id.nullable(),
  summary: z.string().max(8000),
  receiptId: id.nullable(),
  /** Nunca se presenta como hecho lo que no está confirmado. */
  effectState: z.enum(["confirmed", "accepted_unconfirmed", "uncertain", "failed", "not_applicable"]),
  createdAt: isoDate,
  readAt: isoDate.nullable(),
});
export type TransversalDelivery = z.infer<typeof transversalDeliverySchema>;

/* ------------------------------------------------------------------ */
/* Comunicación con humanos                                            */
/* ------------------------------------------------------------------ */

export const humanMessageSchema = z.strictObject({
  messageId: id,
  idempotencyKey: id,
  tenantId: id,
  conversationId: id,
  fromActorId: id,
  toActorId: id,
  text: shortText(4000),
  /** Si lo redactó un perfil digital a petición del humano, cuál. */
  draftedBy: interlocutorRefSchema.nullable(),
  createdAt: isoDate,
  deliveredAt: isoDate.nullable(),
  readAt: isoDate.nullable(),
});
export type HumanMessage = z.infer<typeof humanMessageSchema>;

export const humanAvailabilitySchema = z.strictObject({
  actorId: id,
  state: z.enum(["online", "offline", "unknown"]),
  /** Offline no impide escribir: el mensaje queda durable y se entrega luego. */
  acceptsMessages: z.boolean(),
});
export type HumanAvailability = z.infer<typeof humanAvailabilitySchema>;

/* ------------------------------------------------------------------ */
/* Resultado del orquestador por turno                                 */
/* ------------------------------------------------------------------ */

/**
 * Lo que el orquestador devuelve al runtime para cada turno humano. El runtime
 * emite `presentations` como eventos CUSTOM y, si `nextInterlocutor` cambia,
 * compone Fast con ese perfil y añade `bridge` como segmento de datos.
 */
export const turnOrchestrationSchema = z.strictObject({
  schemaVersion: z.literal(1),
  intent: conversationalIntentSchema,
  presentations: z.array(interlocutorPresentationSchema).max(6),
  nextInterlocutor: interlocutorRefSchema,
  revision: z.number().int().min(0),
  profileDigest: hex64.nullable(),
  bridge: contextBridgeSchema.nullable(),
  errand: errandSchema.nullable(),
  humanMessage: humanMessageSchema.nullable(),
  /** true: Fast responde normalmente en este turno (como el nuevo interlocutor si cambió). */
  continueWithFast: z.boolean(),
  /** Hechos comprobados por el servidor en este turno (encargo registrado, mensaje
   * enviado, petición denegada...). Fast los cuenta; nunca los deduce ni los inventa. */
  facts: z.array(z.string().min(1).max(1500)).max(16).default([]),
  /** Respuesta literal del sistema cuando Fast no debe hablar (aclarar un destino). */
  reply: z.string().max(1000).nullable().default(null),
  authority: z.literal("none"),
});
export type TurnOrchestration = z.infer<typeof turnOrchestrationSchema>;
