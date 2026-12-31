// CALLS_V1 - la cara de quien habla, con Simli. Igual que la de Anam: recibe la voz ya hecha y mueve los labios.
import { txt } from "../i18n/index.ts";
import type { Speaker } from "./call-voice.ts";
import { FACE_RATE } from "./call-face-rate.ts";

/** Lo que tarda en verse y oírse el sonido enviado. */
const DELAY_MS = 400;
/** Unos 190 ms por envío, como en su guía. */
const PIECE = 6000;
const HALF = 18;

/** De 24 a 16 kHz. Filtra lo que no cabe y recuerda el final de cada trozo: así no hay chasquidos entre ellos. */
export function slower(): (pcm: Uint8Array) => Uint8Array {
  // Cada dos muestras de salida avanzan tres de entrada: la segunda cae a medio camino.
  const taps = [0, 0.5].map((shift) => {
    const row = Array.from({ length: HALF * 2 }, (_, i) => {
      const x = i - HALF + 1 - shift, angle = Math.PI * x * 0.62;
      return (x === 0 ? 1 : Math.sin(angle) / angle) * (0.5 + 0.5 * Math.cos(Math.PI * x / (HALF + 1)));
    });
    const sum = row.reduce((a, b) => a + b, 0);
    return row.map((tap) => tap / sum);
  });
  let held = new Float32Array(HALF * 2), at = HALF, second = false;
  return (pcm) => {
    const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength), count = pcm.byteLength >> 1;
    const input = new Float32Array(held.length + count);
    input.set(held);
    for (let i = 0; i < count; i += 1) input[held.length + i] = view.getInt16(i * 2, true);
    const out: number[] = [];
    while (at + HALF < input.length) {
      const row = taps[second ? 1 : 0]!;
      let sum = 0;
      for (let i = 0; i < row.length; i += 1) sum += row[i]! * input[at - HALF + 1 + i]!;
      out.push(Math.max(-32768, Math.min(32767, Math.round(sum))));
      at += second ? 2 : 1; second = !second;
    }
    const from = Math.max(0, at - HALF);
    held = input.slice(from); at -= from;
    const bytes = new Uint8Array(out.length * 2), write = new DataView(bytes.buffer);
    out.forEach((sample, i) => write.setInt16(i * 2, sample, true));
    return bytes;
  };
}

/** Lo que se usa de su cliente. */
export interface SimliConnection {
  on(event: "stop", callback: () => void): void;
  start(): Promise<void>;
  stop(): Promise<void>;
  sendAudioData(audio: Uint8Array): void;
  ClearBuffer(): void;
}
const connect = async (token: string, video: HTMLVideoElement, audio: HTMLAudioElement): Promise<SimliConnection> => {
  const { SimliClient, LogLevel } = await import("simli-client");
  return new SimliClient(token, video, audio, null, LogLevel.ERROR);
};

export async function openSimliFace(token: string, video: HTMLVideoElement, audio: HTMLAudioElement, signal: AbortSignal, onLost: () => void, open = connect): Promise<Speaker> {
  signal.throwIfAborted();
  const client = await open(token, video, audio);
  let until = 0, closed = false, ready = false, resample = slower();
  const close = () => { if (closed) return; closed = true; until = 0; video.srcObject = null; audio.srcObject = null; void client.stop().catch(() => {}); };
  const lost = () => { if (closed) return; close(); if (ready) onLost(); };
  try {
    signal.throwIfAborted();
    client.on("stop", lost);
    await new Promise<void>((resolve, reject) => {
      const late = setTimeout(() => settle(() => reject(new Error(txt("Su cara tarda demasiado. Sigue con la voz.")))), 15_000);
      const settle = (work: () => void) => { clearTimeout(late); signal.removeEventListener("abort", stopped); work(); };
      const stopped = () => settle(() => reject(new DOMException("Cancelado", "AbortError")));
      signal.addEventListener("abort", stopped, { once: true });
      client.start().then(() => settle(resolve), () => settle(() => reject(new Error(txt("No se pudo abrir su cara. Sigue con la voz.")))));
    });
    if (closed) throw new Error(txt("No se pudo abrir su cara. Sigue con la voz."));
    ready = true;
  } catch (error) { close(); throw error; }
  return {
    push(pcm) {
      if (closed) return;
      const slow = resample(pcm);
      try { for (let at = 0; at < slow.length; at += PIECE) client.sendAudioData(slow.slice(at, at + PIECE)); }
      catch { lost(); return; }
      until = Math.max(until, performance.now() + DELAY_MS) + pcm.byteLength / 2 / FACE_RATE * 1000;
    },
    end() {},
    stop() {
      if (closed || !until) return;
      until = 0; resample = slower();
      try { client.ClearBuffer(); } catch { lost(); }
    },
    close,
    level(value) { audio.volume = value; },
    remaining: () => Math.max(0, until - performance.now()),
  };
}
