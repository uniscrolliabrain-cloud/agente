// ESTUDIO_V1 - música y mezcla hechas con cuentas: suena igual en el móvil que en el archivo final.
import { TAMBORES, type Musica, type Sonido, type Tambor, type Timbre } from "./tipos.ts";

export const HZ = 44100;
/** Sonido de un medio: izquierda y derecha, ya a 44.100. */
export type Onda = [Float32Array, Float32Array];
export type Ondas = (medio: string) => Onda | undefined;
export const segundosPaso = (bpm: number) => 60 / bpm / 4;
export const segundosMusica = (d: Musica) => d.compases * 16 * segundosPaso(d.bpm);

function golpe(que: Tambor): Float32Array {
  const dura = { bombo: 0.35, caja: 0.22, charles: 0.07, palmas: 0.2 }[que], n = Math.round(dura * HZ), y = new Float32Array(n);
  let ruido = 1234567, antes = 0, fase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / HZ; ruido = (ruido * 1103515245 + 12345) & 0x7fffffff; const r = ruido / 0x3fffffff - 1, agudo = r - antes; antes = r;
    if (que === "bombo") { fase += (45 + 110 * Math.exp(-t * 28)) / HZ; y[i] = Math.sin(fase * 2 * Math.PI) * Math.exp(-t * 9); }
    else if (que === "caja") y[i] = (r * 0.55 + Math.sin(2 * Math.PI * 190 * t) * 0.5) * Math.exp(-t * 20);
    else if (que === "charles") y[i] = agudo * 0.45 * Math.exp(-t * 65);
    else y[i] = agudo * 0.6 * (Math.exp(-((t * 90) % 1) * 6) * (t < 0.03 ? 1 : 0) + Math.exp(-t * 24) * (t >= 0.03 ? 1 : 0));
  }
  return y;
}
const TIMBRE: Record<Timbre, { arm: number[]; ataque: number; cae: number; sigue: number }> = {
  piano: { arm: [1, 0.45, 0.22, 0.12, 0.06], ataque: 0.004, cae: 3.2, sigue: 0 }, bajo: { arm: [1, 0.55, 0.2, 0.08], ataque: 0.006, cae: 1.8, sigue: 0.25 },
  cuerda: { arm: [1, 0.5, 0.34, 0.25, 0.18, 0.12], ataque: 0.12, cae: 0.2, sigue: 0.8 }, campana: { arm: [1, 0, 0.6, 0, 0, 0.35, 0, 0, 0.2], ataque: 0.002, cae: 4.5, sigue: 0 },
  sinte: { arm: [1, 0, 0.33, 0, 0.2, 0, 0.14], ataque: 0.01, cae: 0.8, sigue: 0.5 },
};
function nota(timbre: Timbre, midi: number, dura: number): Float32Array {
  const { arm, ataque, cae, sigue } = TIMBRE[timbre], f = 440 * 2 ** ((midi - 69) / 12), cola = 0.12, n = Math.round((dura + cola) * HZ), y = new Float32Array(n), suma = arm.reduce((a, b) => a + b, 0);
  const usa = arm.map((v, k) => [v / suma, 2 * Math.PI * f * (k + 1) / HZ] as const).filter(([v, w]) => v && w < Math.PI * 0.95);
  for (let i = 0; i < n; i++) {
    const t = i / HZ, forma = Math.min(1, t / ataque) * (sigue + (1 - sigue) * Math.exp(-t * cae)) * (t > dura ? Math.max(0, 1 - (t - dura) / cola) : 1);
    let s = 0; for (const [v, w] of usa) s += v * Math.sin(w * i); y[i] = s * forma;
  }
  return y;
}
function suma(sale: Onda, y: Float32Array | Onda, desde: number, k: number, corta?: { de: number; a: number; entra: number; dura: number; sale: number }) {
  const [li, ld] = y instanceof Float32Array ? [y, y] : y, de = corta?.de ?? 0, a = Math.min(corta?.a ?? li.length, li.length);
  for (let i = de; i < a; i++) {
    const j = desde + i - de; if (j < 0) continue; if (j >= sale[0].length) break;
    let v = k;
    if (corta) { const t = (i - de) / HZ, falta = (a - i) / HZ; if (corta.entra && t < corta.entra) v *= t / corta.entra; if (corta.sale && falta < corta.sale) v *= falta / corta.sale; }
    sale[0][j]! += li[i]! * v; sale[1][j]! += ld[i]! * v;
  }
}
/** Si algo se pasa de fuerte, baja todo a la vez: nunca rompe. */
function dentro(o: Onda): Onda {
  let tope = 0; for (const c of o) for (const v of c) { const a = Math.abs(v); if (a > tope) tope = a; }
  if (tope > 0.98) for (const c of o) for (let i = 0; i < c.length; i++) c[i]! *= 0.98 / tope;
  return o;
}
export function creaMusica(d: Musica, ondas: Ondas): Onda {
  const paso = segundosPaso(d.bpm), n = Math.ceil((segundosMusica(d) + 0.4) * HZ), sale: Onda = [new Float32Array(n), new Float32Array(n)], tope = d.compases * 16;
  const hechas = new Map<string, Float32Array>(), saca = (clave: string, hace: () => Float32Array) => { let y = hechas.get(clave); if (!y) hechas.set(clave, y = hace()); return y; };
  for (const p of d.pistas) {
    if (p.mudo) continue;
    if (p.tipo === "bateria") for (const t of TAMBORES) for (const i of p.pasos[t]) { if (i < tope) suma(sale, saca(t, () => golpe(t)), Math.round(i * paso * HZ), p.volumen * 0.7); }
    if (p.tipo === "notas") for (const x of p.notas) if (x.ini < tope) suma(sale, saca(`${p.timbre}/${x.n}/${x.dur}/${d.bpm}`, () => nota(p.timbre, x.n, x.dur * paso)), Math.round(x.ini * paso * HZ), p.volumen * 0.42);
    if (p.tipo === "audio" && p.medio) { const o = ondas(p.medio); if (o) suma(sale, o, 0, p.volumen); }
  }
  return dentro(sale);
}
export const segundosSonido = (d: Sonido) => Math.max(0, ...d.trozos.map((t) => t.inicio + t.hasta - t.desde));
export function creaSonido(d: Sonido, ondas: Ondas): Onda {
  const n = Math.max(1, Math.ceil(segundosSonido(d) * HZ)), sale: Onda = [new Float32Array(n), new Float32Array(n)];
  for (const t of d.trozos) { const o = ondas(t.medio); if (o) suma(sale, o, Math.round(t.inicio * HZ), t.volumen, { de: Math.round(t.desde * HZ), a: Math.round(t.hasta * HZ), entra: t.entra, sale: t.sale, dura: t.hasta - t.desde }); }
  return dentro(sale);
}
export function aWav([a, b]: Onda, hz = HZ): Uint8Array {
  const n = a.length, y = new Uint8Array(44 + n * 4), v = new DataView(y.buffer), pon = (i: number, t: string) => { for (let k = 0; k < t.length; k++) y[i + k] = t.charCodeAt(k); };
  pon(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); pon(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); pon(36, "data"); v.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, a[i]!)) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, b[i]!)) * 32767, true); }
  return y;
}
