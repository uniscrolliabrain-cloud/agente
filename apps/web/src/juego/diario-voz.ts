// DIARIO_JUEGO_V1 - el oído y la voz del diario: pasa a texto lo que se cuenta, frase a frase, y lee la respuesta con la voz de siempre de Maya o Gonzo. No guarda el sonido.
import { hear, speech } from "../api/calls";
import type { Quien } from "../api/juego";
import { loudspeaker, openMic, wav, type Mic } from "../lib/call-audio";
import { muestras } from "../lib/pcm";
import { diConNavegador, vozDelAparato } from "../lib/voz-navegador";

export class VozDiario {
  private readonly fuera = new AbortController(); private mic: Mic | null = null; private abierta: Float32Array[] | null = null; private hz = 16000;
  private cola: Promise<void> = Promise.resolve(); private habla: AbortController | null = null; private context: AudioContext | null = null;
  constructor(private readonly texto: (t: string) => void, private readonly fallo: () => void) {}
  private escribe(audio: Blob): void {
    // En orden: la segunda frase no puede salir antes que la primera.
    this.cola = this.cola.then(async () => { if (this.fuera.signal.aborted) return; const t = (await hear(audio, this.fuera.signal)).trim(); if (/[\p{L}\p{N}]/u.test(t)) this.texto(t); }).catch(() => { if (!this.fuera.signal.aborted) this.fallo(); });
  }
  async oye(): Promise<void> {
    this.calla(); if (this.mic) return;
    const mic = await openMic({ talking: () => false, patience: () => 900, onReady: (hz) => { this.hz = hz; }, onResume() {}, onLevel() {},
      onStart: (antes) => { this.abierta = [...antes]; }, onAudio: (trozo) => { this.abierta?.push(trozo); }, onDrop: () => { this.abierta = null; }, onSaid: (audio) => { this.abierta = null; this.escribe(audio); } });
    if (this.fuera.signal.aborted) { mic.close(); return; } this.mic = mic;
  }
  /** Cierra el micrófono y espera a que esté escrito todo, también la frase a medias. */
  async para(): Promise<void> { this.mic?.close(); this.mic = null; if (this.abierta?.length) this.escribe(wav(this.abierta, this.hz)); this.abierta = null; await this.cola; }
  /** Si no hay voz, no pasa nada: la respuesta está escrita. */
  async di(quien: Quien, texto: string): Promise<void> {
    this.calla(); if (this.fuera.signal.aborted) return; const { signal } = this.habla = new AbortController(); if (vozDelAparato()) return diConNavegador(texto.slice(0, 900), quien === "maya", signal); const c = this.context ??= new AudioContext(), sale = loudspeaker(c, 24000);
    signal.addEventListener("abort", () => sale.stop());
    try { await c.resume(); const lee = (await speech(quien, texto.slice(0, 900), 24000, signal)).getReader(), junta = muestras(); for (;;) { const { done, value } = await lee.read(); if (done) break; const pcm = junta(value); if (pcm) sale.push(pcm); } } catch { /* se queda escrito */ }
  }
  calla(): void { this.habla?.abort(); this.habla = null; }
  cierra(): void { this.fuera.abort(); this.mic?.close(); this.mic = null; this.calla(); void this.context?.close().catch(() => undefined); this.context = null; }
}
