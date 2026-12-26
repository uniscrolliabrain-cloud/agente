// MEMORIA_A_LA_VISTA_V1 - lo que los agentes recuerdan de quien ha entrado.
import { apiFetch } from "./client";

export interface Note { id: string; revision: number; title: string; text: string; at: string; sure: boolean; pinned: boolean }
const path = (id = "") => `/api/cognition-v2/notes${id && `/${encodeURIComponent(id)}`}`;
export const readNotes = (text: string, signal?: AbortSignal) => apiFetch<{ notes: Note[] }>(`${path()}?texto=${encodeURIComponent(text)}`, { signal });
export const changeNote = (note: Note, change: { text?: string; pinned?: boolean }) => apiFetch<{ note: Note }>(path(note.id), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ revision: note.revision, ...change }) });
export const forgetNote = (note: Note) => apiFetch<{ forgotten: true }>(path(note.id), { method: "DELETE" });
