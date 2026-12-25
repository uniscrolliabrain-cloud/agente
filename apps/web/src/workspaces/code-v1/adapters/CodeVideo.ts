// CODE_VIDEO_V1 - el editor de video visto desde el navegador. Misma sesion y mismas comprobaciones que los terminales.
// El material ligero (copia, onda, tira) va por cookie corta para que <video> y <audio> puedan pedirlo.
import { ApiError, apiFetch, captureSession, handleUnauthorized } from "../../../api/client";
import { planLength, segmentLength, toSource, type TimingSegment } from "./video-timing";

export type PreparedState = "pending" | "ready" | "error";
export interface VideoStripMeta { count: number; cols: number; rows: number; step: number; frame_width: number; frame_height: number }
export interface VideoPrepared { proxy: PreparedState; wave: PreparedState; strip: PreparedState; errors?: Record<string, string>; strip_meta?: VideoStripMeta }
export interface VideoAsset { id: string; name: string; duration: number; has_audio: boolean; has_video: boolean; width?: number; height?: number; prepared?: VideoPrepared }
export interface VideoCut extends TimingSegment { start: number; end: number; audio_id?: string | null; audio_start?: number | null; note?: string }
export interface VideoWord { text: string; start: number; end: number }
export interface VideoSubtitle { id: string; asset_id: string; start: number; end: number; text: string; words?: VideoWord[]; edited?: boolean }
export interface VideoCaptionStyle { template: "clean" | "highlight" | "word"; color: string; size: number; position: "bottom" | "middle" | "top" }
export interface VideoSettings { subtitles?: string; fit?: string; format?: string; voice_enhancement?: string; voice_strength?: number; caption_style?: VideoCaptionStyle; music?: { asset_id: string | null; volume: number; ducking: boolean } }
export interface VideoClip { title: string; start: number; end: number }
export interface VideoOutput { name: string; url: string; srt: string | null; ass?: string | null }
export interface VideoJob { id: string; kind: string; status: "queued" | "running" | "done" | "error"; message: string; mode?: "preview" | "export"; revision?: number; outputs: VideoOutput[]; removed_seconds?: number; cuts?: number; added?: number }
export interface VideoPlan { segments: VideoCut[]; clips?: VideoClip[]; captions?: { start: number; end: number; text: string }[] | null; subtitles?: VideoSubtitle[] | null }
export interface VideoProject { id: string; name: string; revision: number; assets: VideoAsset[]; settings?: VideoSettings; plan: VideoPlan }
export interface VideoActivity { seq: number; at: string; project: string | null; text: string; state: "running" | "done" | "error" }
export interface VideoStep { type: string; at: number; text: string; duration?: number; [key: string]: unknown }
export interface VideoChange {
  id: string; seq?: number; group: string; actor: "agent" | "person"; tool: string; at: string;
  before_revision: number; after_revision: number; steps: VideoStep[];
  before?: { plan: VideoPlan; settings?: VideoSettings }; after?: { plan: VideoPlan; settings?: VideoSettings };
}
export interface VideoChanges { cursor: number; changes: VideoChange[] }
interface Follow { focus: { seq: number; project: string } | null; activity: VideoActivity[] }
export interface VideoList extends Partial<Follow> { enabled: boolean; projects: { id: string; name: string }[] }
export interface VideoLive extends Follow { project: VideoProject; can_undo: boolean; jobs: VideoJob[] }

const ROOT = "/api/code/video";
const ID = /^[a-f0-9]{32}$/;
const call = <T,>(path: string, body?: unknown, method?: string) => apiFetch<T>(ROOT + path, {
  realCode: true, method: method ?? (body === undefined ? "GET" : "POST"), signal: AbortSignal.timeout(20_000), ...(body === undefined ? {} : { body }),
});
export const listVideos = () => call<VideoList>("");
export const createVideo = (name: string) => call<VideoProject>("/projects", { name });
export const readVideo = (id: string) => call<VideoLive>(`/projects/${id}`);
export const renderVideo = (id: string, mode: "preview" | "export") => call<VideoJob>(`/projects/${id}/render`, { mode });
export const undoVideo = (id: string) => call(`/projects/${id}/undo`, {});
export const deleteVideo = (id: string) => call<{ deleted: boolean; id: string }>(`/projects/${id}`, undefined, "DELETE");
export const updateVideo = (id: string, revision: number, patch: { plan?: VideoPlan; settings?: VideoSettings }) =>
  call<VideoProject>(`/projects/${id}`, { revision, ...patch }, "PATCH");
export const readChanges = (id: string, after: number) => call<VideoChanges>(`/projects/${id}/changes?after=${Math.max(0, Math.floor(after))}`);
export const applyVideoChange = (id: string, group: string, revision: number) =>
  call<{ seen: boolean; group: string }>(`/projects/${id}/changes/${encodeURIComponent(group)}/apply`, { revision });
export const undoVideoChange = (id: string, group: string, revision: number, force = false) =>
  call<VideoProject>(`/projects/${id}/changes/${encodeURIComponent(group)}/undo`, { revision, force });
export const captionsVideo = (id: string, language: "es" | "en" | "fr" | "auto" = "es") => call<VideoJob>(`/projects/${id}/captions`, { language });
export const cancelVideo = (id: string) => call<{ requested: boolean; cancelled: string[] }>(`/projects/${id}/cancel`, {});
/** Crea o renueva la cookie de 15 min del material ligero. */
export const mediaSession = () => call<{ expires_in: number; media: string }>("/media-session", {});
/** URL del material ligero: la cookie viaja sola; no lleva cabecera de sesion. */
export function mediaUrl(project: string, asset: string, kind: "proxy" | "wave" | "strip"): string | null {
  return ID.test(project) && ID.test(asset) ? `${ROOT}/media/${project}/${kind}/${asset}` : null;
}

async function raw(path: string, init: RequestInit = {}) {
  const { session, assertCurrent } = captureSession();
  if (!session?.tenantId || session.mode !== "live") throw new ApiError(403, "Sin sesión");
  const response = await fetch(ROOT + path, { ...init, headers: { ...init.headers, Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId }, cache: "no-store", redirect: "error" });
  assertCurrent();
  if (response.status === 401) { handleUnauthorized(); throw new ApiError(401, "Sin sesión"); }
  return response;
}
const outputPath = (output: VideoOutput) => {
  const found = /^\/api(\/projects\/[a-f0-9]{32}\/renders\/[a-f0-9]{32}\/(?:podcast|clip-\d{2})\.mp4)$/.exec(output.url);
  if (!found) throw new ApiError(400, "Vídeo no válido");
  return found[1]!;
};
/** Solo al pulsar Guardar: se baja el archivo final una vez. El reproductor no usa esto. */
export async function downloadOutput(output: VideoOutput, signal?: AbortSignal) {
  const response = await raw(outputPath(output), signal ? { signal } : {});
  if (!response.ok) throw new ApiError(response.status, "video");
  return response.blob();
}

/** Onda del archivo (50 picos por segundo en bytes 0-255). Se pide con la cookie de medios. */
const waves = new Map<string, Promise<Uint8Array | null>>();
export function waveBytes(project: string, asset: string): Promise<Uint8Array | null> {
  const url = mediaUrl(project, asset, "wave");
  if (!url) return Promise.resolve(null);
  let found = waves.get(url);
  if (!found) {
    found = fetch(url, { credentials: "same-origin", cache: "default", redirect: "error" })
      .then(async (response) => response.ok ? new Uint8Array(await response.arrayBuffer()) : null).catch(() => null);
    waves.set(url, found);
    if (waves.size > 80) { const first = waves.keys().next().value; if (first) waves.delete(first); }
  }
  return found;
}

const frames = new Map<string, Promise<string | null>>();
let frameLine: Promise<unknown> = Promise.resolve();
/** Fotogramas de uno en uno: cada uno arranca un proceso en el servidor. */
export function frameUrl(project: string, asset: string, second: number) {
  const path = `/projects/${project}/assets/${asset}/frames/${(Math.round(second * 2) / 2).toFixed(1)}`;
  let found = frames.get(path);
  if (!found) {
    found = frameLine.then(async () => { const response = await raw(path); return response.ok ? URL.createObjectURL(await response.blob()) : null; }).catch(() => null);
    frameLine = found;
    if (frames.size > 300) { for (const old of frames.values()) void old.then((url) => url && URL.revokeObjectURL(url)); frames.clear(); }
    frames.set(path, found);
    void found.then((url) => { if (!url) frames.delete(path); });
  }
  return found;
}

export interface UploadPort { start: (name: string, size: number) => Promise<{ id: string; received: number; piece: number }>; state: (id: string) => Promise<{ received: number }>; send: (id: string, offset: number, piece: Blob) => Promise<{ received: number; asset?: VideoAsset }> }
export const uploadPort = (project: string): UploadPort => ({
  start: (name, size) => call(`/projects/${project}/uploads`, { name, size }),
  state: (id) => call(`/projects/${project}/uploads/${id}`),
  async send(id, offset, piece) {
    const response = await raw(`/projects/${project}/uploads/${id}/${offset}`, { method: "PUT", body: piece, headers: { "Content-Type": "application/octet-stream" }, signal: AbortSignal.timeout(180_000) });
    const value = await response.json().catch(() => ({})) as { received: number; asset?: VideoAsset; error?: string; detail?: string };
    if (!response.ok) throw new ApiError(response.status, value.detail ?? value.error ?? "upload");
    return value;
  },
});
export interface UploadResume { id: string; received: number }
/** Sube por trozos. Si se corta la red, pregunta por donde iba y sigue desde ahi. Con `resume` continua una subida empezada antes de recargar. */
export async function uploadVideo(port: UploadPort, file: File, onProgress: (part: number) => void, pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)), resume?: UploadResume, onId?: (id: string) => void) {
  let id: string, piece: number, at: number;
  if (resume) {
    id = resume.id; piece = 8 * 1024 * 1024;
    at = Math.min(Math.max(0, Math.floor(resume.received)), file.size);
    onId?.(id);
    onProgress(file.size ? at / file.size : 0);
  } else {
    const started = await port.start(file.name, file.size);
    id = started.id; piece = started.piece; at = 0;
    onId?.(id);
  }
  let failures = 0;
  for (;;) {
    if (at >= file.size && !resume) return undefined;
    try {
      const sent = await port.send(id, at, file.slice(at, at + piece));
      failures = 0;
      at = sent.received;
      onProgress(at / file.size);
      if (sent.asset) return sent.asset;
      if (at >= file.size) return undefined;
    } catch (error) {
      const definite = error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 409 && error.status !== 408 && error.status !== 429;
      if (definite || ++failures > 6) throw error;
      await pause(Math.min(1000 * 2 ** (failures - 1), 15_000));
      at = await port.state(id).then((value) => value.received, () => at);
    }
  }
}

/** Subida en curso recordada en el navegador (paso 5): montaje, id, nombre, tamaño y fecha. */
export interface SavedUpload { project: string; upload: string; name: string; size: number; date: number }
export function readSavedUpload(): SavedUpload | null {
  try {
    const value = JSON.parse(localStorage.getItem("agntia-code.video.upload.v1") ?? "null") as Partial<SavedUpload> | null;
    if (value && ID.test(String(value.project)) && ID.test(String(value.upload)) && typeof value.name === "string" && typeof value.size === "number" && typeof value.date === "number") {
      if (Date.now() - value.date < 7 * 24 * 3600_000) return value as SavedUpload;
    }
  } catch { /* sin memoria */ }
  return null;
}
export function saveUpload(value: SavedUpload | null) {
  try { if (value) localStorage.setItem("agntia-code.video.upload.v1", JSON.stringify(value)); else localStorage.removeItem("agntia-code.video.upload.v1"); } catch { /* solo esta vez */ }
}
/** Mismo archivo = mismo nombre, tamaño y fecha de modificación. */
export function sameUpload(saved: SavedUpload | null, project: string, file: File): boolean {
  return Boolean(saved && saved.project === project && saved.name === file.name && saved.size === file.size && Math.abs(saved.date - file.lastModified) < 2000);
}

export const clock = (value: number) => {
  const safe = Number.isFinite(value) && value > 0 ? value : 0;
  return `${Math.floor(safe / 60)}:${String(Math.floor(safe % 60)).padStart(2, "0")}`;
};
/** Segundo del montaje en el que empieza cada corte (mismo cálculo que el motor). */
export const cutStarts = (cuts: readonly VideoCut[]) => cuts.map((_, index) => planLength({ segments: cuts.slice(0, index) }));
export const cutsLength = (cuts: readonly VideoCut[]) => cuts.reduce((sum, cut) => sum + segmentLength(cut), 0);
export const subtitleTime = (cuts: readonly VideoCut[], asset: string, second: number) => toSource({ segments: cuts }, 0) && (() => {
  let at = 0;
  for (const cut of cuts) {
    const len = segmentLength(cut);
    if (cut.asset_id === asset && second >= cut.start && second < cut.end) return at + (second - cut.start);
    at += len;
  }
  return null;
})();
