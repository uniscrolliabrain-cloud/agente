// Quién habla en cada momento, sacado del volumen de las dos voces, y el montaje que sale de ahí. Sin pantalla ni red.
// PODCAST_V1 - las voces llegan por separado, así que no hace falta adivinar hablantes ni depender de quién ponga la cara.
import type { VideoCut } from "../code-v1/adapters/CodeVideo";

export type Quien = "tu" | "ella";
export interface Turno { quien: Quien; desde: number; hasta: number }
/** Segundos de cada medida de volumen. */
export const PASO = 0.05;
const MAX_CORTES = 400, /** Medidas a cada lado que se promedian: una tos o un «ajá» no cuentan como hablar. */ ALREDEDOR = 6;

/** Volumen de una pista cada 50 ms, de 0 a 1. */
export function volumen(pcm: Int16Array, hz: number): number[] {
  const n = Math.round(hz * PASO), out: number[] = [];
  for (let at = 0; at < pcm.length; at += n) { let s = 0; const end = Math.min(pcm.length, at + n); for (let i = at; i < end; i += 1) { const v = pcm[i]! / 32768; s += v * v; } out.push(Math.sqrt(s / (end - at))); }
  return out;
}
/** Lo que suena de fondo, con un mínimo para no tomar el silencio por voz y un máximo por si no calla nunca. */
function umbral(v: readonly number[]): number { const o = [...v].sort((a, b) => a - b); return Math.min(0.05, Math.max(0.012, (o[Math.floor(o.length * 0.2)] ?? 0) * 3)); }

/** Cada voz medida contra su propio volumen de hablar, para que un micro más alto no se quede siempre el plano. */
function presencia(v: readonly number[]): number[] {
  const suelo = umbral(v), habla = v.filter((x) => x >= suelo).sort((a, b) => a - b), nivel = Math.max(suelo, habla[Math.floor(habla.length * 0.8)] ?? 0), suma = [0]; for (const x of v) suma.push(suma.at(-1)! + x);
  return v.map((_, i) => { const de = Math.max(0, i - ALREDEDOR), a = Math.min(v.length, i + ALREDEDOR + 1), media = (suma[a]! - suma[de]!) / (a - de); return media < suelo ? 0 : media / nivel; });
}

/** Turnos seguidos, sin huecos: en silencio se queda quien habló el último. Los más cortos que `minimo` no cambian el plano. */
export function turnos(tu: readonly number[], ella: readonly number[], minimo = 1.5): Turno[] {
  const n = Math.max(tu.length, ella.length), a = presencia(tu), b = presencia(ella); if (!n) return [];
  let sale: Turno[] = [];
  for (let i = 0; i < n; i += 1) {
    // Sin cascos, cada micro oye un poco del otro: manda quien está más cerca de su propia voz.
    const x = a[i] ?? 0, y = b[i] ?? 0, last = sale.at(-1), quien: Quien | null = x === 0 && y === 0 ? null : x >= y ? "tu" : "ella";
    if (!last) { sale.push({ quien: quien ?? "ella", desde: 0, hasta: (i + 1) * PASO }); continue; }
    if (quien && last.quien !== quien) { const at = i * PASO; last.hasta = at; sale.push({ quien, desde: at, hasta: (i + 1) * PASO }); } else last.hasta = (i + 1) * PASO;
  }
  const junta = (all: Turno[], corto: number): Turno[] => { const out: Turno[] = []; for (const t of all) { const last = out.at(-1); if (last && (last.quien === t.quien || t.hasta - t.desde < corto)) last.hasta = t.hasta; else out.push({ ...t }); } return out; };
  const primero = sale.find((t) => t.hasta - t.desde >= minimo); if (primero && sale[0] !== primero && sale[0]!.hasta - sale[0]!.desde < minimo) sale[0]!.quien = primero.quien;
  let corto = minimo; sale = junta(sale, corto);
  while (sale.length > MAX_CORTES) { corto *= 1.5; sale = junta(sale, corto); }
  return sale;
}

/** Cuánto va `video` por detrás de `voces`, en muestras, buscando `margen` a cada lado de `cerca`. Null si no se parecen bastante para fiarse. */
export function desfaseReal(voces: Float32Array, video: Float32Array, hz: number, cerca: number, margen: number): number | null {
  // Se compara un buen rato, no una vocal: una nota sostenida se parece a sí misma en muchos sitios.
  const n = Math.min(hz * 12, video.length); let de = -1, fuerza = 0;
  for (let i = 0; i + n <= video.length; i += Math.max(1, n >> 1)) { let e = 0; for (let k = i; k < i + n; k += 1) e += video[k]! ** 2; if (e > fuerza * 1.5) { fuerza = e; de = i; } }
  if (de < 0 || Math.sqrt(fuerza / n) < 0.004) return null;
  let mejor = 0, donde: number | null = null;
  // El vídeo siempre arranca después que las voces.
  for (let l = Math.max(0, cerca - margen); l <= cerca + margen; l += 1) { let xy = 0, yy = 0; for (let k = 0; k < n; k += 1) { const y = voces[de + k + l] ?? 0; xy += video[de + k]! * y; yy += y * y; } const r = xy / Math.sqrt(fuerza * yy + 1e-12); if (r > mejor) { mejor = r; donde = l; } }
  return mejor > 0.5 ? donde : null;
}

export interface Pista { id: string; /** Segundos que tarda su vídeo en empezar respecto a las voces. */ desfase: number; dura: number }
/** Los dos en grande, alternando: la imagen de quien habla y, debajo, las dos voces ya mezcladas. */
export function montaje(t: readonly Turno[], video: Partial<Record<Quien, Pista>>, voces: { id: string; dura: number }): VideoCut[] {
  const cortes: VideoCut[] = [];
  for (const turno of t) {
    const de = Math.max(0, turno.desde), a = Math.min(turno.hasta, voces.dura); if (a - de < 0.1) continue;
    const cabe = (p: Pista | undefined) => p !== undefined && a - p.desfase <= p.dura + 0.05 && de - p.desfase >= -0.3;
    const p = cabe(video[turno.quien]) ? video[turno.quien]! : [video.tu, video.ella].find(cabe);
    // Donde falta la imagen de los dos, se oye con el fondo liso.
    // Las primeras décimas, antes de que arranque el vídeo, se saltan: así boca y voz van juntas.
    if (!p) { cortes.push({ asset_id: voces.id, start: de, end: a }); continue; }
    const voz = Math.max(de, p.desfase), start = voz - p.desfase; if (a - voz < 0.1) continue;
    cortes.push({ asset_id: p.id, start, end: Math.min(p.dura, a - p.desfase), audio_id: voces.id, audio_start: voz });
  }
  return cortes;
}
