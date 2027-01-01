// VOZ_SALA_V1 - la voz de la sala por el servidor, para cuando los dos móviles no consiguen hablarse directos o hay más de dos.
// Solo sale cuando hablas. El servidor la pasa a los demás y no la guarda.
import { txt } from "../../../i18n";
import { captureSession } from "../../../api/client";
import { loudspeaker, openMic, type Mic } from "../../../lib/call-audio";
import { muestras } from "../../../lib/pcm";
import { microConEfectos } from "../../../voz-fx/cadena";
import type { VozFxGuardado } from "../../../../../../packages/domain/src/voz-fx";

const JUNTA = 4096;
const cabeceras = (): Record<string, string> | null => { const { session } = captureSession(); return session?.token ? { Authorization: txt("Bearer {token}", { token: session.token }), ...(session.tenantId ? { "X-Tenant-Id": session.tenantId } : {}) } : null; };
export function pcm16(chunks: readonly Float32Array[]): Uint8Array {
  const out = new DataView(new ArrayBuffer(chunks.reduce((n, c) => n + c.length, 0) * 2)); let at = 0;
  for (const chunk of chunks) for (const v of chunk) { out.setInt16(at, Math.max(-1, Math.min(1, v)) * 32767, true); at += 2; }
  return new Uint8Array(out.buffer);
}
/** LLAMADA_GRUPO_V1 - por dónde sale cada persona, el micrófono abierto y cada frase entera, si alguien los necesita. */
export interface Extra { sale?(de: string, context: AudioContext): AudioNode; micro?(micro: MediaStream, context: AudioContext): void; dicho?(audio: Blob): void }
export class VozSala {
  private readonly ctrl = new AbortController(); private mic: Mic | null = null; private context: AudioContext | null = null;
  private held: Float32Array[] = []; private size = 0; private line: Promise<unknown> = Promise.resolve(); private queued = 0; private muted = false;
  private readonly speakers = new Map<string, ReturnType<typeof loudspeaker>>();
  constructor(private readonly code: string, private readonly me: string, private readonly voz?: VozFxGuardado, private readonly extra: Extra = {}) {}
  async start(muted: boolean): Promise<void> {
    this.muted = muted; this.context = new AudioContext(); void this.context.resume().catch(() => undefined); void this.listen();
    let rate = 16000; const give = (chunks: readonly Float32Array[], all = false) => { this.held.push(...chunks); this.size += chunks.reduce((n, c) => n + c.length, 0); if (this.size && (all || this.size >= JUNTA)) { const body = pcm16(this.held); this.held = []; this.size = 0; this.send(body, rate); } };
    const mic = await openMic({ talking: () => [...this.speakers.values()].some((s) => s.remaining() > 0), patience: () => 500, onReady: (r) => { rate = r; }, onResume() {}, onLevel() {}, onStart: (before) => give(before), onAudio: (c) => give([c]), onSaid: (audio) => { give([], true); this.extra.dicho?.(audio); }, onDrop: () => give([], true) }, (micro) => { if (this.context) this.extra.micro?.(micro, this.context); return microConEfectos(micro, this.voz); });
    if (this.ctrl.signal.aborted) { mic.close(); return; } this.mic = mic; mic.mute(this.muted);
  }
  /** En orden. Si la red se atasca se salta un trozo: mejor un hueco que ir con retraso. */
  private send(body: Uint8Array, rate: number): void {
    if (this.queued > 5 || this.ctrl.signal.aborted) return; const headers = cabeceras(); if (!headers) return; this.queued += 1;
    this.line = this.line.then(() => fetch(`/api/mundos/sala/${this.code}/voz?de=${this.me}&hz=${rate}`, { method: "POST", headers: { ...headers, "Content-Type": "application/octet-stream" }, body: body.slice().buffer, signal: AbortSignal.any([this.ctrl.signal, AbortSignal.timeout(4000)]), redirect: "error" })).catch(() => undefined).finally(() => { this.queued -= 1; });
  }
  private async listen(): Promise<void> {
    while (!this.ctrl.signal.aborted) {
      try {
        const headers = cabeceras(); if (!headers) return;
        const res = await fetch(`/api/mundos/sala/${this.code}/voz?de=${this.me}`, { headers, signal: this.ctrl.signal, cache: "no-store", redirect: "error" });
        if (!res.ok || !res.body) throw Error(String(res.status));
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader(); let text = "";
        for (;;) { const { done, value } = await reader.read(); if (done) break; text += value; const lines = text.split("\n\n"); text = lines.pop()!; for (const line of lines) if (line.startsWith("data: ")) this.play(line.slice(6)); }
      } catch { /* se vuelve a abrir */ }
      if (!this.ctrl.signal.aborted) await new Promise((r) => setTimeout(r, 1000));
    }
  }
  private play(data: string): void {
    const context = this.context; if (!context) return; const [hz, audio = "", de = ""] = data.split(" "), rate = Number(hz), boca = `${de} ${hz}`; if (![8000, 16000, 22050, 24000, 44100, 48000].includes(rate)) return;
    // Cada persona tiene su altavoz: si hablan dos a la vez se oyen juntas, no una detrás de otra.
    let out = this.speakers.get(boca); if (!out) this.speakers.set(boca, out = loudspeaker(context, rate, this.extra.sale?.(de, context)));
    const pcm = muestras()(Uint8Array.from(atob(audio), (c) => c.charCodeAt(0))); if (pcm) out.push(pcm);
  }
  /** Habla por otro, un agente: lo oyen todos, también este aparato. Va en trozos de un segundo. */
  async presta(de: string, pcm: Uint8Array, hz: number): Promise<void> {
    for (let i = 0; i < pcm.length && !this.ctrl.signal.aborted; i += hz * 2) {
      const headers = cabeceras(); if (!headers) return; const res = await fetch(`/api/mundos/sala/${this.code}/voz?de=${de}&hz=${hz}`, { method: "POST", headers: { ...headers, "Content-Type": "application/octet-stream" }, body: pcm.slice(i, i + hz * 2).buffer, signal: AbortSignal.any([this.ctrl.signal, AbortSignal.timeout(8000)]), redirect: "error" });
      if (!res.ok) throw new Error(txt("No se le oye ahora mismo."));
    }
  }
  mute(muted: boolean): void { this.muted = muted; this.mic?.mute(muted); }
  close(): void { this.ctrl.abort(); this.mic?.close(); this.mic = null; void this.context?.close().catch(() => undefined); this.context = null; }
}
