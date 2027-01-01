// CODE_VIDEO_V1 - el editor de video visto desde el navegador. Misma sesion y mismas comprobaciones que los terminales.
// El material ligero (copia, onda, tira) va por cookie corta para que <video> y <audio> puedan pedirlo.
import { txt } from "../../../i18n";
import { ApiError, apiFetch, captureSession, handleUnauthorized } from "../../../api/client";
import { cutSegment, planLength, segmentLength, segmentStarts, type TimingSegment } from "./video-timing";

export type PreparedState = "pending" | "ready" | "error";
export interface VideoStripMeta { count: number; cols: number; rows: number; step: number; frame_width: number; frame_height: number }
export interface VideoPrepared { proxy: PreparedState; wave: PreparedState; strip: PreparedState; image?: PreparedState; errors?: Record<string, string>; strip_meta?: VideoStripMeta }
export interface VideoAsset { id: string; name: string; duration: number; has_audio: boolean; has_video: boolean; is_image?: boolean; width?: number; height?: number; prepared?: VideoPrepared }
export type VideoTransition = { type: "mix" | "slide" | "zoom" | "fade"; seconds: number };
export interface VideoCut extends TimingSegment { start: number; end: number; audio_id?: string | null; audio_start?: number | null; note?: string;
  zoom?: VideoZoom | null; color?: VideoColor | null; fade_in?: number; fade_out?: number; fade_color?: "black" | "white"; transition?: VideoTransition | null }
export interface VideoZoom { start: number; end: number; x: number; y: number }
export interface VideoColor { brightness: number; contrast: number; saturation: number }
/** Titulo o imagen encima del video, en segundos del montaje. x e y son el centro (0-1). */
export interface VideoOverlay { id: string; kind: "text" | "image" | "video"; text?: string; asset_id?: string | null; start: number; end: number; x: number; y: number; size: number; color: string; box: boolean; fade: boolean }
export interface VideoWord { text: string; start: number; end: number }
export interface VideoSubtitle { id: string; asset_id: string; start: number; end: number; text: string; words?: VideoWord[]; edited?: boolean }
export interface VideoCaptionStyle { template: "clean" | "highlight" | "word" | "bounce" | "pop"; color: string; accent?: string; size: number; position: "bottom" | "middle" | "top" | "auto"; emoji?: boolean }
export interface VideoSettings { subtitles?: string; fit?: string; format?: string; voice_enhancement?: string; voice_strength?: number; caption_style?: VideoCaptionStyle; vision?: boolean; style?: string | null; audio_profile?: string; music?: { asset_id: string | null; volume: number; ducking: boolean; start?: number; loop?: boolean } }
export interface VideoClip { title: string; start: number; end: number }
export interface VideoOutput { name: string; url: string; srt: string | null; ass?: string | null }
export interface VideoJob { id: string; kind: string; status: "queued" | "running" | "done" | "error"; message: string; mode?: "preview" | "export"; revision?: number; outputs: VideoOutput[]; removed_seconds?: number; cuts?: number; added?: number }
export interface VideoPlan { segments: VideoCut[]; clips?: VideoClip[]; captions?: { start: number; end: number; text: string }[] | null; subtitles?: VideoSubtitle[] | null; overlays?: VideoOverlay[] }
export interface VideoProject { id: string; name: string; revision: number; assets: VideoAsset[]; settings?: VideoSettings; plan: VideoPlan }
export interface VideoActivity { seq: number; at: string; project: string | null; text: string; state: "running" | "done" | "error" }
export interface VideoStep { type: string; at: number; text: string; duration?: number; [key: string]: unknown }
export interface VideoChange {
  id: string; seq?: number; group: string; actor: "agent" | "person"; tool: string; at: string;
  before_revision: number; after_revision: number; steps: VideoStep[];
  before?: VideoState | null; after?: VideoState | null;
}
export interface VideoState { plan: VideoPlan; settings?: VideoSettings }
export interface VideoChanges { cursor: number; changes: VideoChange[] }
interface Follow { focus: { seq: number; project: string } | null; activity: VideoActivity[] }
export interface VideoList extends Partial<Follow> { enabled: boolean; projects: { id: string; name: string }[] }
export interface VideoLive extends Follow { project: VideoProject; can_undo: boolean; jobs: VideoJob[]; editor?: number; captions_ready?: boolean; live_editor?: number }

const ROOT = "/api/code/video";
const ID = /^[a-f0-9]{32}$/;
const call = <T,>(path: string, body?: unknown, method?: string) => apiFetch<T>(ROOT + path, {
  realCode: true, method: method ?? (body === undefined ? "GET" : "POST"), signal: AbortSignal.timeout(20_000), ...(body === undefined ? {} : { body }),
});
export const listVideos = () => call<VideoList>("");
export const createVideo = (name: string) => call<VideoProject>("/projects", { name });
export const readVideo = (id: string) => call<VideoLive>(`/projects/${id}`);
export type PolishStyle = "dynamic" | "elegant" | "interview" | "ad";
export type ExportFormat = "horizontal" | "vertical" | "square";
export const renderVideo = (id: string, mode: "preview" | "export", format?: ExportFormat) => call<VideoJob>(`/projects/${id}/render`, { mode, ...(format ? { format } : {}) });
export const polishVideo = (id: string, style: PolishStyle, duration?: 30 | 60 | 90, format?: "horizontal" | "vertical" | "auto") =>
  call<VideoJob>(`/projects/${id}/polish`, { style, ...(duration ? { duration } : {}), ...(format ? { format } : {}) });
export interface SpeechWord { text: string; start: number; end: number; reason: string }
export const cleanSpeechVideo = (id: string, revision: number, level: "suave" | "normal" | "fuerte" = "suave", apply = true) =>
  call<{ applied: boolean; seconds: number; level: string; note: string; words: SpeechWord[]; revision: number; cuts?: number }>(`/projects/${id}/clean-speech`, { revision, level, apply });
export interface Brand { name: string; role: string; colors: string[]; font?: string; style: PolishStyle; intro?: string; outro?: string; logo?: string | null }
export const readBrand = () => call<{ brand: Brand; styles: { key: PolishStyle; name: string; for: string; feel: string }[] }>("/brand");
export const saveBrand = (brand: Partial<Brand>) => call<{ brand: Brand }>("/brand", brand, "PUT");
export const readTexts = (id: string) => call<{ title: string; description: string; tags: string[]; note: string; platforms: Record<string, { caption?: string; title?: string; description?: string; tags?: string[] }> }>(`/projects/${id}/texts`);
export const proposeShorts = (id: string, count?: number) => call<{ shorts: { start: number; end: number; length: number; title: string; reason: string; note: string; text: string }[]; note: string }>(`/projects/${id}/shorts${count ? `?count=${count}` : ""}`);
export const createShorts = (id: string, picks: { start: number; end: number; title?: string; text?: string }[]) =>
  call<{ projects: { id: string; name: string; seconds: number }[] }>(`/projects/${id}/shorts`, { picks });
export const readCovers = (id: string) => call<{ covers: { index: number; time: number; title: string; brand: string; face: boolean }[]; note: string }>(`/projects/${id}/covers`);
export type ShortPick = { start: number; end: number; title: string; text: string };
export async function coverImage(id: string, index: number, signal?: AbortSignal) {
  const response = await raw(`/projects/${id}/covers/${index}.png`, signal ? { signal } : {});
  if (!response.ok) throw new ApiError(response.status, "video");
  return response.blob();
}
export const readVision = (id: string) => call<{ vision: boolean; available: boolean; usage: { calls: number; frames: number; cached: number; last: string | null } }>(`/projects/${id}/vision`);
export const undoVideo = (id: string) => call(`/projects/${id}/undo`, {});
export const deleteVideo = (id: string) => call<{ deleted: boolean; id: string }>(`/projects/${id}`, undefined, "DELETE");
export const updateVideo = (id: string, revision: number, patch: { plan?: VideoPlan; settings?: Partial<Omit<VideoSettings, "music">> & { music?: { asset_id: string | null } } }) =>
  call<{ id: string; revision: number }>(`/projects/${id}`, { revision, ...patch }, "PATCH");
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
export function mediaUrl(project: string, asset: string, kind: "proxy" | "wave" | "strip" | "image"): string | null {
  return ID.test(project) && ID.test(asset) ? `${ROOT}/media/${project}/${kind}/${asset}` : null;
}

async function raw(path: string, init: RequestInit = {}) {
  const { session, assertCurrent } = captureSession();
  if (!session?.tenantId || session.mode !== "live") throw new ApiError(403, txt("Sin sesión"));
  const response = await fetch(ROOT + path, { ...init, headers: { ...init.headers, Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId }, cache: "no-store", redirect: "error" });
  assertCurrent();
  if (response.status === 401) { handleUnauthorized(); throw new ApiError(401, txt("Sin sesión")); }
  return response;
}
const outputPath = (output: VideoOutput) => {
  const found = /^\/api(\/projects\/[a-f0-9]{32}\/renders\/[a-f0-9]{32}\/(?:podcast|clip-\d{2})\.mp4)$/.exec(output.url);
  if (!found) throw new ApiError(400, txt("Vídeo no válido"));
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
    found = fetch(url, { credentials: "same-origin", redirect: "error" })
      .then(async (response) => response.ok ? new Uint8Array(await response.arrayBuffer()) : null).catch(() => null);
    waves.set(url, found);
    // Un fallo no se guarda: la proxima vez se vuelve a pedir.
    void found.then((bytes) => { if (!bytes) waves.delete(url); });
    if (waves.size > 80) { const first = waves.keys().next().value; if (first) waves.delete(first); }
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
/** Segundo del montaje en el que empieza cada corte (mismo cálculo que el motor, con transiciones). */
export const cutStarts = (cuts: readonly VideoCut[]) => segmentStarts({ segments: cuts });
export const cutsLength = (cuts: readonly VideoCut[]) => planLength({ segments: cuts });

/** Quita un trozo [from, to] del montaje (segundos del montaje) y devuelve los cortes que quedan. */
export function removeRange(plan: VideoPlan, from: number, to: number): VideoCut[] {
  const cut = plan.segments, total = cutsLength(cut), starts = cutStarts(cut), out: VideoCut[] = [];
  cut.forEach((item, index) => {
    const start = starts[index]!, length = segmentLength(item);
    for (const [left, right] of [[0, from], [to, total]] as const) {
      const a = Math.max(start, left), b = Math.min(start + length, right);
      if (b - a >= 0.04) out.push(cutSegment(item, a - start, b - start));
    }
  });
  if (out[0]) out[0].transition = null;
  return out;
}

/** Mismo emoji que el motor por bloque (el panel enseña lo que exporta). */
const EMOJI_WORDS: Record<string, string> = {
  fuego: "🔥", truco: "🎯", secreto: "🤫", facil: "✨", "fácil": "✨", rapido: "⚡", "rápido": "⚡", importante: "❗", atencion: "❗", "atención": "❗",
  cuidado: "⚠️", mejor: "💪", gratis: "🤑", corazon: "❤️", "corazón": "❤️", gracias: "🙏", hola: "👋", error: "❌", nunca: "🚫", siempre: "✅", clave: "🔑",
  dinero: "💰", tiempo: "⏰", casa: "🏠", comida: "🍽️", musica: "🎵", "música": "🎵", video: "🎬", "vídeo": "🎬", foto: "📸", exito: "🚀", "éxito": "🚀", idea: "💡",
};
export function captionEmoji(text: string, enabled?: boolean): string {
  if (!enabled) return "";
  for (const token of text.toLowerCase().match(/[a-záéíóúüñ]+/g) ?? []) if (EMOJI_WORDS[token]) return EMOJI_WORDS[token]!;
  return "";
}
