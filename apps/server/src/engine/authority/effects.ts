// EFECTO_OPERACION_V1 - una sola respuesta a «¿se hizo?». No guarda nada: junta la decisión, la tarea y las reservas del efecto,
// y se fía de las reservas. Aceptado no es confirmado, y dos pruebas que se contradicen dan «incierto».
import { businessEffectState } from "../cognition/v2/business-receipts.ts";

export type EffectStage = "pending_approval" | "denied" | "approved" | "started" | "accepted_unconfirmed" | "confirmed" | "partial"
  | "no_effect" | "uncertain" | "reconciled_executed" | "reconciled_not_executed";
export interface EffectClaim { id: string; stepId?: string; capabilityId?: string; status: string; outcome?: string | null; fence?: number; attemptId?: string }
export interface Reconciliation { id: string; outcome: "executed" | "not_executed"; by: string; at: string; note?: string }
interface EffectTask { status: string; attempts?: number; state?: Record<string, unknown> }
const DONE = new Set(["succeeded", "failed", "cancelled"]);

/** Las reservas que una persona tiene que aclarar: ni confirmadas ni declaradas sin efecto. */
export const openClaims = (claims: readonly EffectClaim[]) =>
  claims.filter((c) => !["adapter_confirmed", "no_effect_declared"].includes(businessEffectState(c.status, c.outcome)));

export function effectStage(decision: { status: string; releasedAt?: string | null }, task: EffectTask | null, claims: readonly EffectClaim[], reconciled?: Reconciliation | null): EffectStage {
  if (decision.status === "denied") return "denied";
  if (decision.status !== "accepted") return "pending_approval";
  if (decision.releasedAt === null) return "approved";
  if (reconciled) return reconciled.outcome === "executed" ? "reconciled_executed" : "reconciled_not_executed";
  if (!task) return "uncertain";
  const states = claims.map((c) => businessEffectState(c.status, c.outcome)), over = DONE.has(task.status);
  if (states.includes("uncertain") || (over && states.includes("pending"))) return "uncertain";
  if (states.includes("accepted_unconfirmed")) return "accepted_unconfirmed";
  if (!over) return claims.length || task.status === "running" || (task.attempts ?? 0) > 0 ? "started" : "approved";
  if (task.status !== "succeeded")
    return task.state?.reconciliationRequired === true ? "uncertain" : states.includes("adapter_confirmed") ? "partial" : "no_effect";
  const steps = (task.state?.operationOutcome as { steps?: { status: string; claimId?: string }[] } | undefined)?.steps;
  // Una tarea que dice «hecho» sin una reserva que lo respalde no demuestra nada.
  if (!steps) return claims.length && states.every((s) => s === "adapter_confirmed") ? "confirmed" : "uncertain";
  const proven = new Set(claims.filter((_, i) => states[i] === "adapter_confirmed").map((c) => c.id));
  if (steps.some((s) => s.status === "confirmed" && !proven.has(s.claimId ?? ""))) return "uncertain";
  const did = steps.filter((s) => s.status !== "skipped").length;
  return did === 0 ? "no_effect" : did < steps.length ? "partial" : "confirmed";
}

const SAID: Record<EffectStage, string> = {
  pending_approval: "Espera a que alguien lo apruebe.", denied: "No se permitió. No se ha hecho nada.",
  approved: "Está aprobado y todavía no ha empezado.", started: "Está en marcha.",
  accepted_unconfirmed: "Fuera lo han aceptado, pero falta que lo confirmen.", confirmed: "Está hecho y consta la confirmación.",
  partial: "Se hizo una parte.", no_effect: "No llegó a hacerse.",
  uncertain: "No se sabe si llegó a hacerse. Hay que comprobarlo antes de repetirlo.",
  reconciled_executed: "Una persona comprobó que sí se hizo.", reconciled_not_executed: "Una persona comprobó que no se hizo.",
};
export const saidOf = (stage: EffectStage) => SAID[stage];
/** Lo que viaja en el aviso de fin de una operación. Solo depende de las pruebas, no de lo que alguien aclare después. */
export const outcomeEffect = (stage: EffectStage): "confirmed" | "accepted" | "unknown" | undefined =>
  stage === "confirmed" ? "confirmed" : stage === "accepted_unconfirmed" ? "accepted" : stage === "uncertain" ? "unknown" : undefined;
