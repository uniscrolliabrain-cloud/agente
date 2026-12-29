// ESTUDIO_V1 - hace sonar una voz y dice en cada momento qué forma tiene la boca.
import { bocasDe, CADA } from "../../../../../../packages/domain/src/estudio/boca";
import { baja } from "./api";
export interface Voz { boca: () => string | null; para: () => void; acabada: Promise<void> }
export async function di(medio: string): Promise<Voz> {
  const ctx = new AudioContext(); void ctx.resume();
  try {
    const b = await ctx.decodeAudioData(await (await baja(medio)).arrayBuffer()), bocas = bocasDe(b.getChannelData(0), b.sampleRate), n = ctx.createBufferSource(); n.buffer = b; n.connect(ctx.destination);
    let fin = false; const acabada = new Promise<void>((ya) => { n.onended = () => { fin = true; void ctx.close().catch(() => undefined); ya(); }; }), cero = ctx.currentTime + 0.05; n.start(cero);
    return { boca: () => fin ? null : bocas[Math.floor((ctx.currentTime - cero) / CADA)] ?? null, para: () => { if (!fin) n.stop(); }, acabada };
  } catch (e) { void ctx.close().catch(() => undefined); throw e; }
}
