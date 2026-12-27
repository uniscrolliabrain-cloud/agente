// GRAN_MUNDO_V2 - el terreno del gran mundo: prado, lago inmenso, isla y bosque mágico.
// Solo matemáticas: sin motor, sin dibujo y sin azar. La misma semilla da siempre el mismo mundo.
import { BIG_CHUNK, BIG_CHUNKS, BIG_HALF } from "../../../../../../packages/domain/src/world-doc";

import { BOCA, CLAROS_BOSQUE, RAICES, SENDAS_BOSQUE, claroCercano } from "./bosque";

export { BIG_CHUNK, BIG_CHUNKS, BIG_HALF };
/** El agua del lago está a esta altura. Todo lo que quede por debajo está inundado. */
export const WATER_Y = 0;
/** De dónde sale el jugador y dónde está el mirador del prado. */
export const SPAWN: { x: number; z: number } = { x: -760, z: 20 };
const VIEWPOINT = { x: -660, z: -130, r: 95, h: 15 } as const;
/** El lago ocupa el centro y el este del mundo: unos 1,7 km de ancho por 1,6 km de fondo. */
export const LAKE = { x: 420, z: 20, rx: 850, rz: 780 } as const;
/** La isla, en medio del lago: unos 800 m de diámetro y casi toda cubierta de bosque. */
export const ISLAND = { x: 560, z: 40, r: 400 } as const;
export type Zone = "cristal" | "setas" | "flores" | "agua" | "noche";
export const ZONES: readonly Zone[] = ["cristal", "setas", "flores", "agua", "noche"];
const ZONE_LOOK: Record<Zone, { trunk: string; crown: string; ground: string }> = {
  cristal: { trunk: "#9fd9e8", crown: "#cdeff8", ground: "#7dbb8f" },
  setas: { trunk: "#f1dcc8", crown: "#e2677f", ground: "#8ab86a" },
  flores: { trunk: "#8c5a3c", crown: "#ff9ecb", ground: "#8fc463" },
  agua: { trunk: "#2f7f8c", crown: "#6fd0d8", ground: "#6fae8a" },
  noche: { trunk: "#4b3a78", crown: "#8a6fd0", ground: "#6f8f6a" },
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** De 0 en `a` a 1 en `b`. Con a > b sirve para bajar. */
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Azar con semilla: mezcla entera, sin Math.random. */
function hash(seed: number, x: number, z: number): number {
  let n = (seed ^ Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
/** Ruido suave de 0 a 1, continuo en todo el mapa. */
function noise(seed: number, x: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = hash(seed, i, j), b = hash(seed, i + 1, j), c = hash(seed, i, j + 1), d = hash(seed, i + 1, j + 1);
  return (a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv;
}
/** Ruido de varias capas: colinas grandes con detalles pequeños. */
function fbm(seed: number, x: number, z: number, oct = 4): number {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let o = 0; o < oct; o++) { sum += amp * noise(seed + o * 1013, x * f, z * f); norm += amp; amp *= 0.5; f *= 2.03; }
  return sum / norm;
}
/** Generador con semilla para repartir cosas dentro de un trozo. */
function rng(value: number): () => number {
  let s = value >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const chunkSeed = (seed: number, cx: number, cz: number) => (Math.imul(seed | 0, 2654435761) ^ Math.imul(cx + 101, 7919) ^ Math.imul(cz + 211, 104729)) | 0;

/** Cuánto pesa el lago en un punto: 0 fuera, 1 dentro. */
function lakeMask(seed: number, x: number, z: number): number {
  const lx = (x - LAKE.x) / LAKE.rx, lz = (z - LAKE.z) / LAKE.rz;
  return Math.hypot(lx, lz) + (fbm(seed + 71, x / 220, z / 220, 3) - 0.5) * 0.22;
}
/** Perfil de la cuenca de raíces, en un sector que se carga con los trozos de siempre. */
export function pesoRaices(x: number, z: number): number {
  const dx = (x - RAICES.x - 55) / 118, dz = (z - RAICES.z + 4) / 109;
  const r2 = dx * dx + dz * dz;
  return r2 < 1 ? 1 - ss(0.52, 1, r2) : 0;
}

/** Distancia a la isla: 0 en el centro, 1 en su borde nominal. */
function islandMask(seed: number, x: number, z: number): number {
  return Math.hypot(x - ISLAND.x, z - ISLAND.z) / ISLAND.r + (fbm(seed + 191, x / 120, z / 120, 2) - 0.5) * 0.2;
}
/** Altura del suelo en metros. Continua en todo el mapa: dos trozos vecinos comparten el mismo borde. */
export function heightAt(seed: number, x: number, z: number): number {
  let h = 7.5 + (fbm(seed, x / 300, z / 300, 4) - 0.5) * 12;
  h += (fbm(seed ^ 0x5bd1, x / 70, z / 70, 2) - 0.5) * 1.4;
  const vd = Math.hypot(x - VIEWPOINT.x, z - VIEWPOINT.z);
  h += VIEWPOINT.h * Math.exp(-(vd * vd) / (VIEWPOINT.r * VIEWPOINT.r));
  // El fondo del lago: hondo en todo el óvalo hasta el borde y sube suave en la orilla.
  h -= ss(1.06, 0.86, lakeMask(seed, x, z)) * 26;
  // La isla: una meseta de 20 m sobre el agua, con playa suave alrededor.
  h += ss(1.3, 0.72, islandMask(seed, x, z)) * 40;
  const edge = Math.max(Math.abs(x), Math.abs(z)) + (fbm(seed + 311, x / 400, z / 400, 3) - 0.5) * 260;
  h += ss(1380, 1960, edge) * (70 + fbm(seed + 433, x / 180, z / 180, 3) * 110);
  const px = x - BOCA.x, pz = z - BOCA.z, pit2 = px * px + pz * pz;
  if (pit2 < 30 * 30) h -= 11.5 * (1 - ss(5 * 5, 30 * 30, pit2));
  const roots = pesoRaices(x, z);
  if (roots > 0) h = h * (1 - roots) + roots * (4 + 3 * fbm(seed + 1921, x / 43, z / 43, 2));
  return h;
}
/** Pendiente en grados: para saber si una ladera es roca o hierba. */
export function slopeAt(seed: number, x: number, z: number): number {
  const d = 2, dx = heightAt(seed, x + d, z) - heightAt(seed, x - d, z), dz = heightAt(seed, x, z + d) - heightAt(seed, x, z - d);
  return (Math.atan(Math.hypot(dx, dz) / (2 * d)) * 180) / Math.PI;
}
export type Surface = "prado" | "arena" | "agua" | "fondo" | "bosque" | "monte" | "nieve";
/** Qué hay en el suelo de un punto. `agua` es orilla poco honda; `fondo`, lo que queda debajo. */
export function surfaceAt(seed: number, x: number, z: number): Surface {
  const h = heightAt(seed, x, z);
  if (h < -0.9) return "fondo";
  if (h < 0) return "agua";
  if (h < 0.75) return "arena";
  if (pesoRaices(x, z) > 0.18) return "bosque";
  if (h > 96) return "nieve";
  if (h > 46) return "monte";
  if (islandMask(seed, x, z) < 0.96) return "bosque";
  return "prado";
}
/** Zona del bosque mágico según el rumbo desde el centro de la isla. */
export function zoneAt(seed: number, x: number, z: number): Zone {
  if (pesoRaices(x, z) > 0.18) return "noche";
  const a = Math.atan2(z - ISLAND.z, x - ISLAND.x) + (fbm(seed + 811, x / 90, z / 90, 2) - 0.5) * 0.5;
  const turn = ((a / (Math.PI * 2)) % 1 + 1) % 1;
  return ZONES[Math.floor(turn * ZONES.length) % ZONES.length]!;
}
export const zoneLook = (zone: Zone) => ZONE_LOOK[zone];
/** Altura de las olas del lago. El barco flota sobre estas mismas olas. */
export function waveAt(x: number, z: number, t: number): number {
  return 0.12 * Math.sin(x * 0.33 + t * 1.6) + 0.08 * Math.sin(z * 0.27 - t * 1.1) + 0.04 * Math.sin((x + z) * 0.6 + t * 2.3);
}
/** Posición de un trozo: de 0 a 39 en cada eje. */
export const chunkIndexAt = (v: number) => clamp(Math.floor((v + BIG_HALF) / BIG_CHUNK), 0, BIG_CHUNKS - 1);
export const chunkKey = (cx: number, cz: number) => `${cx},${cz}`;
export const chunkOrigin = (cx: number, cz: number) => ({ x: cx * BIG_CHUNK - BIG_HALF, z: cz * BIG_CHUNK - BIG_HALF });
/** El muelle: sale de la orilla oeste del lago y entra en el agua. Siempre en el mismo sitio con la misma semilla. */
export interface Dock { x: number; z: number; length: number; width: number; box: { x: number; z: number; ry: number } }
const docks = new Map<number, Dock>();
export function dockOf(seed: number): Dock {
  const saved = docks.get(seed); if (saved) return saved;
  let shore = Math.round(LAKE.x - LAKE.rx);
  for (let x = Math.round(LAKE.x - LAKE.rx - 150); x < LAKE.x; x++) if (heightAt(seed, x, 20) < 0) { shore = x; break; }
  // La orilla oeste del lago: la tierra queda al oeste y el agua al este, así que el muelle entra hacia el este.
  const dock: Dock = { x: shore + 6, z: 20, length: 30, width: 4.4, box: { x: shore + 19, z: 20, ry: 90 } };
  docks.set(seed, dock); return dock;
}
/** ¿Está libre de cosas este punto? Se usa para no poner árboles encima del muelle ni del jugador. */
function clearSpot(seed: number, x: number, z: number): boolean {
  const dock = dockOf(seed);
  if (Math.abs(z - dock.z) < 5 && x > dock.x - dock.length / 2 - 8 && x < dock.x + dock.length / 2 + 8) return false;
  if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 7) return false;
  return true;
}

export type PropKind = "arbol" | "pino" | "gigante" | "seta" | "flor" | "hierba" | "roca" | "junco" | "concha" | "rebote" | "luz";
export interface Prop { id: string; kind: PropKind; x: number; z: number; y: number; s: number; ry: number; color: string; color2: string; zone?: Zone }
const FLOWER_COLORS = ["#ffffff", "#ffd84d", "#ff8fb8", "#b07bff", "#ff6b5c", "#6fb8ff"] as const;
/** Las cosas que crecen y se recogen en un trozo de 100 x 100 m. Dependen solo de la semilla y del trozo. */
export function chunkProps(seed: number, cx: number, cz: number): Prop[] {
  const { x: ox, z: oz } = chunkOrigin(cx, cz), rnd = rng(chunkSeed(seed, cx, cz)), out: Prop[] = [];
  const counts: Partial<Record<PropKind, number>> = {};
  const cap: Partial<Record<PropKind, number>> = { hierba: 64, flor: 40, arbol: 10, pino: 8, gigante: 3, seta: 8, roca: 6, junco: 22, concha: 3, rebote: 4, luz: 12 };
  const add = (kind: PropKind, i: number, x: number, z: number, y: number, s: number, ry: number, color: string, color2: string, zone?: Zone) => {
    const n = counts[kind] ?? 0; if (n >= (cap[kind] ?? 0)) return;
    counts[kind] = n + 1;
    out.push({ id: `${cx},${cz},${i}`, kind, x, z, y, s, ry, color, color2, ...(zone ? { zone } : {}) });
  };
  const belongs = (x: number, z: number) => x >= ox && x < ox + BIG_CHUNK && z >= oz && z < oz + BIG_CHUNK;
  for (const [i, claro] of CLAROS_BOSQUE.entries()) {
    const { x, z, tono, capa } = claro;
    const light = capa === "raices" ? "#8debc4" : "#ffd78f";
    const crown = tono === "tension" ? "#705499" : tono === "ternura" ? "#fd93ad" : "#85a7e8";
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2, px = x + Math.cos(a) * 9, pz = z + Math.sin(a) * 9;
      if (!belongs(px, pz)) continue;
      const kind = k === 4 ? "gigante" : k % 2 ? "luz" : "seta";
      out.push({ id: `bosque:${i}:${k}`, kind, x: px, z: pz, y: heightAt(seed, px, pz), s: k === 4 ? 1 : 1.15,
        ry: a, color: k === 4 ? "#5d486a" : k % 2 ? light : crown, color2: k === 4 ? crown : "#ffe0bb" });
    }
  }
  for (let i = 0; i < 230; i++) {
    const x = ox + rnd() * BIG_CHUNK, z = oz + rnd() * BIG_CHUNK, roll = rnd(), size = rnd(), turn = rnd() * Math.PI * 2, tint = rnd();
    if (!clearSpot(seed, x, z)) continue;
    if (claroCercano(x, z, 7)) continue;
    const surface = surfaceAt(seed, x, z), y = heightAt(seed, x, z);
    if (pesoRaices(x, z) > 0.32) {
      if (roll < 0.08) add("arbol", i, x, z, y, 0.9 + size, turn, "#615583", tint > 0.5 ? "#346f73" : "#7164a0");
      else if (roll < 0.19) add("seta", i, x, z, y, 0.7 + size * 1.1, turn, tint > 0.5 ? "#8dd8b1" : "#926fd0", "#ddd2fb", "noche");
      else if (roll < 0.29) add("luz", i, x, z, y, 0.6 + size * 0.5, turn, "#a2ebd2", "#427f83", "noche");
      else if (roll < 0.54) add("hierba", i, x, z, y, 0.5 + size * 0.6, turn, "#4e8d77", "#73b19b");
      continue;
    }
    if (y > 52) { if (roll < 0.05) add("roca", i, x, z, y, 0.8 + size * 1.6, turn, "#9a9ea7", "#868b95"); continue; }
    if (surface === "prado") {
      if (roll < 0.09) {
        const pine = fbm(seed + 555, x / 140, z / 140, 2) > 0.55;
        if (pine) add("pino", i, x, z, y, 0.85 + size * 0.7, turn, "#6f4a2c", "#2f7d4a");
        else add("arbol", i, x, z, y, 0.85 + size * 0.8, turn, "#7a5230", tint > 0.5 ? "#4f9e3f" : "#63ad45");
      } else if (roll < 0.12) add("roca", i, x, z, y, 0.5 + size * 1.1, turn, "#9a9ea7", "#868b95");
      else if (roll < 0.45) add("hierba", i, x, z, y, 0.6 + size * 0.6, turn, "#6fae3f", "#8cc457");
      else if (roll < 0.66) {
        const patch = Math.floor(fbm(seed + 900, x / 45, z / 45, 2) * 60) % FLOWER_COLORS.length;
        const c = FLOWER_COLORS[(patch + (tint > 0.7 ? 1 : 0)) % FLOWER_COLORS.length]!;
        add("flor", i, x, z, y, 0.7 + size * 0.5, turn, c, "#4f8f3a");
      }
    } else if (surface === "arena") {
      if (roll < 0.10) add("hierba", i, x, z, y, 0.5 + size * 0.4, turn, "#a9b860", "#c7cf7d");
      else if (roll < 0.16) add("concha", i, x, z, y, 0.6 + size * 0.5, turn, "#fff0e0", "#ffd0c0");
    } else if (surface === "agua") {
      if (roll < 0.36) add("junco", i, x, z, y, 0.8 + size * 0.7, turn, "#3d7a3a", "#79a84a");
    } else if (surface === "bosque") {
      const zone = zoneAt(seed, x, z), look = zoneLook(zone);
      if (zone === "setas" && roll < 0.035) add("rebote", i, x, z, y, 1.15 + size * 0.5, turn, BOUNCE_COLORS[Math.floor(tint * BOUNCE_COLORS.length) % BOUNCE_COLORS.length]!, "#fff0e0", zone);
      else if (roll < 0.055) add("gigante", i, x, z, y, 0.85 + size * 0.5, turn, look.trunk, look.crown, zone);
      else if (roll < 0.14) add("seta", i, x, z, y, 0.7 + size * 1.4, turn, zone === "setas" ? (tint > 0.5 ? "#e2677f" : "#b07bff") : "#e8cfc0", "#fff4ea", zone);
      else if (roll < 0.19) add("roca", i, x, z, y, 0.5 + size, turn, zone === "cristal" ? "#9fd9e8" : "#9a9ea7", "#868b95", zone);
      else if (roll < 0.52) add("hierba", i, x, z, y, 0.6 + size * 0.6, turn, look.ground, "#a6d47a", zone);
      else if (roll < 0.70) add("flor", i, x, z, y, 0.75 + size * 0.6, turn, zone === "flores" ? (tint > 0.5 ? "#ff9ecb" : "#ffd84d") : FLOWER_COLORS[Math.floor(tint * FLOWER_COLORS.length) % FLOWER_COLORS.length]!, look.ground, zone);
      else if (zone === "setas" && roll < 0.78) add("luz", i, x, z, y, 0.85 + size * 0.5, turn, tint > 0.5 ? "#b6ff7a" : "#7af0ff", "#3a7a4a", zone);
    }
  }
  return out;
}
/** Las tres calidades de imagen. La automática elige una según el móvil y puede bajar si va lento. */
export type Quality = "alta" | "media" | "baja";
export interface QualityLook { dpr: number; radius: number; terrainSeg: number; shadows: number; shadowDistance: number }
export const QUALITY: Record<Quality, QualityLook> = {
  alta: { dpr: 2, radius: 4, terrainSeg: 24, shadows: 2048, shadowDistance: 85 },
  media: { dpr: 1.5, radius: 3, terrainSeg: 24, shadows: 1024, shadowDistance: 60 },
  baja: { dpr: 1, radius: 2, terrainSeg: 16, shadows: 0, shadowDistance: 0 },
};
/** La calidad que pide el aparato: lo grande y con muchos núcleos va en alta; lo sencillo, en baja. */
export function pickQuality(info: { cores?: number; memory?: number; coarse?: boolean }): Quality {
  const cores = info.cores ?? 4, memo = info.memory ?? 4;
  if (!info.coarse && cores >= 8) return "alta";
  if (cores >= 6 || memo >= 6) return "media";
  return "baja";
}
/** Trozo de terreno de un punto. Los trozos con el centro dentro de `hide` no salen en el mapa lejano. */
export interface FarCell { x: number; z: number; y: number; color: string }
const FAR_COLOR: Record<Surface, string> = { prado: "#7dbb4f", arena: "#e6c488", agua: "#3f8fb0", fondo: "#3f8fb0", bosque: "#5f9e4f", monte: "#9a9ea7", nieve: "#e8eef2" };
export function farCells(seed: number, playerX: number, playerZ: number, hide: number, step = 100): FarCell[] {
  const out: FarCell[] = [], n = Math.ceil((BIG_HALF * 2) / step);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -BIG_HALF + (i + 0.5) * step, z = -BIG_HALF + (j + 0.5) * step;
    if (Math.max(Math.abs(x - playerX), Math.abs(z - playerZ)) < hide) continue;
    const y = heightAt(seed, x, z);
    if (y < -12) continue;
    const surface = surfaceAt(seed, x, z);
    out.push({ x, z, y: surface === "agua" ? WATER_Y - 0.4 : y, color: FAR_COLOR[surface] });
  }
  return out;
}

// ───────── Fase 2: trepar, tirolina, caminos de colores y bosque de setas ─────────
/** Altura del tronco de un árbol gigante: de 40 a 80 m según su tamaño. */
export const giantHeight = (s: number) => 44 * s + 4;
/** Cómo se trepa un árbol gigante: a qué altura está la plataforma de la copa y cuánto ocupa. */
export function treeClimb(p: Prop): { topH: number; restY: number; trunk: number; platform: number } {
  const topH = giantHeight(p.s) * 0.72;
  return { topH, restY: p.y + topH, trunk: 2.62 * p.s, platform: 5.4 * p.s };
}
/** Setas que lanzan hacia arriba: cada color, una altura. */
export const BOUNCE_COLORS = ["#ff5c5c", "#b07bff", "#5cc8ff"] as const;
export const BOUNCE_HEIGHT: Record<string, number> = { "#ff5c5c": 8, "#b07bff": 14, "#5cc8ff": 20 };
export const bounceTop = (p: Prop) => p.y + 1.5 * p.s;
export const bounceRadius = (p: Prop) => 2.3 * p.s;

/** La tirolina: sale del mirador y baja por el prado hasta una torre de madera junto al camino del muelle. */
export interface ZipLine { a: { x: number; y: number; z: number }; b: { x: number; y: number; z: number }; deckA: number; platB: number; length: number }
const zips = new Map<number, ZipLine>();
export function zipLineOf(seed: number): ZipLine {
  const saved = zips.get(seed); if (saved) return saved;
  const ax = -660, az = -110, bx = -480, bz = 20, deckA = heightAt(seed, ax, az) + 0.5, platB = heightAt(seed, bx, bz) + 4.6;
  const ay = deckA + 2.6; let by = platB + 2.0;
  // El cable nunca baja a menos de 2,6 m del suelo: si hace falta se sube la torre del final.
  for (let pass = 0; pass < 4; pass++) for (let i = 1; i < 200; i++) {
    const t = i / 200, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t, need = heightAt(seed, x, z) + 2.6;
    if (y < need) by += (need - y) / Math.max(t, 0.15);
  }
  const zip: ZipLine = { a: { x: ax, y: ay, z: az }, b: { x: bx, y: by, z: bz }, deckA, platB, length: Math.hypot(bx - ax, by - ay, bz - az) };
  zips.set(seed, zip); return zip;
}

/** Los tres caminos de colores: salen de la orilla oeste de la isla y llevan a tres zonas del bosque. */
export const PATH_COLORS = ["#6fe3ff", "#ff6fb5", "#ffd84d"] as const;
export interface PathTile { id: number; x: number; z: number; y: number; color: string; zone: Zone }
export interface ColorPath { zone: Zone; color: string; tiles: PathTile[] }
const PATH_ZONES: readonly Zone[] = ["cristal", "setas", "flores"];
const pathCache = new Map<number, ColorPath[]>();
/** Dónde se baja del barco en la isla: la primera tierra firme de la orilla oeste. */
export function islandLanding(seed: number): { x: number; z: number } {
  for (let x = ISLAND.x - ISLAND.r - 80; x < ISLAND.x; x += 2) if (heightAt(seed, x, 40) > 0.6) return { x, z: 40 };
  return { x: ISLAND.x - ISLAND.r, z: 40 };
}
export function pathsOf(seed: number): ColorPath[] {
  const saved = pathCache.get(seed); if (saved) return saved;
  const landing = islandLanding(seed);
  const out: ColorPath[] = PATH_ZONES.map((zone, k) => {
    // El final del camino: lo más lejos de la orilla que se pueda pisar dentro de esa zona.
    let best = { x: ISLAND.x + Math.cos((k + 0.5) * 1.2566) * 90, z: ISLAND.z + Math.sin((k + 0.5) * 1.2566) * 90 };
    let far = -1;
    for (let a = 0; a < 360; a += 4) { const rad = (a * Math.PI) / 180; for (const rr of [344, 312, 280, 248, 216, 184, 152, 120, 88]) { const x = ISLAND.x + Math.cos(rad) * rr, z = ISLAND.z + Math.sin(rad) * rr; if (zoneAt(seed, x, z) !== zone || heightAt(seed, x, z) < 1.2 || surfaceAt(seed, x, z) !== "bosque") continue; const d = Math.hypot(x - landing.x, z - landing.z); if (d > far) { best = { x, z }; far = d; } } }
    const p0 = { x: landing.x + 2, z: landing.z + (k === 1 ? 0 : k === 0 ? 5 : -5) }, p2 = best, mx = (p0.x + p2.x) / 2, mz = (p0.z + p2.z) / 2, dx = p2.x - p0.x, dz = p2.z - p0.z, d = Math.hypot(dx, dz) || 1, bend = (k - 1) * 30;
    const p1 = { x: mx - (dz / d) * bend + (ISLAND.x - mx) * 0.12, z: mz + (dx / d) * bend + (ISLAND.z - mz) * 0.12 };
    const color = PATH_COLORS[k]!, tiles: PathTile[] = [];
    let next = 2.5, run = 0, last = { x: p0.x, z: p0.z }, id = k * 1000;
    for (let i = 1; i <= 600; i++) {
      const t = i / 600, u = 1 - t, x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, z = u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z;
      run += Math.hypot(x - last.x, z - last.z); last = { x, z };
      if (run < next) continue; next += 3.6;
      const y = heightAt(seed, x, z), s = surfaceAt(seed, x, z);
      if (y < 0.3 || s === "agua" || s === "fondo") continue;
      tiles.push({ id: id++, x, z, y: y + 0.08, color, zone });
    }
    return { zone, color, tiles };
  });
  pathCache.set(seed, out);
  return out;
}

/** Sendas de la campaña, separadas del contrato de los tres caminos clásicos. */
export function sendasDelBosque(seed: number): ColorPath[] {
  const out: ColorPath[] = [];
  for (const [i, [from, to]] of SENDAS_BOSQUE.entries()) {
    const a = CLAROS_BOSQUE.find(c => c.id === from), b = CLAROS_BOSQUE.find(c => c.id === to);
    if (!a || !b) continue;
    const zone = a.capa === "raices" ? "noche" : "flores";
    const color = a.capa === "raices" ? "#98e8c1" : "#efb96b";
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 4), tiles: PathTile[] = [];
    for (let j = 0; j < steps; j++) {
      const t = j / steps, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
      tiles.push({ id: 10000 + i * 1000 + j, x, z, y: heightAt(seed, x, z) + 0.07, color, zone });
    }
    out.push({ zone, color, tiles });
  }
  pathCache.set(seed, out); return out;
}
/** Baldosas de camino que pisa un punto. */
export function nearPathTiles(paths: readonly ColorPath[], x: number, z: number, r: number): PathTile[] {
  const out: PathTile[] = [], r2 = r * r;
  for (const p of paths) for (const t of p.tiles) { const dx = t.x - x, dz = t.z - z; if (dx * dx + dz * dz <= r2) out.push(t); }
  return out;
}
/** Un camino pisado se enciende y se apaga solo a los dos segundos y medio. */
export const TRAIL_SECONDS = 2.4;
export const trailBrightness = (age: number) => clamp(1 - age / TRAIL_SECONDS, 0, 1);
