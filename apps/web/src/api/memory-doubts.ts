// MEMORIA_QUE_MADURA_V1 - cliente de las dudas de memoria: dos notas que no dicen lo mismo.
import { apiFetch } from "./client";

export interface MemoryDoubt { id: string; before: string; since: string; now: string; at: string }
export const readMemoryDoubts = (thread: string, signal?: AbortSignal) =>
  apiFetch<{ doubts: MemoryDoubt[] }>(`/api/cognition-v2/doubts?conversacion=${encodeURIComponent(thread)}`, { signal });
export const settleMemoryDoubt = (id: string, keeps: "new" | "old") =>
  apiFetch<{ vale: string }>(`/api/cognition-v2/doubts/${encodeURIComponent(id)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keeps }) });
