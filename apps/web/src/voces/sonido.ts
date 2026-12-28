// Abre el micrófono y el altavoz de las voces en directo, a la velocidad de sonido que piden (24 kHz).
import { loudspeaker, TAP } from "../lib/call-audio";
export const RATE = 24000;

/** De los números del navegador a sonido de 16 bits, cambiando la velocidad si hace falta. */
export function pcm16(input: Float32Array, from: number, to = RATE): ArrayBuffer {
  const size = Math.max(1, Math.round(input.length * to / from)), out = new Int16Array(size), step = input.length / size;
  for (let i = 0; i < size; i += 1) {
    const at = i * step, low = Math.floor(at), a = input[low] ?? 0, b = input[Math.min(low + 1, input.length - 1)] ?? a;
    out[i] = Math.max(-1, Math.min(1, a + (b - a) * (at - low))) * 32767;
  }
  return out.buffer;
}
export interface Sonido { play(pcm: Uint8Array): void; hush(): void; left(): number; mute(muted: boolean): void; close(): void }

/** Hay que llamarla desde el toque de la persona: el navegador no deja sonar nada antes. */
export async function openSound(onAudio: (pcm: ArrayBuffer, level: number, ms: number) => void, onLost: () => void): Promise<Sonido> {
  const speaker = new AudioContext(), awake = speaker.resume().catch(() => {});
  let stream: MediaStream | undefined, context: AudioContext | undefined, closed = false, muted = false;
  const close = () => { closed = true; stream?.getTracks().forEach((track) => track.stop()); void context?.close().catch(() => {}); void speaker.close().catch(() => {}); };
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    let source: MediaStreamAudioSourceNode;
    try { context = new AudioContext({ sampleRate: RATE }); source = context.createMediaStreamSource(stream); }
    catch { void context?.close().catch(() => {}); context = new AudioContext(); source = context.createMediaStreamSource(stream); }
    const url = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" })), rate = context.sampleRate;
    await context.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
    await Promise.all([context.resume(), awake]);
    const tap = new AudioWorkletNode(context, "tap", { numberOfOutputs: 0 });
    source.connect(tap);
    tap.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
      if (closed) return;
      // En silencio se sigue mandando sonido vacío: sin él, la voz cree que se ha cortado.
      if (muted) data.fill(0);
      let sum = 0;
      for (const value of data) sum += value * value;
      onAudio(pcm16(data, rate), Math.sqrt(sum / data.length), data.length / rate * 1000);
    };
    stream.getAudioTracks()[0]?.addEventListener("ended", () => { if (!closed) onLost(); });
    const out = loudspeaker(speaker, RATE, speaker.destination, 0.08);
    return { play: (pcm) => { if (!closed && pcm.byteLength >= 2) out.push(pcm); }, hush: () => { if (!closed) out.stop(); }, left: () => out.remaining!(), mute: (value) => { muted = value; }, close };
  } catch (error) { close(); throw error; }
}
