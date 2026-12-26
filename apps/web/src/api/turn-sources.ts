// FUENTES_DE_LA_RESPUESTA_V1 - en qué documentos y notas se apoya cada respuesta de una conversación.
import { apiFetch } from "./client";

export interface TurnSource { kind: "documento" | "nota"; title: string; at: string; drive?: string }
export interface TurnSources { messageId: string; sources: TurnSource[] }
export const readTurnSources = (thread: string, signal?: AbortSignal) =>
  apiFetch<{ turns: TurnSources[] }>(`/api/cognition-v2/sources?thread=${encodeURIComponent(thread)}`, { signal });
