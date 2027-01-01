// RODAJE_V1 - lo que sale del plató: grabar el lienzo, guardar las tomas en este aparato y montar en el editor de Vídeo.
import { txt } from "../../../i18n";
import type { Take } from "./rodaje";

const TYPES = ["video/mp4;codecs=avc1.4d0028,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
export const videoType = (ok: (t: string) => boolean = (t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) => TYPES.find(ok) ?? null;
export const extensionOf = (type: string) => (type.includes("mp4") ? "mp4" : "webm");

export class CanvasRecorder {
  private recorder: MediaRecorder | null = null; private chunks: Blob[] = []; private stream: MediaStream | null = null;
  start(canvas: HTMLCanvasElement, sound: MediaStream | null): void {
    const type = videoType(); if (!type || !canvas.captureStream) throw new Error(txt("Este navegador no sabe grabar vídeo. Prueba con Chrome."));
    this.stream = canvas.captureStream(30); for (const t of sound?.getAudioTracks() ?? []) this.stream.addTrack(t);
    this.chunks = []; this.recorder = new MediaRecorder(this.stream, { mimeType: type, videoBitsPerSecond: 12_000_000 });
    this.recorder.ondataavailable = (e) => { if (e.data.size) this.chunks.push(e.data); };
    this.recorder.start(1000);
  }
  stop(): Promise<Blob | null> {
    const r = this.recorder, stream = this.stream; this.recorder = null; this.stream = null; if (!r) return Promise.resolve(null);
    return new Promise((resolve) => {
      const done = () => { for (const t of stream?.getVideoTracks() ?? []) t.stop(); resolve(this.chunks.length ? new Blob(this.chunks, { type: r.mimeType.split(";")[0] }) : null); this.chunks = []; };
      if (r.state === "inactive") { done(); return; }
      r.onstop = done; r.onerror = done; r.stop();
    });
  }
}

export interface SavedTake { id: string; at: number; take: Take; video: Blob | null }
export const MAX_TAKES = 12;
const NAME = "agntia-rodaje", STORE = "tomas";
const open = () => new Promise<IDBDatabase>((resolve, reject) => { const ask = indexedDB.open(NAME, 1); ask.onupgradeneeded = () => { ask.result.createObjectStore(STORE, { keyPath: "id" }); }; ask.onsuccess = () => resolve(ask.result); ask.onerror = () => reject(ask.error ?? new Error(txt("sin almacenamiento"))); });
async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try { return await new Promise<T>((resolve, reject) => { const tx = db.transaction(STORE, mode), req = work(tx.objectStore(STORE)); tx.oncomplete = () => resolve(req.result); tx.onerror = tx.onabort = () => reject(tx.error ?? new Error(txt("sin espacio"))); }); } finally { db.close(); }
}
/** Las tomas viven solo en este aparato. */
export const listTakes = async (): Promise<SavedTake[]> => ((await run("readonly", (s) => s.getAll())) as SavedTake[]).sort((a, b) => b.at - a.at);
export const keepTake = async (t: SavedTake): Promise<void> => { await run("readwrite", (s) => s.put(t)); };
export const dropTake = async (id: string): Promise<void> => { await run("readwrite", (s) => s.delete(id)); };

export async function download(blob: Blob, name: string): Promise<void> {
  const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
export const fileName = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "toma";
/** 01, 02, 10: por el número del nombre y, si no hay, por nombre. */
export const inOrder = <T extends { name: string }>(files: readonly T[]): T[] => [...files].sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }));

/** Crea un montaje nuevo en Vídeo con estos archivos, uno detrás de otro. Devuelve su nombre. */
export async function toEditor(name: string, files: readonly File[], onStep: (text: string) => void, format: "horizontal" | "vertical" = "horizontal"): Promise<string> {
  const v = await import("../../code-v1/adapters/CodeVideo");
  const project = await v.createVideo(name.slice(0, 80)), port = v.uploadPort(project.id), ids: string[] = [];
  for (const [i, file] of files.entries()) {
    const asset = await v.uploadVideo(port, file, (part) => onStep(txt("Subiendo {valor} de {length}: {round} %", { valor: i + 1, length: files.length, round: Math.round(part * 100) })));
    if (!asset) throw new Error(txt("La subida se quedó a medias. Mira el montaje en Vídeo antes de repetir.")); ids.push(asset.id);
  }
  onStep(txt("Montando en orden…"));
  const now = (await v.readVideo(project.id)).project, segments = ids.flatMap((id) => { const a = now.assets.find((x) => x.id === id); return a && a.duration > 0 ? [{ asset_id: id, start: 0, end: a.duration }] : []; });
  if (segments.length !== ids.length) throw new Error(txt("El editor no ha podido leer alguno de los vídeos."));
  await v.updateVideo(project.id, now.revision, { settings: { format }, plan: { ...now.plan, segments } });
  return project.name;
}
