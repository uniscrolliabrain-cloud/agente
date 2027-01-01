// CURSO_DJ_V1 - la voz y el oído del profe en la mesa: habla con su voz de siempre, baja la música mientras tanto y escucha cuando se lo pides. Si no hay voz, queda escrito.
import { hear, speech } from "../api/calls";
import type { Quien } from "../api/juego";
import { loudspeaker, TAP, wav } from "../lib/call-audio";
import { diConNavegador, vozDelAparato } from "../lib/voz-navegador";
import { muestras } from "../lib/pcm";
import type { SesionDJ } from "./sesion";

const HABLANDO = 0.3, OYENDO = 0.06, TOPE_MS = 12_000;
export class Profe {
  private habla: AbortController | null = null; private oido: { para(): Promise<Blob | null>; tira(): void } | null = null; private readonly mide: AnalyserNode; private suena = false; private muerto = false; /** Si se le ha pedido que se vaya, solo escribe. */ mudo = false;
  constructor(private readonly s: SesionDJ) { const c = s.mesa.ctx; this.mide = c.createAnalyser(); this.mide.fftSize = 1024; this.mide.connect(c.destination); }
  /** Lo que mueve su boca. */
  onda(papel: Float32Array<ArrayBuffer>): number | null { if (!this.suena) return null; this.mide.getFloatTimeDomainData(papel); return this.mide.context.sampleRate; }
  /** Lo dice en voz alta. Acaba cuando termina de hablar, o enseguida si le callan o no hay voz. */
  async di(quien: Quien, texto: string): Promise<boolean> {
    this.calla(); if (this.muerto || this.mudo) return false; const yo = this.habla = new AbortController(), { signal } = yo;
    // La voz del servidor solo habla español: en los otros idiomas lo dice el aparato.
    if (vozDelAparato()) { this.s.mesa.baja(HABLANDO); try { await diConNavegador(texto.slice(0, 900), quien === "maya", signal); } finally { if (this.habla === yo) { this.habla = null; if (!this.oido) this.s.mesa.baja(1); } } return !signal.aborted; }
    const c = this.s.mesa.ctx, sale = loudspeaker(c, 24000, this.mide, 0.15); let bien = false;
    signal.addEventListener("abort", () => sale.stop());
    try {
      await c.resume(); const lee = (await speech(quien, texto.slice(0, 1400), 24000, signal)).getReader(), junta = muestras(); this.suena = true; this.s.mesa.baja(HABLANDO);
      for (;;) { const { done, value } = await lee.read(); if (done) break; const pcm = junta(value); if (pcm) { sale.push(pcm); bien = true; } }
      while (!signal.aborted && sale.remaining() > 0) await new Promise((ya) => window.setTimeout(ya, 60));
    } catch { /* se queda escrito */ } finally { sale.close(); if (this.habla === yo) { this.habla = null; this.suena = false; if (!this.oido) this.s.mesa.baja(1); } }
    return bien && !signal.aborted;
  }
  calla(): void { this.habla?.abort(); this.habla = null; this.suena = false; if (!this.oido) this.s.mesa?.baja(1); }
  get oyendo() { return this.oido !== null; }
  /** Abre el micrófono. `tope` avisa si se pasa el tiempo. */
  async oye(tope: () => void): Promise<void> {
    this.calla(); if (this.oido) return; const micro = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }), cierra = () => micro.getTracks().forEach((t) => t.stop());
    if (this.muerto) { cierra(); return; } let ctx: AudioContext, de: MediaStreamAudioSourceNode; try { ctx = new AudioContext({ sampleRate: 16000 }); de = ctx.createMediaStreamSource(micro); } catch { ctx = new AudioContext(); de = ctx.createMediaStreamSource(micro); }
    const trozos: Float32Array[] = [], url = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" })); try { await ctx.audioWorklet.addModule(url); await ctx.resume(); } catch (e) { cierra(); void ctx.close(); throw e; } finally { URL.revokeObjectURL(url); }
    if (this.muerto) { cierra(); void ctx.close(); return; }
    const tap = new AudioWorkletNode(ctx, "tap", { numberOfOutputs: 0 }); tap.port.onmessage = (e: MessageEvent<Float32Array>) => { trozos.push(e.data); }; de.connect(tap); this.s.mesa.baja(OYENDO); const reloj = window.setTimeout(tope, TOPE_MS);
    const fin = () => { window.clearTimeout(reloj); tap.port.onmessage = null; cierra(); const hz = ctx.sampleRate; void ctx.close(); this.oido = null; this.s.mesa.baja(1); return hz; };
    this.oido = { tira: fin, para: async () => { const hz = fin(); return trozos.length * 1024 / hz < 0.35 ? null : wav(trozos, hz); } };
  }
  /** Cierra el micrófono y devuelve lo que se ha dicho, en texto. */
  async entiende(signal: AbortSignal): Promise<string> { const audio = await this.oido?.para(); return audio ? (await hear(audio, signal)).trim().slice(0, 600) : ""; }
  cierra(): void { this.muerto = true; this.calla(); this.oido?.tira(); this.mide.disconnect(); }
}
