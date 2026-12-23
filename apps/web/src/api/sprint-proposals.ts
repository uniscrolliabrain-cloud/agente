// SPRINTS_PROPUESTOS_V1 - cliente de los cambios de plan que propone un profesional.
import type { PersonId } from "./agenda";
import { apiFetch } from "./client";

export interface PlannedSprint { id: string; day: number; time: string; minutes: number; title: string; objective: string; needs: { what: string; from: string }[]; produces: string[]; handoffs: string[]; missing: string }
export interface SprintProposal {
  id: string; person: PersonId; reason: string; start: string; status: "pending" | "saved" | "dismissed" | "replaced" | "undone";
  changes: { before: PlannedSprint | null; after: PlannedSprint | null; affects: string[] }[]; warnings: string[];
}
export type SprintDecision = "guardar" | "descartar" | "deshacer";
export const readSprintProposals = (thread: string, signal?: AbortSignal) =>
  apiFetch<{ proposals: SprintProposal[] }>(`/api/profesionales/propuestas?conversacion=${encodeURIComponent(thread)}`, { signal });
export const decideSprintProposal = (id: string, decision: SprintDecision) => apiFetch<SprintProposal>(`/api/profesionales/propuestas/${encodeURIComponent(id)}/${decision}`, { method: "POST" });
