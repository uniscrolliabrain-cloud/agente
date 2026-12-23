// FICHA_PROFESIONAL_V1 - cliente de la ficha de cada profesional.
import type { PersonId } from "./agenda";
import { apiFetch } from "./client";

export const STORY_MAX = 8000;
export interface Story { id: string; draft: string; validated: string; validatedAt: string | null; version: number; updatedAt: string }
export type WorkState = "success" | "working" | "failed" | "queued" | "scheduled" | "other";
export interface ProfessionalFile {
  person: PersonId; role: string | null; talk?: string | null; story: Story;
  /** Lo previsto para hoy en la agenda. */
  plan?: { id: string; time: string; title: string; done: boolean }[];
  /** Lo que quiere conseguir en cada jornada. `day` 0: aún no ha empezado. */
  journey?: { start: string; day: number; days: { day: number; title: string; text: string }[] } | null;
  /** Lo que le has contado en Mi Empresa y toca a su trabajo. Vacío: falta por contar. */
  company?: { id: string; title: string; known: string }[] | null;
  procedures: { id: string; name: string; description: string; active: boolean }[];
  work: { id: string; title: string; state: WorkState; at: string }[];
  /** Informes de sus sprints: hoy arriba o, si hoy aún no hay, la última jornada. */
  reports?: { day: string; today: boolean; items: ReportSummary[] };
}
export interface ReportSummary { id: string; day: string; title: string; summary: string; proposals: string[]; missing: string[]; reviewed: boolean }
export interface ReportFull extends ReportSummary {
  hallazgos: string[]; entregables: { nombre: string; contenido: string }[]; origin: "sprint" | "vivido";
}
export interface TeamToday { day: string; team: { person: PersonId; talk: string | null; procedures: string[]; planned: number; done: number; next: { time: string; title: string } | null;
  journey: { start: string; day: number; of: number; title: string | null } | null }[] }
export const readTeamToday = (signal?: AbortSignal) => apiFetch<TeamToday>("/api/profesionales", { signal });
const path = (person: PersonId) => `/api/profesionales/${person}`;
export const readProfessional = (person: PersonId, signal?: AbortSignal) => apiFetch<ProfessionalFile>(path(person), { signal });
export const readReport = (person: PersonId, id: string, signal?: AbortSignal) => apiFetch<ReportFull>(`${path(person)}/informes/${encodeURIComponent(id)}`, { signal });
export const saveStory = (person: PersonId, version: number, text: string) => apiFetch<Story>(`${path(person)}/historia`, { method: "PUT", body: { version, text } });
export const validateStory = (person: PersonId, version: number) => apiFetch<Story>(`${path(person)}/historia/validar`, { method: "POST", body: { version } });
