// MEDIATECA_V1 - cliente de la mediateca y del buscador del patrimonio.
import { apiFetch, captureSession, handleUnauthorized } from "./client";
import { txt, txtDato } from "../i18n";

export const COLLECTIONS = [
  { id: "videos", label: txt("Vídeos") },
  { id: "reels", label: "Reels" },
  { id: "fotos", label: txt("Fotos") },
  { id: "marca", label: txt("Marca") },
  { id: "audio", label: txt("Audio") },
  { id: "documentos", label: txt("Documentos") },
  { id: "otros", label: txt("Otros") },
] as const;
export type Collection = (typeof COLLECTIONS)[number]["id"];

export interface MediaItem {
  id: string;
  fileId: string;
  collection: Collection;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  name: string;
  mimeType: string;
  size: number;
  url: string;
  /** Solo en documentos: si los profesionales pueden leer su texto. */
  readable?: boolean;
  processing?: { status: "requested" | "not_configured" | "dispatch_failed" | "too_long" | "accepted" | "pending_approval" | "denied" | "ready" | "silent" | "failed"; taskId?: string };
}

export function listMedia(signal?: AbortSignal): Promise<{ items: MediaItem[] }> {
  return apiFetch("/api/mediateca", { signal });
}

export const readMedia = (id: string, signal?: AbortSignal) => apiFetch<MediaItem>(`/api/mediateca/${encodeURIComponent(id)}`, { signal });
/** Leer grabaciones con Gemini: si se puede, si está encendido y si esta persona puede cambiarlo. */
export interface CaptureState { available: boolean; active: boolean; can: boolean }
export const readCapture = (signal?: AbortSignal) => apiFetch<CaptureState>("/api/mediateca/captura", { signal });
export const setCapture = (active: boolean) => apiFetch<CaptureState>("/api/mediateca/captura", { method: "PUT", body: { active } });
/** Cómo va la lectura de una grabación, dicho para una persona. */
export const READING: Partial<Record<NonNullable<MediaItem["processing"]>["status"], string>> = {
  requested: txt("Pendiente de leer"), accepted: txt("Juan la está leyendo"), pending_approval: txt("Espera tu visto bueno en Aprobaciones"), ready: txt("Tu equipo ya la ha leído"),
  silent: txt("No se entiende nada en ella"), failed: txt("No se pudo leer"), dispatch_failed: txt("No se pudo leer"), denied: txt("No se pudo leer"),
  too_long: txt("Es demasiado larga para leerla"), not_configured: txt("Solo guardada"),
};

export function updateMedia(id: string, patch: Partial<Pick<MediaItem, "collection" | "title" | "description" | "tags">>): Promise<MediaItem> {
  return apiFetch(`/api/mediateca/${encodeURIComponent(id)}`, { method: "PATCH", body: patch });
}

/** Subida con progreso. La colección es opcional: si no se indica, se deduce del tipo. */
export function uploadMedia(file: File, collection: Collection | undefined, onProgress: (pct: number) => void, metadata?: { title?: string; tags?: string[]; processKnowledge?: boolean }): Promise<MediaItem> {
  const { session, isCurrent, assertCurrent } = captureSession();
  if (!session) return Promise.reject(new Error(txt("No hay sesión activa")));
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/mediateca");
    xhr.setRequestHeader("Authorization", `Bearer ${session.token}`);
    if (session.tenantId) xhr.setRequestHeader("X-Tenant-Id", session.tenantId);
    xhr.upload.onprogress = (e) => { if (isCurrent() && e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      try { assertCurrent(); } catch (error) { reject(error); return; }
      if (xhr.status === 401) { handleUnauthorized(); reject(new Error(txt("Sesión expirada"))); return; }
      let body: unknown;
      try { body = JSON.parse(xhr.responseText); } catch { /* sin cuerpo */ }
      if (xhr.status >= 200 && xhr.status < 300 && body && typeof body === "object") { resolve(body as MediaItem); return; }
      const message = (body as { error?: unknown } | undefined)?.error;
      reject(new Error(typeof message === "string" ? txtDato(message) : txt("No se ha podido subir el archivo")));
    };
    xhr.onerror = () => reject(new Error(txt("Sin conexión con el servidor")));
    const form = new FormData();
    form.append("file", file);
    if (collection) form.append("collection", collection);
    if (metadata?.title) form.append("title", metadata.title);
    if (metadata?.tags?.length) form.append("tags", metadata.tags.join(","));
    if (metadata?.processKnowledge) form.append("processKnowledge", "true");
    xhr.send(form);
  });
}

export interface SearchHit {
  id: string;
  kind: "archivo" | "chat" | "medio";
  project: string;
  path: string;
  title: string;
  heading: string;
  snippet: string;
  score: number;
}

export function searchAll(q: string, signal?: AbortSignal): Promise<{ results: SearchHit[]; indexed: boolean; documents?: number; builtAt?: string }> {
  return apiFetch(`/api/buscador?q=${encodeURIComponent(q)}&limite=20`, { signal });
}
