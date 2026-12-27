// AGENDA_V1 - cliente de la agenda del equipo.
import { apiFetch } from "./client";

export type PersonId = "laia" | "marcos" | "carla" | "ana-publicista" | "pedro" | "antonio" | "juan" | "lucas" | "yo";
export type Priority = "baja" | "media" | "alta";
export type Repeat = "no" | "laborables" | "semanal";
export interface AgendaDraft {
  id: string; person: PersonId; title: string; date: string; time: string; minutes: number;
  category: string; priority: Priority; repeat: Repeat; notes?: string;
  /** A esa hora se despierta al agente; `minutes` es su tope. */ despierta?: boolean; zona?: string;
}
/** Una vez que se despertó a un agente. `guardado` lo apunta GitHub, no el agente. */
export interface Despertar { id: string; tarea: string; dia: string; estado: "despierto" | "terminado" | "tiempo" | "fallo" | "parado"; desde: string; hasta: string; fin?: string; turnos: number; guardado: { repo: string; rama: string; archivo: string; commit: string }[]; motivo?: string; threadId: string }
export interface AgendaItem extends AgendaDraft { /** Lo que dice el plan del sprint. */ about?: string; done: string[]; version: number; createdAt: string; updatedAt: string }
export interface AgendaRoutine { id: string; person: PersonId; title: string; at: string }
export interface AgendaWeek { despertares?: Despertar[]; items: AgendaItem[]; routines: AgendaRoutine[]; /** Con quién se puede hablar: profesional → identidad que conversa. */ available: Partial<Record<PersonId, string>>; /** Quien dirige la empresa: su foto y cuántas ideas tiene preparadas sin poner. */ me?: { photo?: string; ideas: number } }

const one = (id: string) => `/api/agenda/${encodeURIComponent(id)}`;
export const readAgenda = (from: string, to: string, signal?: AbortSignal) => apiFetch<AgendaWeek>(`/api/agenda?desde=${from}&hasta=${to}`, { signal });
export const createAgendaItem = (draft: AgendaDraft) => apiFetch<AgendaItem>("/api/agenda", { method: "POST", body: draft });
export const addPreparedIdeas = () => apiFetch<{ created: number }>("/api/agenda/ideas", { method: "POST" });
export const updateAgendaItem = (id: string, version: number, patch: Partial<Omit<AgendaDraft, "id">>) => apiFetch<AgendaItem>(one(id), { method: "PATCH", body: { version, ...patch } });
export const markAgendaItem = (id: string, version: number, date: string, done: boolean) => apiFetch<AgendaItem>(`${one(id)}/hecha`, { method: "PUT", body: { version, date, done } });
export const wakeNow = (id: string, date: string) => apiFetch<Despertar>(`${one(id)}/despertar`, { method: "POST", body: { date } });
export const removeAgendaItem = (id: string) => apiFetch<{ ok: boolean }>(one(id), { method: "DELETE" });
