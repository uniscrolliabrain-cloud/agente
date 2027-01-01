// ASISTENTE_VOZ_V1 - la huella de voz de esta persona. Vive en este móvil: no se envía a ningún sitio.
import { join, to16k, trimmed, type VoicePrint } from "./huella";

import { txt } from "../i18n";
const URL_ = "/modelos-voz/voz-campplus-1.onnx";
const key = (user: string) => `agntia.asistente.voz.v1:${user}`;
export function readPrint(user: string): VoicePrint | null {
  try { const value = JSON.parse(localStorage.getItem(key(user)) ?? "null") as VoicePrint | null; return value?.version === 1 && Array.isArray(value.mark) && value.mark.length > 100 && value.limit > 0 ? value : null; } catch { return null; }
}
export const savePrint = (user: string, print: VoicePrint) => localStorage.setItem(key(user), JSON.stringify(print));
export const forgetPrint = (user: string) => localStorage.removeItem(key(user));

let worker: Worker | undefined, next = 0;
const waiting = new Map<number, { resolve(mark: Float32Array): void; reject(error: Error): void }>();
export function markOf(chunks: readonly Float32Array[], rate: number): Promise<{ mark: Float32Array; seconds: number }> {
  const sound = trimmed(to16k(join(chunks), rate));
  if (sound.length < 4800) return Promise.reject(new Error(txt("Muy corto")));
  if (!worker) {
    worker = new Worker(new URL("./huella.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<{ id: number; mark?: Float32Array; error?: string }>) => { const job = waiting.get(data.id); waiting.delete(data.id); if (data.mark) job?.resolve(data.mark); else job?.reject(new Error(data.error)); };
    worker.onerror = () => { for (const job of waiting.values()) job.reject(new Error(txt("No se pudo comprobar la voz."))); waiting.clear(); worker?.terminate(); worker = undefined; };
  }
  const id = ++next, seconds = sound.length / 16000;
  return new Promise((resolve, reject) => { waiting.set(id, { resolve: (mark) => resolve({ mark, seconds }), reject }); worker!.postMessage({ id, url: new URL(URL_, location.origin).href, sound }, [sound.buffer]); });
}
