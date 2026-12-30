// CALLS_V1 - altavoz y micrófono de una llamada.
import type { Speaker } from "./call-voice.ts";

/** `lead`: margen al empezar, que evita cortes si el siguiente trozo tarda. */
export function loudspeaker(context: AudioContext, rate: number, out: AudioNode = context.destination, lead = 0.2): Speaker {
  let next = 0, wait = lead, fed = false;
  const volume = context.createGain();
  volume.connect(out);
  const playing = new Set<AudioBufferSourceNode>();
  return {
    push(pcm) {
      const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength), samples = pcm.byteLength / 2;
      const buffer = context.createBuffer(1, samples, rate), data = buffer.getChannelData(0);
      for (let i = 0; i < samples; i += 1) data[i] = view.getInt16(i * 2, true) / 32768;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(volume);
      if (next < context.currentTime) {
        // Se ha quedado sin sonido a mitad de una respuesta: la red va justa y hace falta algo más de margen.
        if (fed && context.currentTime - next < 0.5) wait = Math.min(Math.max(lead, 0.3), wait + 0.1);
        next = context.currentTime + wait;
      }
      fed = true;
      source.start(next);
      next += buffer.duration;
      playing.add(source);
      source.onended = () => playing.delete(source);
    },
    end() { fed = false; },
    stop() { for (const source of playing) { source.onended = null; source.stop(); } playing.clear(); next = 0; fed = false; },
    close() { this.stop(); },
    level(value) { volume.gain.setTargetAtTime(value, context.currentTime, 0.05); },
    remaining: () => Math.max(0, (next - context.currentTime) * 1000),
  };
}

/** Decide cuándo empieza y cuándo termina de hablar la persona, según el volumen. */
export class SpeechGate {
  private floor = 0.006;
  private loud = 0;
  /** Silencio que lleva dentro de la frase. */
  quiet = 0;
  private voiced = 0;
  private open = false;
  private recent: number[] = [];
  /** Vuelve a hablar tras una pausa dentro de la misma frase. */
  resumed = false;
  /** Silencio esperado antes de dar por terminado lo último dicho. */
  waited = 0;
  /** `talking`: el profesional está hablando, y su propia voz puede colarse por el micrófono. */
  feed(level: number, ms: number, talking: boolean, patience = 700): "start" | "end" | "drop" | null {
    const threshold = Math.max(0.014, this.floor * 3) * (talking && !this.open ? 2.4 : 1);
    const voice = level > threshold;
    if (!voice && !this.open) this.floor = this.floor * 0.97 + Math.min(level, 0.03) * 0.03;
    if (!this.open) {
      this.loud = voice ? this.loud + ms : Math.max(0, this.loud - ms);
      if (this.loud < (talking ? 320 : 120)) return null;
      this.open = true; this.voiced = this.loud; this.quiet = 0; this.loud = 0;
      return "start";
    }
    this.resumed = voice && this.quiet >= 200;
    if (voice) { this.voiced += ms; this.quiet = 0; } else this.quiet += ms;
    // Al hablar siempre hay bajones; un sonido parejo es ruido de fondo y no puede dejar la frase abierta.
    this.recent.push(level);
    if (this.recent.length * ms > 1500) this.recent.shift();
    if (this.recent.length * ms > 1400) {
      const low = Math.min(...this.recent);
      if (low > this.floor && low > Math.max(...this.recent) * 0.4) this.floor = low;
    }
    if (this.quiet < patience && this.voiced + this.quiet < 40_000) return null;
    const real = this.voiced >= 240;
    this.waited = this.quiet;
    this.open = false; this.voiced = 0; this.quiet = 0; this.recent = [];
    return real ? "end" : "drop";
  }
}

export function wav(chunks: Float32Array[], rate: number): Blob {
  const samples = chunks.reduce((sum, chunk) => sum + chunk.length, 0), out = new DataView(new ArrayBuffer(44 + samples * 2));
  const word = (at: number, text: string) => { for (let i = 0; i < text.length; i += 1) out.setUint8(at + i, text.charCodeAt(i)); };
  word(0, "RIFF"); out.setUint32(4, 36 + samples * 2, true); word(8, "WAVEfmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); word(36, "data"); out.setUint32(40, samples * 2, true);
  let at = 44;
  for (const chunk of chunks) for (const value of chunk) { out.setInt16(at, Math.max(-1, Math.min(1, value)) * 32767, true); at += 2; }
  return new Blob([out.buffer as ArrayBuffer], { type: "audio/wav" });
}

export const TAP = `registerProcessor("tap",class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c)for(const v of c){this.b[this.n++]=v;if(this.n===1024){this.port.postMessage(this.b.slice());this.n=0}}return true}})`;
export interface Mic { mute(muted: boolean): void; close(): void }

export async function openMic(events: { talking(): boolean; onStart(before: Float32Array[], rate: number): void; onAudio(chunk: Float32Array): void; onReady(rate: number): void; onResume(): void; onPause?(silence: number): void; patience(): number; onSaid(audio: Blob, silence: number): void; onDrop(): void; onLevel(level: number): void }, /** Cambia el micrófono antes de usarlo; el juego le pone efectos. */ cambia?: (micro: MediaStream) => Promise<{ stream: MediaStream; close(): void }>): Promise<Mic> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  const oido = cambia ? await cambia(stream).catch(() => ({ stream, close() {} })) : { stream, close() {} };
  let context: AudioContext, source: MediaStreamAudioSourceNode;
  // A 16 kHz pesa la tercera parte; si el navegador no lo admite, se usa el suyo.
  try { context = new AudioContext({ sampleRate: 16000 }); source = context.createMediaStreamSource(oido.stream); }
  catch { context = new AudioContext(); source = context.createMediaStreamSource(oido.stream); }
  let closed = false;
  const close = () => { closed = true; oido.close(); stream.getTracks().forEach((track) => track.stop()); void context.close().catch(() => {}); };
  try {
    const url = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" }));
    await context.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
    await context.resume();
    const tap = new AudioWorkletNode(context, "tap", { numberOfOutputs: 0 });
    source.connect(tap);
    events.onReady(context.sampleRate);
    let gate = new SpeechGate(), muted = false, recording = false, chunks: Float32Array[] = [];
    const ms = 1024 / context.sampleRate * 1000;
    tap.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
      if (closed || muted) return;
      let sum = 0;
      for (const value of data) sum += value * value;
      const level = Math.sqrt(sum / data.length);
      events.onLevel(level);
      chunks.push(data);
      // Se guarda un poco de antes para no comerse la primera sílaba.
      if (!recording) while (chunks.length * ms > 600) chunks.shift();
      const change = gate.feed(level, ms, events.talking(), events.patience());
      if (gate.resumed) events.onResume();
      if (recording && !change && gate.quiet > 0) events.onPause?.(gate.quiet);
      if (change === "start") { recording = true; events.onStart(chunks, context.sampleRate); }
      else if (recording) events.onAudio(data);
      if (change && change !== "start") {
        const said = chunks; chunks = []; recording = false;
        if (change === "end") events.onSaid(wav(said, context.sampleRate), gate.waited); else events.onDrop();
      }
    };
    return { close, mute(value) {
      muted = value; stream.getAudioTracks().forEach((track) => { track.enabled = !value; });
      if (recording) events.onDrop();
      gate = new SpeechGate(); chunks = []; recording = false;
    } };
  } catch (error) { close(); throw error; }
}
