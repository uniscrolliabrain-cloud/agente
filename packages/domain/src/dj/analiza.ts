// MESA_DJ_V1 - escucha una canción y saca su ficha: velocidad, dónde cae cada golpe, tono, energía, partes y ondas. Todo por cuentas, sin red.
export type ParteId = "entrada" | "base" | "subida" | "estribillo" | "pausa" | "final";
export const PARTES: Record<ParteId, string> = { entrada: "Entrada", base: "Base", subida: "Subida", estribillo: "Estribillo", pausa: "Pausa", final: "Final" };
export interface Parte { que: ParteId; /** Segundo en que empieza. */ en: number }
export interface Analisis { segundos: number; bpm: number; /** Segundo del primer golpe del primer compás. */ primero: number; /** Cuánto se fía del ritmo, de 0 a 1. */ fijo: number; /** En la rueda de los DJ: 8A, 5B… */ tono: string; energia: number; partes: Parte[] }
/** Tres alturas por columna (graves, medios, agudos), de 0 a 255. */
export interface Ondas { porSegundo: number; graves: Uint8Array; medios: Uint8Array; agudos: Uint8Array }
export const COLUMNAS = 150;

export function fft(re: Float32Array, im: Float32Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const a = re[i]!, c = im[i]!; re[i] = re[j]!; im[i] = im[j]!; re[j] = a; im[j] = c; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
    for (let i = 0; i < n; i += len) for (let k = 0, cr = 1, ci = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q]! * cr - im[q]! * ci, xi = re[q]! * ci + im[q]! * cr; re[q] = re[p]! - xr; im[q] = im[p]! - xi; re[p]! += xr; im[p]! += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; }
  }
}
const ventana = (n: number) => Float32Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
/** Baja la canción a unos 11 kHz, que para el ritmo y el tono sobra. */
function baja(x: Float32Array, hz: number): { y: Float32Array; hz: number } {
  const k = Math.max(1, Math.round(hz / 11025)), n = Math.floor(x.length / k), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]!; y[i] = s / k; } return { y, hz: hz / k };
}
const SALTO = 128, VENTANA = 1024;
/** Cuánto «golpea» la canción en cada instante. Tres curvas: todo, los graves, y la fuerza de verdad de los graves, que es la que delata al bombo. */
function golpes(y: Float32Array): { todo: Float32Array; bajo: Float32Array; bombo: Float32Array } {
  const n = Math.max(0, Math.floor((y.length - VENTANA) / SALTO)), w = ventana(VENTANA), re = new Float32Array(VENTANA), im = new Float32Array(VENTANA), antes = new Float32Array(VENTANA / 2), todo = new Float32Array(n), bajo = new Float32Array(n), bombo = new Float32Array(n); let peso = 0;
  for (let f = 0; f < n; f++) {
    for (let i = 0; i < VENTANA; i++) { re[i] = y[f * SALTO + i]! * w[i]!; im[i] = 0; } fft(re, im); let s = 0, b = 0, g = 0;
    for (let k = 1; k < VENTANA / 2; k++) { const h = Math.hypot(re[k]!, im[k]!), m = Math.log1p(60 * h), d = m - antes[k]!; antes[k] = m; if (k <= 14) g += h; if (d > 0 && f) { s += d; if (k <= 14) b += d; } }
    todo[f] = s; bajo[f] = b * 12; bombo[f] = f ? Math.max(0, g - peso) : 0; peso = g;
  }
  // Se quita lo que sube despacio: quedan los golpes.
  const r = 24, limpia = (v: Float32Array) => { const o = new Float32Array(v.length); let s = 0; for (let i = -r; i < v.length; i++) { if (i + r < v.length) s += v[i + r]!; if (i - r - 1 >= 0) s -= v[i - r - 1]!; if (i >= 0) o[i] = Math.max(0, v[i]! - s / (Math.min(v.length - 1, i + r) - Math.max(0, i - r) + 1)); } return o; };
  return { todo: limpia(todo), bajo: limpia(bajo), bombo };
}
function ritmo(y: Float32Array, hz: number): { bpm: number; primero: number; fijo: number } {
  const { todo, bajo, bombo } = golpes(y), n = todo.length, fps = hz / SALTO; if (n < fps * 4) return { bpm: 120, primero: 0, fijo: 0 };
  const v = todo.map((x, i) => x + bajo[i]!); let mejor = 0, lag0 = 0;
  // Velocidad gorda: a qué distancia se parece la canción a sí misma. Se prefiere lo normal al bailar.
  const lee = (l: number) => { const a = Math.floor(l), t = l - a; let s = 0; for (let i = 0; i + a + 1 < n; i++) s += v[i]! * (v[i + a]! * (1 - t) + v[i + a + 1]! * t); return s / (n - a); };
  for (let bpm = 62; bpm <= 190; bpm += 0.5) { const l = 60 * fps / bpm, s = (lee(l) + 0.5 * lee(l * 2) + 0.25 * lee(l * 4)) * Math.exp(-0.5 * (Math.log2(bpm / 122) / 0.55) ** 2); if (s > mejor) { mejor = s; lag0 = bpm; } }
  if (!lag0) return { bpm: 120, primero: 0, fijo: 0 };
  // Velocidad fina: la rejilla que más golpes graves recoge en toda la canción. Se mira también si era el doble, la mitad o un tercio.
  const pesa = bajo.map((x, i) => x + 0.4 * todo[i]!), suma = (f: number, paso: number) => { let s = 0; for (let p = f; p < n - 1; p += paso) { const i = Math.floor(p), t = p - i; s += pesa[i]! * (1 - t) + pesa[i + 1]! * t; } return s; };
  const rejilla = (de: number, a: number, dp: number, f0: number | null, ancho: number, df: number) => { let alto = -1, bpm = de, fase = 0; for (let b = de; b <= a + 1e-9; b += dp) { const paso = 60 / b * fps, x = f0 ?? 0, y = f0 === null ? paso : f0 + ancho; for (let f = f0 === null ? 0 : Math.max(0, x - ancho); f < y; f += df) { const s = suma(f, paso); if (s > alto) { alto = s; bpm = b; fase = f; } } } return { alto, bpm, fase }; };
  // Media de lo que pega el bombo en una rejilla, probando los cuatro cuartos del golpe.
  const pega = (f: number, paso: number) => { let s = 0, k = 0; for (let p = f; p < n; p += paso, k++) { let m = 0; for (let i = Math.max(0, Math.round(p) - 3); i <= Math.min(n - 1, Math.round(p) + 3); i++) m = Math.max(m, bombo[i]!); s += m; } return s / Math.max(1, k); };
  let elegido = { alto: -1, bpm: lag0, fase: 0 }, nota = -1; const media = pesa.reduce((a, b) => a + b, 0) / n || 1;
  for (const k of [1, 2, 0.5, 1.5, 2 / 3, 4 / 3, 0.75]) { const c = lag0 * k; if (c < 65 || c > 185) continue; const r = rejilla(c - 1, c + 1, 0.05, null, 0, 2), paso = 60 / r.bpm * fps, veces = n / paso, q = (r.alto / veces / media) * Math.max(...[0, 0.25, 0.5, 0.75].map((x) => pega((r.fase + x * paso) % paso, paso))) * Math.sqrt(veces) * Math.exp(-0.5 * (Math.log2(r.bpm / 124) / 0.8) ** 2); if (q > nota) { nota = q; elegido = r; } }
  elegido = rejilla(elegido.bpm - 0.06, elegido.bpm + 0.06, 0.005, elegido.fase, 4, 0.5);
  let bpm = Math.round(elegido.bpm * 100) / 100; if (Math.abs(bpm - Math.round(bpm)) < 0.03) bpm = Math.round(bpm);
  const paso = 60 / bpm * fps, cerca = rejilla(bpm, bpm, 1, elegido.fase, 6, 0.25).fase % paso, fijo = Math.min(1, elegido.alto / (n / paso) / media / 6);
  // El bajo a contratiempo engaña: de los cuatro cuartos del golpe, manda el que lleva el bombo.
  let fase = cerca, gana = pega(cerca, paso) * 1.1; for (const q of [0.25, 0.5, 0.75]) { const f = (cerca + paso * q) % paso, s = pega(f, paso); if (s > gana) { gana = s; fase = rejilla(bpm, bpm, 1, f, 6, 0.25).fase % paso; } }
  // Qué golpe es el uno: donde más cambia la canción, que casi siempre es a principio de compás.
  const cubos = Math.floor((n - fase) / paso), nivel: number[] = []; for (let k = 0; k < cubos; k++) { let s = 0; const a = Math.floor((fase + k * paso) * SALTO), b = Math.min(y.length, Math.floor(a + paso * SALTO)); for (let i = a; i < b; i += 3) s += y[i]! * y[i]!; nivel.push(Math.sqrt(s / Math.max(1, (b - a) / 3))); }
  const cambio = [0, 0, 0, 0]; for (let k = 4; k + 4 < cubos; k++) { const m = (a: number) => (nivel[a]! + nivel[a + 1]! + nivel[a + 2]! + nivel[a + 3]!) / 4; cambio[k % 4]! += Math.abs(m(k) - m(k - 4)) ** 2; }
  const uno = cambio.indexOf(Math.max(...cambio));
  // La ventana ve el golpe un poco antes de que caiga en su centro.
  const seg = (fase + uno * paso) * SALTO / hz + VENTANA * 0.82 / hz, compas = 240 / bpm; return { bpm, primero: ((seg % compas) + compas) % compas, fijo };
}
const MAYOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], MENOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const RUEDA_MAYOR = [8, 3, 10, 5, 12, 7, 2, 9, 4, 11, 6, 1], RUEDA_MENOR = [5, 12, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10];
function tono(y: Float32Array, hz: number): string {
  const N = 8192, w = ventana(N), re = new Float32Array(N), im = new Float32Array(N), c = new Array<number>(12).fill(0), veces = Math.min(120, Math.floor(y.length / N)), salto = veces ? (y.length - N) / veces : 0;
  for (let f = 0; f < veces; f++) { const o = Math.floor(f * salto); for (let i = 0; i < N; i++) { re[i] = y[o + i]! * w[i]!; im[i] = 0; } fft(re, im); const t = new Array<number>(12).fill(0); for (let k = Math.ceil(80 * N / hz); k < 1100 * N / hz; k++) { const m = Math.hypot(re[k]!, im[k]!); if (m > Math.hypot(re[k - 1]!, im[k - 1]!) && m > Math.hypot(re[k + 1]!, im[k + 1]!)) t[((Math.round(69 + 12 * Math.log2(k * hz / N / 440)) % 12) + 12) % 12]! += Math.sqrt(m); } const s = t.reduce((a, b) => a + b, 0) || 1; t.forEach((x, i) => { c[i]! += x / s; }); }
  const parece = (p: readonly number[], r: number) => { const ma = c.reduce((a, b) => a + b, 0) / 12, mb = p.reduce((a, b) => a + b, 0) / 12; let s = 0, x = 0, z = 0; for (let i = 0; i < 12; i++) { const a = c[(i + r) % 12]! - ma, b = p[i]! - mb; s += a * b; x += a * a; z += b * b; } return s / Math.sqrt(x * z || 1); };
  let mejor = -2, sale = "8A"; for (let r = 0; r < 12; r++) { const M = parece(MAYOR, r), m = parece(MENOR, r); if (M > mejor) { mejor = M; sale = `${RUEDA_MAYOR[r]}B`; } if (m > mejor) { mejor = m; sale = `${RUEDA_MENOR[r]}A`; } } return sale;
}
/** Cada 8 compases mira cuánto grave hay y lo llena que está de lo demás, y le pone nombre. */
function partes(y: Float32Array, hz: number, bpm: number, primero: number): Parte[] {
  const largo = 240 / bpm * 8, dura = y.length / hz, n = Math.max(1, Math.round((dura - primero) / largo)), a = 1 - Math.exp(-2 * Math.PI * 170 / hz), lleno: number[] = [], grave: number[] = [];
  for (let k = 0; k < n; k++) { let s = 0, g = 0, l1 = 0, l2 = 0; const de = Math.floor((primero + k * largo) * hz), al = Math.min(y.length, Math.floor(de + largo * hz)); for (let i = de; i < al; i++) { l1 += a * (y[i]! - l1); l2 += a * (l1 - l2); const r = y[i]! - l1; s += r * r; g += l2 * l2; } const m = Math.max(1, al - de); lleno.push(Math.sqrt(s / m)); grave.push(Math.sqrt(g / m)); }
  const F = Math.max(...lleno, 1e-6), G = Math.max(...grave, 1e-6), sale: Parte[] = [], fuerte = (k: number) => k < n && lleno[k]! / F > 0.86 && grave[k]! / G > 0.7;
  for (let k = 0; k < n; k++) {
    const que: ParteId = k === 0 && n > 2 && !fuerte(0) ? "entrada" : k === n - 1 && n > 2 && !fuerte(k) ? "final" : fuerte(k) ? "estribillo" : grave[k]! / G < 0.45 ? (fuerte(k + 1) ? "subida" : "pausa") : "base";
    if (sale.at(-1)?.que !== que) sale.push({ que, en: k ? primero + k * largo : 0 });
  }
  return sale;
}
export const energiaDe = (db: number, bpm: number): number => Math.round(Math.min(10, Math.max(1, 1 + (db + 34) / 26 * 7 + (bpm - 90) / 25)));
export function analiza(mono: Float32Array, hz: number): Analisis {
  const segundos = mono.length / hz, b = baja(mono, hz), r = ritmo(b.y, b.hz); let s = 0; for (let i = 0; i < b.y.length; i++) s += b.y[i]! * b.y[i]!;
  const energia = energiaDe(20 * Math.log10(Math.sqrt(s / Math.max(1, b.y.length)) + 1e-6), r.bpm);
  return { segundos, ...r, tono: tono(b.y, b.hz), energia, partes: partes(b.y, b.hz, r.bpm, r.primero) };
}
export function ondas(mono: Float32Array, hz: number): Ondas {
  const n = Math.ceil(mono.length / hz * COLUMNAS), g = new Float32Array(n), m = new Float32Array(n), t = new Float32Array(n), a = 1 - Math.exp(-2 * Math.PI * 180 / hz), b = 1 - Math.exp(-2 * Math.PI * 2400 / hz); let x = 0, z = 0;
  for (let i = 0; i < mono.length; i++) { const v = mono[i]!, c = Math.floor(i / hz * COLUMNAS); x += a * (v - x); z += b * (v - z); const mm = Math.abs(z - x), tt = Math.abs(v - z), gg = Math.abs(x); if (gg > g[c]!) g[c] = gg; if (mm > m[c]!) m[c] = mm; if (tt > t[c]!) t[c] = tt; }
  let alto = 1e-6; for (let i = 0; i < n; i++) alto = Math.max(alto, g[i]!, m[i]!, t[i]!); const octeto = (v: Float32Array, k: number) => Uint8Array.from(v, (q) => Math.min(255, Math.round(Math.pow(q / alto, 0.75) * 255 * k)));
  return { porSegundo: COLUMNAS, graves: octeto(g, 1), medios: octeto(m, 1), agudos: octeto(t, 1.15) };
}

// ───────── Lo que un DJ mira para mezclar ─────────
export const golpe = (bpm: number) => 60 / bpm;
/** En qué golpe va, contando desde el primero. Con decimales. */
export const golpeEn = (seg: number, a: Pick<Analisis, "bpm" | "primero">) => (seg - a.primero) * a.bpm / 60;
export const segDe = (g: number, a: Pick<Analisis, "bpm" | "primero">) => a.primero + g * 60 / a.bpm;
/** De -0,5 a 0,5 golpes: lo que va adelantado o atrasado B respecto a A. */
export function desfase(golpeA: number, golpeB: number): number { const d = golpeB - golpeA; return d - Math.round(d); }
/** Cuánto pegan dos tonos, de 0 a 1: el mismo, el de al lado o su pareja suenan bien juntos. */
export function pegan(a: string, b: string): number {
  const x = /^(\d+)([AB])$/.exec(a), y = /^(\d+)([AB])$/.exec(b); if (!x || !y) return 0.5; const d = Math.abs(Number(x[1]) - Number(y[1])), lejos = Math.min(d, 12 - d), otra = x[2] !== y[2];
  return lejos === 0 ? (otra ? 0.9 : 1) : lejos === 1 ? (otra ? 0.6 : 0.9) : lejos === 2 ? 0.5 : 0.2;
}
/** Qué tal va una canción después de otra: velocidad, tono y energía. De 0 a 100. */
export function siguiente(a: Analisis, b: Analisis): number {
  const r = Math.abs(Math.log2(b.bpm / a.bpm)), v = Math.max(0, 1 - Math.min(r, Math.abs(r - 1)) / 0.12), e = 1 - Math.min(1, Math.abs(b.energia - a.energia) / 6); return Math.round((v * 0.5 + pegan(a.tono, b.tono) * 0.35 + e * 0.15) * 100);
}
/** Lo que hay que acelerar B para ir al paso de A. Vale el doble y la mitad. */
export function iguala(bpmA: number, bpmB: number): number { let r = bpmA / bpmB; while (r > 1.42) r /= 2; while (r < 0.71) r *= 2; return r; }
