// GRAN_MUNDO_V2 - qué trozos hay que tener cerca, cuáles se piden antes y cuáles se sueltan.
// Sin motor: solo listas, para poder probarlo.
import { BIG_CHUNKS, chunkIndexAt, chunkKey } from "./worldgen";

/** Nivel de detalle de un trozo: 0 cerca (todo), 1 medio (terreno fino y árboles simples), 2 lejos (solo terreno). */
export type Lod = 0 | 1 | 2;
export const lodFor = (chunks: number): Lod => (chunks <= 1 ? 0 : chunks <= 2 ? 1 : 2);
export interface Wish { cx: number; cz: number; key: string; lod: Lod; ahead: boolean; distance: number }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Trozo en la dirección en que te mueves, para ir pidiéndolo antes de llegar. */
function aheadOf(px: number, pz: number, vx: number, vz: number): { cx: number; cz: number }[] {
  const speed = Math.hypot(vx, vz); if (speed < 1.5) return [];
  const dx = vx / speed, dz = vz / speed, out: { cx: number; cz: number }[] = [];
  const cx0 = chunkIndexAt(px), cz0 = chunkIndexAt(pz);
  for (const step of [2, 4, 6]) {
    const ax = clamp(cx0 + Math.round((dx * step * 100) / 100), 0, BIG_CHUNKS - 1), az = clamp(cz0 + Math.round((dz * step * 100) / 100), 0, BIG_CHUNKS - 1);
    for (let dz2 = -1; dz2 <= 1; dz2++) for (let dx2 = -1; dx2 <= 1; dx2++) out.push({ cx: clamp(ax + dx2, 0, BIG_CHUNKS - 1), cz: clamp(az + dz2, 0, BIG_CHUNKS - 1) });
  }
  return out;
}

/** Los trozos que deben estar cargados: radio alrededor del jugador y la franja hacia la que va. */
export function planChunks(px: number, pz: number, radius: number, vx = 0, vz = 0): Wish[] {
  const cx0 = chunkIndexAt(px), cz0 = chunkIndexAt(pz), ahead = new Set(aheadOf(px, pz, vx, vz).map((c) => chunkKey(c.cx, c.cz))), out: Wish[] = [];
  for (let dz = -radius; dz <= radius; dz++) for (let dx = -radius; dx <= radius; dx++) {
    const cx = cx0 + dx, cz = cz0 + dz; if (cx < 0 || cz < 0 || cx >= BIG_CHUNKS || cz >= BIG_CHUNKS) continue;
    const distance = Math.max(Math.abs(dx), Math.abs(dz)), key = chunkKey(cx, cz);
    out.push({ cx, cz, key, lod: lodFor(distance), ahead: ahead.has(key) && distance > 1, distance });
  }
  return out.sort((a, b) => Number(b.ahead) - Number(a.ahead) || a.distance - b.distance);
}

/** Lo que sobra: lo que ya no está en el plan y queda más lejos que el radio, con un trozo de margen. */
export function chunksToDrop(loaded: Iterable<string>, wanted: Iterable<string>): string[] {
  const keep = new Set(wanted); return [...loaded].filter((k) => !keep.has(k));
}

/** Cuántos trozos se pueden tener cargados a la vez con este radio: (2r+1)^2. */
export const chunkBudget = (radius: number) => (radius * 2 + 1) ** 2;
/** Distancia en metros a la que se deja de dibujar el terreno fino y entra el mapa lejano. */
export const farHideRadius = (radius: number) => (radius + 0.5) * 100;
