// LIMPIA_DJ_V1 - limpia una canción antes de que llegue al plato: ruido de abajo, chasquidos, soplido, volumen igual para todas y sin saturar. Todo por cuentas, sin red.
import { fft } from "./analiza.ts";

/** A esta altura quedan todas: la de las canciones de baile de la casa. */
export const ALTURA = 0.16;
const TECHO = 0.97, VENTANA = 2048, MEDIA = VENTANA / 2, LARGA = 240;
export interface Limpieza { /** Muestra donde empieza y donde acaba la música, sin los silencios. */ desde: number; hasta: number; /** En decibelios, lo fuerte que venía: dice si es tranquila o movida, y al igualarlas se pierde. */ nivel: number; ganancia: number; chasquidos: number; soplido: boolean }

/** Fuera lo que va por debajo de 20 Hz: no se oye y se come el volumen. */
function quitaRuidoDeAbajo(x: Float32Array, hz: number): void {
  const w = 2 * Math.PI * 20 / hz, c = Math.cos(w), al = Math.sin(w) / Math.SQRT2, a0 = 1 + al, b0 = (1 + c) / 2 / a0, b1 = -(1 + c) / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i]!, y = b0 * v + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; }
}
/** Un chasquido es una muestra suelta que se va muy lejos de sus vecinas. Un platillo no: ahí se mueven todas. */
function quitaChasquidos(x: Float32Array): number {
  const R = 64, n = x.length; if (n < R * 4) return 0; const raro = (i: number) => Math.abs(x[i]! - (x[i - 1]! + x[i + 1]!) / 2), d = new Float32Array(n); for (let i = 1; i < n - 1; i++) d[i] = raro(i);
  let fuerza = 0; for (const v of x) fuerza += v * v; const minimo = Math.max(0.2, 2.5 * Math.sqrt(fuerza / n));
  let suma = 0, veces = 0; for (let i = 0; i < R * 2; i++) suma += d[i]!;
  for (let i = R; i < n - R; i++) {
    suma += d[i + R]! - d[i - R]!; if (d[i]! < minimo) continue; const cerca = d[i - 2]! + d[i - 1]! + d[i]! + d[i + 1]! + d[i + 2]!; if (d[i]! < 24 * Math.max(0.002, (suma - cerca) / (R * 2 - 5))) continue;
    const a = x[i - 3]!, b = x[i + 3]!; for (let k = -2; k <= 2; k++) x[i + k] = a + (b - a) * (k + 3) / 6; veces++; i += 3; for (let k = 0; k < 3; k++) suma += (d[i - k + R] ?? 0) - (d[i - k - R] ?? 0);
  }
  return veces;
}
const MARCO = Float32Array.from({ length: VENTANA }, (_, i) => Math.sin(Math.PI * (i + 0.5) / VENTANA));
/** El soplido se busca en los momentos más callados. Solo si allí hay un ruido parejo y agudo se apunta su forma; si suena música, no se toca nada. */
function buscaSoplido(x: Float32Array, hz: number): Float32Array | null {
  const marcos = Math.floor(x.length / VENTANA); if (marcos < 40) return null; const fuerza = Array.from({ length: marcos }, (_, f) => { let s = 0; for (let i = f * VENTANA; i < (f + 1) * VENTANA; i++) s += x[i]! * x[i]!; return { f, s: Math.sqrt(s / VENTANA) }; }).filter((q) => q.s > 1e-5).sort((a, b) => a.s - b.s);
  const callados = fuerza.slice(0, Math.max(6, Math.floor(marcos * 0.05))), medio = fuerza[Math.floor(fuerza.length / 2)]?.s ?? 0; if (callados.length < 6 || callados.at(-1)!.s > medio * 0.12) return null;
  const forma = new Float32Array(MEDIA), re = new Float32Array(VENTANA), im = new Float32Array(VENTANA); for (const { f } of callados) { for (let i = 0; i < VENTANA; i++) { re[i] = x[f * VENTANA + i]! * MARCO[i]!; im[i] = 0; } fft(re, im); for (let k = 0; k < MEDIA; k++) forma[k]! += (re[k]! ** 2 + im[k]! ** 2) / callados.length; }
  const de = Math.floor(3000 * VENTANA / hz), a = Math.min(MEDIA, Math.floor(12000 * VENTANA / hz)); let suma = 0, logs = 0; for (let k = de; k < a; k++) { suma += forma[k]!; logs += Math.log(forma[k]! + 1e-20); }
  const parejo = Math.exp(logs / (a - de)) / (suma / (a - de) + 1e-20), alto = Math.sqrt(suma / (a - de)); return parejo > 0.45 && alto > 0.004 ? forma.map((v) => Math.sqrt(v)) : null;
}
function quitaSoplido(x: Float32Array, forma: Float32Array, hz: number): Float32Array {
  const o = new Float32Array(x.length), re = new Float32Array(VENTANA), im = new Float32Array(VENTANA), antes = new Float32Array(MEDIA + 1).fill(1), desde = Math.floor(1500 * VENTANA / hz);
  for (let p = -MEDIA; p < x.length; p += MEDIA) {
    for (let i = 0; i < VENTANA; i++) { re[i] = (x[p + i] ?? 0) * MARCO[i]!; im[i] = 0; } fft(re, im);
    // Nunca baja del todo: quedarse en un susurro suena natural; a cero, suena a agua.
    for (let k = desde; k <= MEDIA; k++) { const m = Math.hypot(re[k]!, im[k]!), quiere = Math.max(0.28, Math.min(1, 1.35 - 1.9 * forma[Math.min(k, MEDIA - 1)]! / (m + 1e-9))), g = quiere > antes[k]! ? quiere : antes[k]! * 0.6 + quiere * 0.4; antes[k] = g; re[k]! *= g; im[k]! *= g; if (k < MEDIA) { re[VENTANA - k]! *= g; im[VENTANA - k]! *= g; } }
    // La vuelta: la misma cuenta con las partes cambiadas de sitio.
    fft(im, re); for (let i = 0; i < VENTANA; i++) if (p + i >= 0 && p + i < x.length) o[p + i]! += re[i]! / VENTANA * MARCO[i]!;
  }
  return o;
}
/** Baja solo los picos que se salen, y despacio, para que no se note. */
function sujeta(canales: Float32Array[]): void {
  const B = 64, n = canales[0]!.length, trozos = Math.ceil(n / B), pide = new Float32Array(trozos + 1).fill(1); for (let b = 0; b < trozos; b++) { let p = 0; for (const x of canales) for (let i = b * B; i < Math.min(n, (b + 1) * B); i++) p = Math.max(p, Math.abs(x[i]!)); pide[b] = p > TECHO ? TECHO / p : 1; }
  const g = new Float32Array(trozos + 1); for (let b = 0; b <= trozos; b++) g[b] = Math.min(pide[b]!, b ? pide[b - 1]! : 1); for (let b = 1; b <= trozos; b++) g[b] = Math.min(g[b]!, g[b - 1]! + 0.012); for (let b = trozos - 1; b >= 0; b--) g[b] = Math.min(g[b]!, g[b + 1]! + 0.12);
  for (let b = 0; b < trozos; b++) { const de = g[b]!, a = g[b + 1]!; if (de === 1 && a === 1) continue; for (const x of canales) for (let i = b * B; i < Math.min(n, (b + 1) * B); i++) x[i]! *= de + (a - de) * (i - b * B) / B; }
}
/** Limpia los dos canales encima de ellos mismos. Si es mono, `l` y `r` son el mismo. */
export function limpia(l: Float32Array, r: Float32Array, hz: number): Limpieza {
  const canales = l === r ? [l] : [l, r], n = l.length; let chasquidos = 0, soplido = false;
  for (const x of canales) { for (let i = 0; i < n; i++) if (!Number.isFinite(x[i]!)) x[i] = 0; chasquidos += quitaChasquidos(x); quitaRuidoDeAbajo(x, hz); }
  // En una canción larga la cuenta del soplido tarda demasiado en un móvil.
  if (n / hz <= LARGA) for (const x of canales) { const forma = buscaSoplido(x, hz); if (forma) { x.set(quitaSoplido(x, forma, hz)); soplido = true; } }
  const T = Math.max(1, Math.round(hz / 50)), trozos = Math.max(1, Math.floor(n / T)), nivel = new Float32Array(trozos); let alto = 0; for (let t = 0; t < trozos; t++) { let s = 0; for (const x of canales) for (let i = t * T; i < Math.min(n, (t + 1) * T); i++) s += x[i]! * x[i]!; nivel[t] = Math.sqrt(s / T / canales.length); alto = Math.max(alto, nivel[t]!); }
  if (alto < 1e-4) return { desde: 0, hasta: n, nivel: -80, ganancia: 1, chasquidos, soplido };
  let a = 0, b = trozos - 1; while (a < b && nivel[a]! < alto * 0.012) a++; while (b > a && nivel[b]! < alto * 0.012) b--;
  // El volumen se mide donde hay música: una pausa larga no la hace más floja.
  let s = 0, k = 0; for (let t = a; t <= b; t++) if (nivel[t]! > alto * 0.1) { s += nivel[t]! ** 2; k++; } const rms = Math.sqrt(s / Math.max(1, k)), ganancia = Math.max(0.2, Math.min(6, ALTURA / rms)); for (const x of canales) for (let i = 0; i < n; i++) x[i]! *= ganancia;
  sujeta(canales); const filo = Math.min(n >> 1, Math.round(hz * 0.006)); for (const x of canales) for (let i = 0; i < filo; i++) { x[i]! *= i / filo; x[n - 1 - i]! *= i / filo; }
  return { desde: a * T, hasta: b === trozos - 1 ? n : Math.min(n, (b + 1) * T), nivel: 20 * Math.log10(rms), ganancia, chasquidos, soplido };
}
