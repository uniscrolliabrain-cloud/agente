// ASISTENTE_VOZ_V1 - «solo mi voz»: convierte un trozo de audio en una huella y la compara con la guardada.
// Los números (80 bandas, ventanas de 25 ms cada 10) son los que espera CAM++; no se pueden cambiar por gusto.
const RATE = 16000, SIZE = 400, STEP = 160, FFT = 512, BANDS = 80;
const windowed = Float64Array.from({ length: SIZE }, (_, i) => 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (SIZE - 1)));
const mel = (hz: number) => 1127 * Math.log(1 + hz / 700);
const bank = (() => {
  const low = mel(20), step = (mel(RATE / 2) - low) / (BANDS + 1);
  return Array.from({ length: BANDS }, (_, band) => {
    const left = low + band * step, centre = left + step, right = centre + step, weights: [number, number][] = [];
    for (let bin = 0; bin < FFT / 2; bin += 1) { const at = mel(bin * RATE / FFT); if (at > left && at < right) weights.push([bin, at <= centre ? (at - left) / step : (right - at) / step]); }
    return weights;
  });
})();
function power(frame: Float64Array): Float64Array {
  const re = new Float64Array(FFT), im = new Float64Array(FFT);
  for (let i = 0, j = 0; i < FFT; i += 1) { re[j] = i < SIZE ? frame[i]! : 0; let bit = FFT >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; }
  for (let half = 1; half < FFT; half <<= 1) for (let k = 0; k < half; k += 1) {
    const c = Math.cos(-Math.PI * k / half), s = Math.sin(-Math.PI * k / half);
    for (let i = k; i < FFT; i += half << 1) { const a = i + half, r = re[a]! * c - im[a]! * s, m = re[a]! * s + im[a]! * c; re[a] = re[i]! - r; im[a] = im[i]! - m; re[i]! += r; im[i]! += m; }
  }
  return Float64Array.from({ length: FFT / 2 }, (_, i) => re[i]! ** 2 + im[i]! ** 2);
}
/** Bandas de sonido, con la media quitada para que no cuente el micrófono. */
export function features(sound: Float32Array): { data: Float32Array; frames: number } {
  const frames = Math.floor((sound.length + STEP / 2) / STEP), data = new Float32Array(frames * BANDS), frame = new Float64Array(SIZE);
  for (let f = 0; f < frames; f += 1) {
    const from = f * STEP + STEP / 2 - SIZE / 2;
    let mean = 0;
    for (let i = 0; i < SIZE; i += 1) { let at = from + i; while (at < 0 || at >= sound.length) at = at < 0 ? -at - 1 : 2 * sound.length - 1 - at; frame[i] = sound[at]!; mean += frame[i]! / SIZE; }
    for (let i = SIZE - 1; i >= 0; i -= 1) frame[i] = ((frame[i]! - mean) - 0.97 * (frame[Math.max(0, i - 1)]! - mean)) * windowed[i]!;
    const energy = power(frame);
    for (let b = 0; b < BANDS; b += 1) { let sum = 0; for (const [bin, weight] of bank[b]!) sum += energy[bin]! * weight; data[f * BANDS + b] = Math.log(Math.max(sum, 1.1920929e-7)); }
  }
  for (let b = 0; b < BANDS; b += 1) { let sum = 0; for (let f = 0; f < frames; f += 1) sum += data[f * BANDS + b]!; for (let f = 0; f < frames; f += 1) data[f * BANDS + b]! -= sum / frames; }
  return { data, frames };
}
export function to16k(sound: Float32Array, rate: number): Float32Array {
  if (rate === RATE) return sound;
  const ratio = rate / RATE, out = new Float32Array(Math.floor(sound.length / ratio));
  // La media de cada tramo quita lo que 16 kHz no puede guardar.
  for (let i = 0; i < out.length; i += 1) { const from = Math.floor(i * ratio), to = Math.max(from + 1, Math.floor((i + 1) * ratio)); let sum = 0; for (let j = from; j < to; j += 1) sum += sound[j] ?? 0; out[i] = sum / (to - from); }
  return out;
}
/** Sin los silencios de alrededor, que no son de nadie. */
export function trimmed(sound: Float32Array): Float32Array {
  let peak = 0; for (const v of sound) peak = Math.max(peak, Math.abs(v));
  const floor = peak * 0.06; let from = 0, to = sound.length;
  while (from < to && Math.abs(sound[from]!) < floor) from += 1;
  while (to > from && Math.abs(sound[to - 1]!) < floor) to -= 1;
  return sound.slice(Math.max(0, from - 800), Math.min(sound.length, to + 800));
}
export const join = (chunks: readonly Float32Array[]): Float32Array => { const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0)); let at = 0; for (const c of chunks) { out.set(c, at); at += c.length; } return out; };
export function unit(v: ArrayLike<number>): Float32Array { let sum = 0; for (let i = 0; i < v.length; i += 1) sum += v[i]! ** 2; const size = Math.sqrt(sum) || 1; return Float32Array.from(v, (x) => x / size); }
export const alike = (a: ArrayLike<number>, b: ArrayLike<number>): number => { let sum = 0; if (a.length !== b.length) return 0; for (let i = 0; i < a.length; i += 1) sum += a[i]! * b[i]!; return sum; };

/** Con menos de un segundo hay menos voz que comparar: se pide algo menos. */
export const matches = (print: VoicePrint, heard: { mark: Float32Array; seconds: number }) => alike(heard.mark, print.mark) >= (heard.seconds < 0.8 ? Math.min(print.limit, 0.36) : print.limit);
export interface VoicePrint { version: 1; mark: number[]; limit: number; at: string }
/** De varios trozos de la misma persona, una sola huella. null: no se parecen entre sí, hay que repetirlo. */
export function printOf(marks: readonly Float32Array[]): VoicePrint | null {
  if (marks.length < 5) return null;
  const mean = (list: readonly Float32Array[]) => unit(list.reduce((sum, mark) => sum.map((v, i) => v + mark[i]!), new Float32Array(marks[0]!.length)));
  // Cada trozo, contra la huella hecha con los demás: así se sabe cuánto varía esta voz.
  const own = marks.map((mark, i) => alike(mark, mean(marks.filter((_, j) => j !== i)))).sort((a, b) => a - b);
  if (own[Math.floor(own.length / 4)]! < 0.5) return null;
  return { version: 1, mark: [...mean(marks)].map((v) => Math.round(v * 1e5) / 1e5), limit: Math.round(Math.min(0.46, Math.max(0.42, own[0]! - 0.2)) * 100) / 100, at: new Date().toISOString() };
}
