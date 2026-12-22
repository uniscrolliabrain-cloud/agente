// FICHA_PROFESIONAL_V1 - cliente de la ficha de cada profesional.
import type { PersonId } from "./agenda";
import { apiFetch } from "./client";

export const STORY_MAX = 8000;
export interface Story { id: string; draft: string; validated: string; validatedAt: string | null; version: number; updatedAt: string }
export type WorkState = "success" | "working" | "failed" | "queued" | "scheduled" | "other";
export interface ProfessionalFile {
  person: PersonId; role: string | null; story: Story;
  /** Lo que quiere conseguir en cada jornada. `day` 0: aún no ha empezado. */
  journey?: { start: string; day: number; resting: boolean; days: { day: number; title: string; text: string }[] } | null;
  procedures: { id: string; name: string; description: string; active: boolean }[];
  work: { id: string; title: string; state: WorkState; at: string }[];
}
const path = (person: PersonId) => `/api/profesionales/${person}`;
export const readProfessional = (person: PersonId, signal?: AbortSignal) => apiFetch<ProfessionalFile>(path(person), { signal });
export const saveStory = (person: PersonId, version: number, text: string) => apiFetch<Story>(`${path(person)}/historia`, { method: "PUT", body: { version, text } });
export const validateStory = (person: PersonId, version: number) => apiFetch<Story>(`${path(person)}/historia/validar`, { method: "POST", body: { version } });
