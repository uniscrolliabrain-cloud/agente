// EFFECT_RECEIPT_V1 (Gate 5) - recibo de efecto separado de la aceptacion.
//
// Una propuesta aceptada, un recibo de aceptacion o la palabra del modelo no
// prueban que un efecto externo ocurrio. `confirmed` exige evidencia positiva;
// un timeout o una respuesta dudosa queda como `unknown`; un borrador local sin
// efecto externo queda como `not_applicable`.
import { z } from "zod";

const id = z.string().min(1).max(200);
const text = (max: number) => z.string().min(1).max(max);
const at = z.string().datetime({ offset: true });

export const effectEvidenceSchema = z.strictObject({
  /** Positiva: prueba de que el efecto se aplico o se confirmo de vuelta. */
  kind: z.enum(["provider_identifier", "resource_version", "delivery_confirmation", "post_read", "signed_result", "commit_receipt",
    /** Terminal: prueba de que el efecto no se aplico. */
    "terminal_rejection", "precondition_rejected"]),
  source: text(200),
  ref: text(500),
  observedAt: at,
  verification: text(200).optional(),
});
export type EffectEvidence = z.infer<typeof effectEvidenceSchema>;

const POSITIVE = new Set<EffectEvidence["kind"]>(["provider_identifier", "resource_version", "delivery_confirmation", "post_read", "signed_result", "commit_receipt"]);
const TERMINAL = new Set<EffectEvidence["kind"]>(["terminal_rejection", "precondition_rejected"]);
export const isPositiveEffectEvidence = (evidence: EffectEvidence) => POSITIVE.has(evidence.kind);
export const isTerminalEffectEvidence = (evidence: EffectEvidence) => TERMINAL.has(evidence.kind);

export const effectReceiptSchema = z.strictObject({
  schemaVersion: z.literal("1.0"),
  contractVersion: z.literal(1),
  id,
  tenantId: id,
  decisionId: id.optional(),
  attemptId: id,
  operation: text(220),
  operationId: id.optional(),
  /** Verdadero si la operacion puede cambiar algo fuera del sistema local. */
  externalEffect: z.boolean(),
  status: z.enum(["confirmed", "failed", "unknown", "not_applicable"]),
  evidence: z.array(effectEvidenceSchema).max(30).default([]),
  reason: text(500).optional(),
  recordedAt: at,
}).superRefine((receipt, ctx) => {
  if (receipt.status === "confirmed" && !receipt.evidence.some(isPositiveEffectEvidence))
    ctx.addIssue({ code: "custom", path: ["evidence"], message: "confirmed exige evidencia positiva del efecto" });
  if (receipt.status === "failed" && !receipt.evidence.some(isTerminalEffectEvidence))
    ctx.addIssue({ code: "custom", path: ["evidence"], message: "failed exige evidencia terminal; sin ella el estado es unknown" });
  if (receipt.status === "not_applicable" && receipt.externalEffect)
    ctx.addIssue({ code: "custom", path: ["status"], message: "un efecto externo no puede declararse not_applicable" });
  if (receipt.status === "not_applicable" && receipt.evidence.length > 0)
    ctx.addIssue({ code: "custom", path: ["evidence"], message: "not_applicable no lleva evidencia de efecto" });
});
export type EffectReceipt = z.infer<typeof effectReceiptSchema>;

export interface EffectAttemptOutcome {
  id: string;
  tenantId: string;
  decisionId?: string;
  attemptId: string;
  operation: string;
  operationId?: string;
  externalEffect: boolean;
  draftOnly?: boolean;
  /** Resultado declarado por el ejecutor: success/done/confirmed/timeout/failed... */
  outcome: string;
  evidence?: EffectEvidence[];
  reason?: string;
  recordedAt: string;
}

/** Convierte el resultado crudo de un intento en recibo validado. Nunca
 * convierte una aceptacion o un timeout en efecto confirmado sin evidencia. */
export function deriveEffectReceipt(input: EffectAttemptOutcome): EffectReceipt {
  const evidence = input.evidence ?? [];
  const positive = evidence.some(isPositiveEffectEvidence);
  const terminal = evidence.some(isTerminalEffectEvidence);
  const outcome = input.outcome.trim().toLowerCase();
  const declaredSuccess = ["success", "succeeded", "done", "confirmed", "completed"].includes(outcome);
  const declaredFailure = ["failed", "rejected", "cancelled", "canceled", "precondition_failed"].includes(outcome);
  const uncertain = ["timeout", "outcome_unknown", "unknown", "uncertain", "pending", "accepted"].includes(outcome);
  let status: EffectReceipt["status"];
  let reason = input.reason;
  if (input.draftOnly || (!input.externalEffect && outcome === "draft")) {
    status = "not_applicable";
    reason ??= "draft_only";
  } else if (positive) {
    status = "confirmed";
  } else if (terminal && declaredFailure) {
    status = "failed";
  } else if (declaredSuccess) {
    // El ejecutor dijo "hecho" pero no aporto prueba positiva: no se confirma.
    status = "unknown";
    reason ??= "success_without_positive_evidence";
  } else if (declaredFailure) {
    // Fallo sin prueba terminal: pudo aplicarse antes de caer.
    status = "unknown";
    reason ??= "failure_without_terminal_evidence";
  } else if (uncertain || !outcome) {
    status = "unknown";
    reason ??= "outcome_not_established";
  } else {
    status = "unknown";
    reason ??= "unclassified_outcome";
  }
  return effectReceiptSchema.parse({
    schemaVersion: "1.0", contractVersion: 1, id: input.id, tenantId: input.tenantId,
    ...(input.decisionId ? { decisionId: input.decisionId } : {}), attemptId: input.attemptId,
    operation: input.operation, ...(input.operationId ? { operationId: input.operationId } : {}),
    externalEffect: input.externalEffect, status,
    ...(status === "not_applicable" ? {} : { evidence }),
    ...(reason ? { reason } : {}), recordedAt: input.recordedAt,
  });
}
