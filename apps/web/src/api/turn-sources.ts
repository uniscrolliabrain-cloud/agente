// FUENTES_DE_LA_RESPUESTA_V1 - en qué documentos y notas se apoya cada respuesta de una conversación.
import { apiFetch } from "./client";

export interface TurnSource { kind: "documento" | "nota"; title: string; at: string; drive?: string }
export interface Opinion { good: boolean; comment?: string }
export interface TurnSources { messageId: string; sources: TurnSource[]; opinion?: Opinion }
export const readTurnSources = (thread: string, signal?: AbortSignal) =>
  apiFetch<{ turns: TurnSources[] }>(`/api/cognition-v2/sources?thread=${encodeURIComponent(thread)}`, { signal });
/** PULGARES_QUE_ENSENAN_V1 - qué le pareció la respuesta a ese mensaje. */
export const giveOpinion = (messageId: string, opinion: Opinion) => apiFetch<{ saved: true }>(`/api/cognition-v2/turns/${encodeURIComponent(messageId)}/opinion`, { method: "PUT", body: opinion });
