// Lo que suena en la pantalla de diseño: una frase del personaje, tu micrófono en directo o lo que te grabas, siempre con los efectos puestos.
// VOZ_FX_V1 - mover un mando se oye al momento. Lo grabado vive solo en la memoria de la pantalla: no se envía ni se guarda.
import { txt } from "../i18n";
import type { VozFxGuardado } from "../../../../packages/domain/src/voz-fx";
import { monta, type Cadena } from "./cadena";

export type Fuente = "frase" | "directo" | "grabado";
export const SEGUNDOS = 10;
export class Escucha {
  private cadena: Promise<Cadena> | null = null; private fuente: AudioBufferSourceNode | null = null; private micro: MediaStream | null = null; private entrada: MediaStreamAudioSourceNode | null = null; private grabador: MediaRecorder | null = null;
  private turno = 0; private fx: VozFxGuardado; readonly mide: AnalyserNode; private readonly suma: GainNode; grabado: AudioBuffer | null = null;
  constructor(private readonly ctx: AudioContext, sale: AudioNode, fx: VozFxGuardado, private readonly cambia: (suena: Fuente | "grabando" | null) => void) {
    this.fx = fx; this.mide = ctx.createAnalyser(); this.mide.fftSize = 1024; this.suma = ctx.createGain(); this.suma.connect(this.mide); this.suma.connect(sale);
  }
  private caja(): Promise<Cadena> { return this.cadena ??= monta(this.ctx, this.suma, this.fx); }
  pon(fx: VozFxGuardado): void { this.fx = fx; void this.cadena?.then((c) => c.pon(fx)); }
  async retraso(): Promise<{ ms: number; tono: boolean }> { const c = await this.caja(); return { ms: Math.round(c.retraso() + ((this.ctx.baseLatency || 0) + (this.ctx.outputLatency || 0)) * 1000), tono: c.tono }; }
  para(): void {
    this.turno += 1; const f = this.fuente; this.fuente = null; if (f) { f.onended = null; try { f.stop(); } catch { /* ya */ } f.disconnect(); }
    this.entrada?.disconnect(); this.entrada = null; if (this.grabador?.state === "recording") { this.grabador.onstop = null; this.grabador.stop(); } this.grabador = null;
    for (const t of this.micro?.getTracks() ?? []) t.stop(); this.micro = null; this.cambia(null);
  }
  async suena(audio: AudioBuffer, bucle: boolean, cual: Fuente = "frase"): Promise<void> {
    this.para(); const mio = this.turno, c = await this.caja(); await this.ctx.resume().catch(() => undefined); if (mio !== this.turno) return;
    const f = this.ctx.createBufferSource(); f.buffer = audio; f.loop = bucle; f.connect(c.entra); f.onended = () => { if (this.fuente === f) { this.fuente = null; this.cambia(null); } }; this.fuente = f; f.start(); this.cambia(cual);
  }
  /** Repetir o no, sin cortar lo que suena. */
  bucle(on: boolean): void { if (this.fuente) this.fuente.loop = on; }
  private async abre(limpio: boolean): Promise<MediaStream> {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error(txt("Este aparato no tiene micrófono."));
    try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: limpio, noiseSuppression: true, autoGainControl: limpio, channelCount: 1 } }); }
    catch { throw new Error(txt("Falta el permiso del micrófono.")); }
  }
  async directo(): Promise<void> {
    this.para(); const mio = this.turno, micro = await this.abre(false); if (mio !== this.turno) { for (const t of micro.getTracks()) t.stop(); return; }
    this.micro = micro; const c = await this.caja(); await this.ctx.resume().catch(() => undefined); if (mio !== this.turno) return;
    this.entrada = this.ctx.createMediaStreamSource(micro); this.entrada.connect(c.entra); this.cambia("directo");
  }
  /** Graba hasta que se pare o pasen diez segundos, y lo repite con los efectos. */
  async graba(): Promise<void> {
    this.para(); const mio = this.turno, micro = await this.abre(true); if (mio !== this.turno) { for (const t of micro.getTracks()) t.stop(); return; }
    this.micro = micro; const trozos: Blob[] = [], g = this.grabador = new MediaRecorder(micro); let corta = 0;
    g.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
    g.onstop = () => { window.clearTimeout(corta); void (async () => { try { const b = await this.ctx.decodeAudioData(await new Blob(trozos, { type: g.mimeType }).arrayBuffer()); if (mio !== this.turno) return; this.grabado = b; await this.suena(b, true, "grabado"); } catch { if (mio === this.turno) this.para(); } })(); };
    g.start(); corta = window.setTimeout(() => this.finGraba(), SEGUNDOS * 1000); this.cambia("grabando");
  }
  finGraba(): void { if (this.grabador?.state === "recording") this.grabador.stop(); for (const t of this.micro?.getTracks() ?? []) t.stop(); this.micro = null; }
  cierra(): void { this.para(); void this.cadena?.then((c) => c.quita()); this.cadena = null; this.suma.disconnect(); this.mide.disconnect(); }
}
/** PCM de 16 bits a 24 kHz, como llega del servidor, a sonido entero. */
export async function entero(ctx: BaseAudioContext, stream: ReadableStream<Uint8Array>): Promise<AudioBuffer | null> {
  const bytes = new Uint8Array(await new Response(stream as unknown as BodyInit).arrayBuffer()), n = bytes.length >> 1; if (n < 240) return null;
  const vista = new DataView(bytes.buffer), b = ctx.createBuffer(1, n + 7200, 24000), d = b.getChannelData(0); for (let i = 0; i < n; i += 1) d[i] = vista.getInt16(i * 2, true) / 32768; return b;
}
