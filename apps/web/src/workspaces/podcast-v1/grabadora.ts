// Graba a la vez tu cámara, la otra cara y las dos voces, cada cosa por separado y con el mismo principio.
// PODCAST_V1 - las voces van sin comprimir y en un solo reloj: nunca se separan entre ellas. Los vídeos apuntan cuánto tardaron en arrancar.
import { videoType } from "../world-studio-v1/live/rodaje-salida";
import { apunta, guarda, type Canal, type Toma } from "./almacen";
import type { Quien } from "./turnos";

export const HZ = 48_000;
/** Bits por segundo de cada vídeo. El suyo ya llega comprimido: darle más solo ocupa. */
const PESO: Record<Quien, number> = { tu: 4_000_000, ella: 2_500_000 };
/** Lo que ocupa un minuto con los dos vídeos y las dos voces. */
export const MINUTO = (PESO.tu + PESO.ella) / 8 * 60 + HZ * 4 * 60;
// Junta las dos voces en trozos de dos segundos, una detrás de otra.
const CINTA = `registerProcessor("podcast-cinta",class extends AudioWorkletProcessor{constructor(){super();this.n=sampleRate*2;this.a=new Int16Array(this.n);this.b=new Int16Array(this.n);this.k=0;this.va=false;this.fin=false;this.port.onmessage=({data})=>{if(data==="graba")this.va=true;else{this.suelta();this.fin=true;this.port.postMessage({fin:true})}}}suelta(){if(!this.k)return;const s=new Int16Array(this.k*2);s.set(this.a.subarray(0,this.k));s.set(this.b.subarray(0,this.k),this.k);this.port.postMessage({pcm:s.buffer},[s.buffer]);this.k=0}process(i){if(this.fin)return false;if(!this.va)return true;if(!this.dicho){this.dicho=true;this.port.postMessage({empieza:currentTime})}const x=i[0][0],y=i[1][0];for(let j=0;j<128;j++){const p=x?x[j]:0,q=y?y[j]:0;this.a[this.k]=Math.max(-1,Math.min(1,p))*32767;this.b[this.k]=Math.max(-1,Math.min(1,q))*32767;if(++this.k===this.n)this.suelta()}return true}})`;

/** El micro para grabar. Con cascos entra tal cual, que es como mejor suena; sin ellos hay que quitar lo que sale por el altavoz. */
export async function abreMicro(cascos: boolean, camara: boolean): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("Este navegador no deja grabar.");
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: !cascos, noiseSuppression: !cascos, autoGainControl: !cascos, channelCount: 1, sampleRate: HZ },
      video: camara ? { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } : false,
    });
  } catch { throw new Error(camara ? "Falta el permiso de la cámara y el micrófono." : "Falta el permiso del micrófono."); }
}

export interface Fuentes { tu: MediaStream; ella?: MediaStream }
export class Grabadora {
  private cinta: AudioWorkletNode | null = null; private grabadores: MediaRecorder[] = []; private readonly numeros: Record<Canal, number> = { voces: 0, "video-tu": 0, "video-ella": 0 };
  private fila: Promise<void> = Promise.resolve(); private empieza = 0; private nodos: AudioNode[] = []; private quieta: WakeLockSentinel | null = null; private acaba: (() => void) | null = null;
  /** Lo que se oye por cada voz, para pintar el volumen. */ readonly mide: Record<Quien, AnalyserNode>;
  constructor(private readonly ctx: AudioContext, private readonly toma: Toma, private readonly falla: (porque: string) => void) {
    const nuevo = () => { const m = ctx.createAnalyser(); m.fftSize = 512; return m; }; this.mide = { tu: nuevo(), ella: nuevo() };
  }
  private apunta(canal: Canal, datos: Blob | ArrayBuffer): void {
    const n = this.numeros[canal]++; this.fila = this.fila.then(() => apunta(this.toma.id, canal, n, datos)).catch((e: unknown) => { this.falla(e instanceof Error ? e.message : "No se ha podido guardar."); });
  }
  /** Se apunta por dónde va, por si la app se cierra de golpe. */
  private anota(): void { const copia = structuredClone(this.toma); this.fila = this.fila.then(() => guarda(copia)).catch(() => undefined); }
  private voz(stream: MediaStream, quien: Quien, puerta: number): void {
    if (!stream.getAudioTracks().length) return;
    const entra = this.ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks())), mono = this.ctx.createGain(); mono.channelCount = 1; mono.channelCountMode = "explicit";
    entra.connect(mono); mono.connect(this.cinta!, 0, puerta); mono.connect(this.mide[quien]); this.nodos.push(entra, mono);
  }
  async empiezaYa(f: Fuentes): Promise<void> {
    const url = URL.createObjectURL(new Blob([CINTA], { type: "text/javascript" }));
    try { await this.ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    await this.ctx.resume(); await guarda(this.toma);
    const cinta = this.cinta = new AudioWorkletNode(this.ctx, "podcast-cinta", { numberOfInputs: 2, numberOfOutputs: 1, channelCount: 1, channelCountMode: "explicit" });
    // Sin salida conectada el navegador puede dejar de llamarla.
    const mudo = this.ctx.createGain(); mudo.gain.value = 0; cinta.connect(mudo); mudo.connect(this.ctx.destination); this.nodos.push(mudo);
    this.voz(f.tu, "tu", 0); if (f.ella) this.voz(f.ella, "ella", 1);
    const lista = new Promise<void>((ok) => { cinta.port.onmessage = ({ data }: MessageEvent<{ empieza?: number; pcm?: ArrayBuffer; fin?: boolean }>) => {
      if (data.empieza !== undefined) { this.empieza = data.empieza; ok(); }
      if (data.pcm) { this.toma.muestras += data.pcm.byteLength / 4; this.apunta("voces", data.pcm); this.anota(); }
      if (data.fin) this.acaba?.();
    }; });
    cinta.port.postMessage("graba"); await lista;
    await Promise.all((["tu", "ella"] as const).map((quien) => this.imagen(f[quien], quien)));
    await guarda(this.toma);
    try { this.quieta = await navigator.wakeLock?.request("screen") ?? null; } catch { /* el aparato no deja: se avisa en pantalla */ }
  }
  private async imagen(stream: MediaStream | undefined, quien: Quien): Promise<void> {
    if (!stream?.getVideoTracks().length) return;
    const tipo = videoType(); if (!tipo) throw new Error("Este navegador no sabe grabar vídeo. Prueba con Chrome.");
    const g = new MediaRecorder(new MediaStream([...stream.getVideoTracks(), ...stream.getAudioTracks()]), { mimeType: tipo, videoBitsPerSecond: PESO[quien] });
    g.ondataavailable = (e) => { if (e.data.size) this.apunta(`video-${quien}`, e.data); };
    g.onerror = () => this.falla(quien === "tu" ? "Tu cámara ha dejado de grabar. La voz sigue." : "Su vídeo ha dejado de grabarse. La voz sigue.");
    await new Promise<void>((ok) => { g.onstart = () => { this.toma.video[quien] = { tipo: g.mimeType || tipo, desfase: Math.max(0, this.ctx.currentTime - this.empieza) }; ok(); }; g.start(2000); });
    this.grabadores.push(g);
  }
  segundos(): number { return this.empieza ? Math.max(0, this.ctx.currentTime - this.empieza) : 0; }
  /** Para todo a la vez y espera a que esté guardado. */
  async para(): Promise<Toma> {
    const fin = new Promise<void>((ok) => { this.acaba = ok; setTimeout(ok, 3000); });
    const videos = this.grabadores.map((g) => new Promise<void>((ok) => { if (g.state === "inactive") { ok(); return; } g.onstop = () => ok(); g.stop(); }));
    this.cinta?.port.postMessage("para"); await Promise.all([fin, ...videos]); await this.fila;
    for (const n of this.nodos) n.disconnect(); this.cinta?.disconnect(); void this.quieta?.release().catch(() => undefined);
    this.toma.estado = "hecha"; await guarda(this.toma); return this.toma;
  }
}
