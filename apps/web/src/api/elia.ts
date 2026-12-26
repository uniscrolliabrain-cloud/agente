// ELIA_V1 - hablar con Elia y ver o borrar lo que recuerda.
import { apiFetch } from "./client";

export interface Linea { id: string; de: "persona" | "elia"; texto: string; at: string; aviso?: "peligro" | "limite" }
export interface Recuerdo { id: string; texto: string; at: string }
export const readElia = (signal?: AbortSignal) => apiFetch<{ lineas: Linea[]; despierta: boolean }>("/api/elia", { signal });
export const wakeElia = () => apiFetch<{ ok: boolean }>("/api/elia/despertar", { method: "POST", body: {} });
export const tellElia = (texto: string, signal?: AbortSignal) => apiFetch<{ lineas: Linea[]; recuerdo: boolean }>("/api/elia", { method: "POST", body: { texto }, signal });
export const clearElia = () => apiFetch<{ ok: boolean }>("/api/elia", { method: "DELETE" });
export const readEliaMemories = () => apiFetch<{ recuerdos: Recuerdo[] }>("/api/elia/recuerdos");
export const forgetEliaMemory = (id: string) => apiFetch<{ ok: boolean }>(`/api/elia/recuerdos/${encodeURIComponent(id)}`, { method: "DELETE" });
