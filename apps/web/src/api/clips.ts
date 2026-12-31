// Pide al servidor los clips de sonido: la lista, subir, cambiar, borrar y traer el sonido. Lo usan la mesa de DJ y cualquier otra app.
//
// CLIPS_V1 - se guardan en el servidor, no en este aparato. En El Mundo salen también los que el fundador ha compartido.
import { apiFetch, captureSession } from "./client";

export interface Clip { id: string; nombre: string; tipo: string; tamano: number; at: string; mio: boolean; compartido: boolean; /** Sale sola entre las canciones de la mesa. */ cancion: boolean; estilo: string; /** Suena la copia limpia. */ limpio: boolean }
export const leeClips = () => apiFetch<{ clips: Clip[]; /** El servidor sabe limpiar sonidos. */ limpia: boolean; /** Puede compartirlos con El Mundo. */ comparte: boolean }>("/api/clips");
export const cambiaClip = (id: string, x: Partial<Pick<Clip, "nombre" | "compartido" | "cancion" | "estilo" | "limpio">>) => apiFetch<Clip>(`/api/clips/${encodeURIComponent(id)}`, { method: "PATCH", body: x });
export const borraClip = (id: string) => apiFetch(`/api/clips/${encodeURIComponent(id)}`, { method: "DELETE" });
/** Un archivo entero, que `apiFetch` no lleva: con la sesión de siempre y contando lo que falla. */
async function pide(ruta: string, init: RequestInit = {}): Promise<Response> {
  const { session, assertCurrent } = captureSession(); if (!session) throw new Error("No hay sesión activa");
  const r = await fetch(ruta, { ...init, headers: { authorization: `Bearer ${session.token}`, ...(session.tenantId ? { "x-tenant-id": session.tenantId } : {}) } }).catch(() => { throw new Error("Sin conexión con el servidor"); }); assertCurrent();
  if (!r.ok) { const v = await r.json().catch(() => null) as { error?: unknown } | null; throw new Error(typeof v?.error === "string" ? v.error : "No se ha podido. Prueba otra vez."); }
  return r;
}
export async function subeClip(f: File, compartir: boolean, cancion: boolean): Promise<Clip> { const van = new FormData(); van.append("file", f); if (cancion) van.append("cancion", "1"); if (compartir) van.append("compartir", "1"); return await (await pide("/api/clips", { method: "POST", body: van })).json() as Clip; }
/** Cuánto dura, sin subirlo. Cero si el aparato no lo sabe. */
export const duraDe = (f: Blob) => new Promise<number>((ya) => { const url = URL.createObjectURL(f), a = new Audio(), di = (n: number) => { URL.revokeObjectURL(url); ya(Number.isFinite(n) ? n : 0); }; a.preload = "metadata"; a.onloadedmetadata = () => di(a.duration); a.onerror = () => di(0); a.src = url; });
const EXT: Record<string, string> = { "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/wav": "wav", "audio/ogg": "ogg" };
/** El sonido, como un archivo: sirve para un plato, para `decodeAudioData` o para descargarlo. */
export async function sonidoDe(c: Clip): Promise<File> { return new File([await (await pide(`/api/clips/${encodeURIComponent(c.id)}/sonido`)).blob()], `${c.nombre}.${EXT[c.limpio ? "audio/mpeg" : c.tipo] ?? "mp3"}`, { type: c.limpio ? "audio/mpeg" : c.tipo }); }
