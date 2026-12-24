// CODE_VIDEO_V1 - el editor de video visto desde el navegador. Misma sesion y mismas comprobaciones que los terminales.
import { ApiError, apiFetch, captureSession, handleUnauthorized } from "../../../api/client";

export interface VideoAsset { id: string; name: string; duration: number; has_audio: boolean; has_video: boolean; width?: number; height?: number }
export interface VideoCut { asset_id: string; start: number; end: number }
export interface VideoOutput { name: string; url: string; srt: string | null }
export interface VideoJob { id: string; kind: string; status: "queued" | "running" | "done" | "error"; message: string; mode?: "preview" | "export"; revision?: number; outputs: VideoOutput[] }
export interface VideoProject { id: string; name: string; revision: number; assets: VideoAsset[]; plan: { segments: VideoCut[] } }
export interface VideoActivity { seq: number; at: string; project: string | null; text: string; state: "running" | "done" | "error" }
interface Follow { focus: { seq: number; project: string } | null; activity: VideoActivity[] }
export interface VideoList extends Partial<Follow> { enabled: boolean; projects: { id: string; name: string }[] }
export interface VideoLive extends Follow { project: VideoProject; can_undo: boolean; jobs: VideoJob[] }

const ROOT = "/api/code/video";
const call = <T,>(path: string, body?: unknown) => apiFetch<T>(ROOT + path, {
  realCode: true, method: body === undefined ? "GET" : "POST", signal: AbortSignal.timeout(20_000), ...(body === undefined ? {} : { body }),
});
export const listVideos = () => call<VideoList>("");
export const createVideo = (name: string) => call<VideoProject>("/projects", { name });
export const readVideo = (id: string) => call<VideoLive>(`/projects/${id}`);
export const renderVideo = (id: string, mode: "preview" | "export") => call<VideoJob>(`/projects/${id}/render`, { mode });
export const undoVideo = (id: string) => call(`/projects/${id}/undo`, {});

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
/** El navegador no sabe mandar la sesion en una etiqueta <video>: se baja entero y se reproduce de memoria. */
export async function downloadOutput(output: VideoOutput, signal?: AbortSignal) {
  const response = await raw(outputPath(output), signal ? { signal } : {});
  if (!response.ok) throw new ApiError(response.status, "video");
  return response.blob();
}

const frames = new Map<string, Promise<string | null>>();
let line: Promise<unknown> = Promise.resolve();
/** Fotogramas de uno en uno: cada uno arranca un proceso en el servidor. */
export function frameUrl(project: string, asset: string, second: number) {
  const path = `/projects/${project}/assets/${asset}/frames/${(Math.round(second * 2) / 2).toFixed(1)}`;
  let found = frames.get(path);
  if (!found) {
    found = line.then(async () => { const response = await raw(path); return response.ok ? URL.createObjectURL(await response.blob()) : null; }).catch(() => null);
    line = found;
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
/** Sube por trozos. Si se corta la red, pregunta por donde iba y sigue desde ahi. */
export async function uploadVideo(port: UploadPort, file: File, onProgress: (part: number) => void, pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))) {
  const { id, piece } = await port.start(file.name, file.size);
  let at = 0, failures = 0;
  for (;;) {
    try {
      const sent = await port.send(id, at, file.slice(at, at + piece));
      failures = 0;
      at = sent.received;
      onProgress(at / file.size);
      if (sent.asset) return sent.asset;
    } catch (error) {
      const definite = error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 409 && error.status !== 408 && error.status !== 429;
      if (definite || ++failures > 6) throw error;
      await pause(Math.min(1000 * 2 ** (failures - 1), 15_000));
      at = await port.state(id).then((value) => value.received, () => at);
    }
  }
}

export const clock = (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, "0")}`;
/** Segundo del montaje en el que empieza cada corte. */
export const cutStarts = (cuts: readonly VideoCut[]) => { let at = 0; return cuts.map((cut) => { const from = at; at += cut.end - cut.start; return from; }); };
