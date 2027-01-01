// GRAN_MUNDO_V2 - el motor del mundo abierto: dibuja los trozos cercanos, olvida los lejanos y mueve al jugador,
// al barco y a la cámara. Usa PlayCanvas y el muñeco de siempre: es el mismo juego, con un mundo mucho más grande.
import { txt } from "../../../i18n";
import * as pc from "playcanvas";
import type { BigPiece } from "../../../../../../packages/domain/src/world-doc";
import type { CameraView, CharacterDraft, SceneSettings } from "../contracts";
import { alturaCiudad, cabeCiudad, enCiudad } from "./campus/ciudad-datos"; // CIUDAD_V1
import { alturaCampus, cabeCampus, Campus, dentroCampus, hundido, ORIGEN } from "./campus/campus"; // CAMPUS_V1
import { Indice, type Solido, type Suelo } from "./campus/solidos";
import { colorsOf, bodyOf } from "./build-catalog";
import type { WorldCharacter } from "./characters";
import { Aura, CARGA } from "./aura";
import { Construido, modelOf } from "./construido";
import { person } from "./doc";
import { CLAROS_BOSQUE, RAICES, claroCercano } from "./bosque";
import type { LaberintoRamal } from "./bosque-laberinto";
import { FENOMENOS, momentoFenomeno, type Fenomeno } from "./bosque-fenomenos";
import { ARBOLEDA, ESTACIONES_BOSQUE, pasoBandada, type EstacionBosque } from "./bosque-estaciones";
import { dentroExcursion, suelosDeLasCopas, type ExcursionBosque } from "./bosque-excursiones";
import { TALLAS_ARCHIVO, type GlifoArchivo } from "./bosque-archivo";
import type { Acompanante, Montura } from "./coop";
import { Gear, type GearView } from "./gear";
import { fovOf, lookOf, type ActorNow, type Ground, type Pose } from "./rodaje";
import { dollKey, makeDoll, type Doll } from "./doll";
import { porDentro } from "./modelos";
import { haceFiguraHecha } from "./figura-hecha";
import { tierraFirme } from "./viaje";
import { haceFigura, trazaDe } from "./campus/figura"; // CAMPUS_V1
import type { GameSoundEvent } from "./sound-rules";
import { chunksToDrop, farHideRadius, planChunks, type Lod, type Wish } from "./streaming";
import { chunkIndexAt, BIG_CHUNK, BIG_HALF, bounceRadius, bounceTop, BOUNCE_HEIGHT, chunkProps, dockOf, farCells, giantHeight, heightAt, ISLAND, nearPathTiles, pathsOf, pesoRaices, pickQuality, QUALITY, sendasDelBosque, SPAWN, surfaceAt, trailBrightness, TRAIL_SECONDS, treeClimb, WATER_Y, waveAt, zipLineOf, zoneAt, zoneLook, type ColorPath, type PathTile, type Prop, type PropKind, type Quality, type Surface, type ZipLine } from "./worldgen";

const rad = Math.PI / 180, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ───────── Color y geometría ─────────
const lin = (v: number) => Math.pow(Math.max(0, Math.min(1, v)), 2.2);
const tones = new Map<string, [number, number, number]>();
function rgb(hex: string): [number, number, number] {
  let c = tones.get(hex);
  if (!c) { const n = parseInt(hex.slice(1), 16); c = [lin(((n >> 16) & 255) / 255), lin(((n >> 8) & 255) / 255), lin((n & 255) / 255)]; tones.set(hex, c); }
  return c;
}
/** Mezcla dos colores: 0 es `a` y 1 es `b`. */
function mix(a: string, b: string, t: number): string {
  const x = rgb(a), y = rgb(b), c = (i: number) => Math.round(Math.pow(x[i]! + (y[i]! - x[i]!) * t, 1 / 2.2) * 255).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
}

/** Junta triángulos sueltos en una sola malla: un trozo entero se dibuja en una llamada. */
class Geo {
  pos: number[] = []; nor: number[] = []; col: number[] = []; idx: number[] = [];
  get tris() { return this.idx.length / 3; }
  /** Añade un triángulo. Con `out`, gira la cara para que mire hacia fuera de ese punto. */
  add(a: number[], b: number[], c: number[], hex: string, k = 1, out?: number[]) {
    let ux = b[0]! - a[0]!, uy = b[1]! - a[1]!, uz = b[2]! - a[2]!, vx = c[0]! - a[0]!, vy = c[1]! - a[1]!, vz = c[2]! - a[2]!;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (out) { const dx = (a[0]! + b[0]! + c[0]!) / 3 - out[0]!, dy = (a[1]! + b[1]! + c[1]!) / 3 - out[1]!, dz = (a[2]! + b[2]! + c[2]!) / 3 - out[2]!; if (nx * dx + ny * dy + nz * dz < 0) { const t = b; b = c; c = t; nx = -nx; ny = -ny; nz = -nz; } }
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const [r, g, bl] = rgb(hex), base = this.pos.length / 3;
    for (const p of [a, b, c]) { this.pos.push(p[0]!, p[1]!, p[2]!); this.nor.push(nx, ny, nz); this.col.push(r * k, g * k, bl * k, 1); }
    this.idx.push(base, base + 1, base + 2);
  }
  quad(a: number[], b: number[], c: number[], d: number[], hex: string, k = 1, out?: number[]) { this.add(a, b, c, hex, k, out); this.add(a, c, d, hex, k, out); }
  mesh(device: pc.GraphicsDevice): pc.Mesh {
    const m = new pc.Mesh(device); m.setPositions(this.pos); m.setNormals(this.nor); m.setColors(this.col); m.setIndices(this.idx); m.update(pc.PRIMITIVE_TRIANGLES); return m;
  }
}
type P3 = [number, number, number];
const at = (x: number, y: number, z: number): number[] => [x, y, z];
/** Caja con base en `y0`. `ry` la gira alrededor del eje vertical. */
function box(g: Geo, cx: number, y0: number, cz: number, w: number, h: number, d: number, hex: string, ry = 0) {
  const hw = w / 2, hd = d / 2, cs = Math.cos(ry), sn = Math.sin(ry), P = (x: number, y: number, z: number) => [cx + x * cs + z * sn, y, cz - x * sn + z * cs], c: P3 = [cx, y0 + h / 2, cz];
  const p = [P(-hw, y0, -hd), P(hw, y0, -hd), P(hw, y0, hd), P(-hw, y0, hd), P(-hw, y0 + h, -hd), P(hw, y0 + h, -hd), P(hw, y0 + h, hd), P(-hw, y0 + h, hd)];
  g.quad(p[0]!, p[1]!, p[2]!, p[3]!, hex, 0.75, c); g.quad(p[4]!, p[5]!, p[6]!, p[7]!, hex, 1.12, c);
  g.quad(p[0]!, p[1]!, p[5]!, p[4]!, hex, 0.9, c); g.quad(p[1]!, p[2]!, p[6]!, p[5]!, hex, 0.98, c);
  g.quad(p[2]!, p[3]!, p[7]!, p[6]!, hex, 0.85, c); g.quad(p[3]!, p[0]!, p[4]!, p[7]!, hex, 0.94, c);
}
/** Cono o tronco de cono (`topR` > 0) con la base en `baseY`. */
function cone(g: Geo, cx: number, baseY: number, cz: number, r: number, h: number, sides: number, hex: string, rot = 0, topR = 0) {
  const c: P3 = [cx, baseY + h / 2, cz], lo: number[][] = [], hi: number[][] = [];
  for (let i = 0; i < sides; i++) { const a = rot + (i / sides) * Math.PI * 2; lo.push(at(cx + Math.cos(a) * r, baseY, cz + Math.sin(a) * r)); hi.push(at(cx + Math.cos(a) * topR, baseY + h, cz + Math.sin(a) * topR)); }
  const apex = at(cx, baseY + h, cz);
  for (let i = 0; i < sides; i++) { const j = (i + 1) % sides, k = 0.84 + (i % 2) * 0.12; if (topR > 0) g.quad(lo[i]!, lo[j]!, hi[j]!, hi[i]!, hex, k, c); else g.add(lo[i]!, lo[j]!, apex, hex, k, c); }
  if (topR > 0) for (let i = 0; i < sides; i++) g.add(hi[i]!, hi[(i + 1) % sides]!, apex, hex, 1.1, c);
}
/** Bola de pocas caras (octaedro): setas, rocas y copas redondas. */
function blob(g: Geo, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, hex: string) {
  const c: P3 = [cx, cy, cz], T = at(cx, cy + ry, cz), B = at(cx, cy - ry, cz), E = at(cx + rx, cy, cz), W = at(cx - rx, cy, cz), S = at(cx, cy, cz + rz), N = at(cx, cy, cz - rz);
  for (const [a, b] of [[T, E], [T, S], [T, W], [T, N], [B, E], [B, S], [B, W], [B, N]] as const) g.add(a, b, b === E ? S : b === S ? W : b === W ? N : E, hex, 1, c);
}
/** Hoja o brizna: planos cruzados que se ven desde cualquier lado. */
function blade(g: Geo, cx: number, baseY: number, cz: number, w: number, h: number, hex: string, ry: number) {
  for (const turn of [0, Math.PI / 3, (Math.PI * 2) / 3]) {
    const a = ry + turn, dx = Math.cos(a) * w / 2, dz = Math.sin(a) * w / 2, nx = Math.sin(a), nz = -Math.cos(a);
    const out = [cx + nx, baseY + h * 0.4, cz + nz];
    g.quad(at(cx - dx, baseY, cz - dz), at(cx + dx, baseY, cz + dz), at(cx + dx * 0.25, baseY + h, cz + dz * 0.25), at(cx - dx * 0.25, baseY + h, cz - dz * 0.25), hex, 1, out);
  }
}

/** Barra o cable entre dos puntos del espacio: postes, vigas y el cable de la tirolina. */
function bar(g: Geo, a: number[], b: number[], w: number, hex: string) {
  const mid = [(a[0]! + b[0]!) / 2, (a[1]! + b[1]!) / 2, (a[2]! + b[2]!) / 2];
  const dx = b[0]! - a[0]!, dy = b[1]! - a[1]!, dz = b[2]! - a[2]!, l = Math.hypot(dx, dy, dz) || 1, ux = dx / l, uy = dy / l, uz = dz / l;
  let px = -uz, pz = ux; const pl = Math.hypot(px, pz); if (pl < 1e-4) { px = 1; pz = 0; } else { px /= pl; pz /= pl; }
  const qx = uy * pz, qy = uz * px - ux * pz, qz = -uy * px, h = w / 2;
  const off = (p: number[], sx: number, sy: number) => [p[0]! + (px * sx + qx * sy) * h, p[1]! + qy * sy * h, p[2]! + (pz * sx + qz * sy) * h];
  const r1 = off(a, 1, 0), r2 = off(a, 0, 1), r3 = off(a, -1, 0), r4 = off(a, 0, -1), t1 = off(b, 1, 0), t2 = off(b, 0, 1), t3 = off(b, -1, 0), t4 = off(b, 0, -1);
  g.quad(r1, t1, t2, r2, hex, 1, mid); g.quad(r2, t2, t3, r3, hex, 0.95, mid); g.quad(r3, t3, t4, r4, hex, 0.9, mid); g.quad(r4, t4, t1, r1, hex, 0.92, mid);
}

/** Piezas grandes y sencillas que permiten reconocer cada claro al llegar por el sendero. */
function dibujaClaro(g: Geo, id: string, x: number, y: number, z: number) {
  const piedra = "#74677e", arcilla = "#bd8869", madera = "#785c47";
  const banco = (dx: number, dz: number) => {
    box(g, x + dx, y + 0.6, z + dz, 3.2, 0.23, 0.87, madera);
    for (const lado of [-1, 1]) box(g, x + dx + lado * 1.15, y, z + dz, 0.38, 0.62, 0.68, piedra);
  };
  const cuenco = (dx: number, dz: number, color: string) => {
    cone(g, x + dx, y + 0.17, z + dz, 0.42, 0.32, 8, arcilla, 0, 0.71);
    blob(g, x + dx, y + 0.49, z + dz, 0.55, 0.045, 0.55, color);
  };
  const arco = (left: string, right: string) => {
    bar(g, at(x - 2.4, y, z), at(x - 1.3, y + 4.3, z), 0.75, left);
    bar(g, at(x + 2.4, y, z), at(x + 1.3, y + 4.3, z), 0.75, left);
    bar(g, at(x - 1.4, y + 4.1, z), at(x + 1.4, y + 4.1, z), 0.65, right);
  };
  if (id === "umbral") banco(0, 0);
  else if (id === "vivero") {
    const verde = "#a0c983";
    for (let i = 0; i < 3; i++) {
      const px = x + i * 1.6 - 1.6;
      box(g, px, y, z, 0.23, 0.9 + i * 0.6, 0.23, madera);
      blob(g, px, y + 0.9 + i * 0.6, z, 1.03, 0.10, 0.45, verde);
    }
  } else if (id === "estanque") {
    blob(g, x, y + 0.14, z, 3.5, 0.14, 2.8, "#498d9c");
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; blob(g, x + 3.55 * Math.cos(a), y + 0.28, z + 2.8 * Math.sin(a), 0.6, 0.35, 0.47, piedra); }
  } else if (id === "alamo") {
    for (let i = 0; i < 3; i++) box(g, x + i - 1, y + 1 + i * 0.58, z, 0.78, 0.45, 0.64, "#bf9cca");
    banco(0, 1.5);
  } else if (id === "boca") arco("#8e636b", "#efb96b");
  else if (id === "mirador") { banco(0, 0); banco(0, 2.4); }
  else if (id === "debajo") arco("#665579", "#9ae4c7");
  else if (id === "silencio" || id === "hogar") {
    box(g, x, y, z, 0.46, 1.0, 0.46, madera);
    box(g, x, y + 1, z, 3.3, 0.18, 1.8, madera);
    banco(0, 1.65);
    const color = id === "hogar" ? "#ffd697" : "#b4aecb";
    for (const n of [-1, 0, 1]) blob(g, x + n, y + 1.31, z, 0.37, 0.23, 0.37, color);
    if (id === "hogar") banco(0, -1.65);
  } else if (id === "taller") {
    for (let i = 0; i < 4; i++) {
      cuenco(i * 1.35 - 2, 0, "#8bcddc");
      blob(g, x + i * 1.35 - 2, y + 2.4 + (i % 2), z, 0.19, 0.33, 0.19, "#a9e3da");
    }
  } else if (id === "memoria") {
    for (let i = 0; i < 5; i++) box(g, x + i * 0.75 - 1.5, y, z, 0.34, 2.7 + Math.sin(i) * 0.5, 0.6, i % 2 ? "#ac8db7" : "#665579", i * 0.23);
  }
}

/** Dibuja el mismo glifo que aparece en el cuaderno, sobre una tablilla física. */
function glifoTallado(g: Geo, glifo: GlifoArchivo, x: number, y: number, z: number) {
  const puntos = glifo === "anillo" ? Array.from({ length: 9 }, (_, i) => {
    const a = i * Math.PI / 4;
    return at(x + Math.cos(a) * 0.82, y + Math.sin(a) * 0.82, z);
  }) : glifo === "hoja"
    ? [at(x - 0.8, y, z), at(x, y + 0.9, z), at(x + 0.8, y, z), at(x, y - 0.9, z), at(x - 0.8, y, z)]
    : [at(x - 0.8, y - 0.65, z), at(x, y + 0.8, z), at(x + 0.8, y - 0.65, z)];
  for (let i = 1; i < puntos.length; i++) bar(g, puntos[i - 1]!, puntos[i]!, 0.14, "#f3ca84");
  if (glifo === "raiz") bar(g, at(x, y + 0.8, z), at(x, y - 0.85, z), 0.13, "#f3ca84");
}

function dibujaTallaArchivo(g: Geo, i: number, x: number, y: number, z: number, abierto: boolean) {
  const talla = TALLAS_ARCHIVO[i];
  if (!talla) return;
  for (const lado of [-1, 1]) {
    const base = at(x, y, z + lado * 5.3), medio = at(x, y + 5.3, z + lado * 4.7);
    bar(g, base, medio, 1.15, "#69525c");
    bar(g, medio, at(x, y + 7, z), 1.05, "#8d685e");
  }
  box(g, x, y + 1.05, z - 3.2, 6.7, 3.1, 0.44, "#52404e");
  const relieveZ = z - 2.92, centroY = y + 2.6;
  for (const [n, glifo] of talla.relacion.entries()) {
    glifoTallado(g, glifo, x + (n - (talla.relacion.length - 1) / 2) * 3.6, centroY, relieveZ);
  }
  if (talla.relacion.length === 2) {
    bar(g, at(x - 0.65, centroY, relieveZ), at(x + 0.65, centroY, relieveZ), 0.095, "#bba079");
    bar(g, at(x + 0.2, centroY + 0.32, relieveZ), at(x + 0.65, centroY, relieveZ), 0.095, "#bba079");
    bar(g, at(x + 0.2, centroY - 0.32, relieveZ), at(x + 0.65, centroY, relieveZ), 0.095, "#bba079");
  } else if (abierto) {
    box(g, x, y + 0.14, z - 2.55, 3.5, 0.35, 1.05, "#8f6554");
    const lomo = at(x, y + 1.04, z - 2.2);
    for (const lado of [-1, 1]) {
      const px = x + lado * 1.42;
      g.quad(at(x, y + 0.9, z - 2.95), lomo, at(px, y + 1.25, z - 1.97),
        at(px, y + 1.16, z - 2.95), lado < 0 ? "#f2d89e" : "#ffd6a2", 1, [x, y - 10, z]);
    }
    blob(g, x, y + 1.60, z - 2.42, 0.32, 0.45, 0.32, "#e4c487");
  } else {
    for (const hueco of [-1, 0, 1]) box(g, x + hueco * 1.3, y + 0.22, z - 2.65, 0.86, 0.68, 0.61, "#342d40");
  }
}

/** Pinta una cosa del terreno en la malla del trozo. `lod` 1 quita las pequeñas y simplifica los árboles. */
function emitProp(g: Geo, p: Prop, lod: Lod) {
  const s = p.s, x = p.x, y = p.y, z = p.z;
  if (p.kind === "hierba") { if (lod === 0) blade(g, x, y, z, 0.55 * s, 0.8 * s, p.color, p.ry); return; }
  if (p.kind === "flor") { if (lod > 0) return; box(g, x, y, z, 0.05, 0.5 * s, 0.05, p.color2); blob(g, x, y + 0.55 * s, z, 0.2 * s, 0.16 * s, 0.2 * s, p.color); return; }
  if (p.kind === "junco") { if (lod > 0) return; for (let i = 0; i < 3; i++) { const a = p.ry + i * 2.1, dx = Math.cos(a) * 0.2 * s, dz = Math.sin(a) * 0.2 * s; box(g, x + dx, y, z + dz, 0.06, 1.5 * s, 0.06, p.color); blob(g, x + dx, y + 1.55 * s, z + dz, 0.09, 0.24, 0.09, p.color2); } return; }
  if (p.kind === "concha") { if (lod > 0) return; blob(g, x, y + 0.12 * s, z, 0.22 * s, 0.13 * s, 0.28 * s, p.color); return; }
  if (p.kind === "roca") { blob(g, x, y + 0.4 * s, z, 0.9 * s, 0.65 * s, 0.8 * s, p.color); if (lod === 0) blob(g, x + 0.6 * s, y + 0.25 * s, z + 0.3 * s, 0.5 * s, 0.35 * s, 0.45 * s, p.color2); return; }
  if (p.kind === "seta") { cone(g, x, y, z, 0.28 * s, 1.1 * s, 6, p.color2, p.ry, 0.7); if (lod === 0) { blob(g, x, y + 1.05 * s, z, 0.95 * s, 0.42 * s, 0.95 * s, p.color); } else cone(g, x, y + 0.8 * s, z, 0.9 * s, 0.7 * s, 6, p.color); return; }
  if (p.kind === "arbol") {
    const h = 2.8 * s; box(g, x, y, z, 0.55 * s, h, 0.55 * s, p.color, p.ry);
    cone(g, x, y + h - 0.3, z, 2.0 * s, 2.6 * s, 6, p.color2, p.ry);
    if (lod === 0) { cone(g, x, y + h + 1.4 * s, z, 1.5 * s, 2.2 * s, 6, mix(p.color2, "#ffffff", 0.12), p.ry + 0.4); blob(g, x - 1.0 * s, y + h + 0.7 * s, z + 0.4 * s, 1.0 * s, 0.8 * s, 1.0 * s, mix(p.color2, "#000000", 0.12)); }
    return;
  }
  if (p.kind === "pino") {
    const h = 1.8 * s; box(g, x, y, z, 0.45 * s, h, 0.45 * s, p.color, p.ry);
    cone(g, x, y + h - 0.2, z, 1.5 * s, 2.6 * s, 6, p.color2, p.ry);
    if (lod === 0) { cone(g, x, y + h + 1.6 * s, z, 1.1 * s, 2.2 * s, 6, mix(p.color2, "#ffffff", 0.1), p.ry + 0.5); cone(g, x, y + h + 3.0 * s, z, 0.7 * s, 1.7 * s, 6, mix(p.color2, "#ffffff", 0.18), p.ry + 1); }
    return;
  }
  if (p.kind === "rebote") {
    // Seta que lanza hacia arriba: el color dice a qué altura.
    if (lod > 0) { cone(g, x, y, z, 1.4 * s, 1.3 * s, 6, p.color2, p.ry, 1.2 * s); cone(g, x, y + 1.2 * s, z, 2.2 * s, 0.8 * s, 7, p.color, p.ry, 1.7 * s); return; }
    cone(g, x, y, z, 0.62 * s, 1.35 * s, 7, p.color2, p.ry, 0.5 * s);
    cone(g, x, y + 1.25 * s, z, 2.3 * s, 0.72 * s, 8, p.color, p.ry, 1.75 * s);
    for (const [dx, dz] of [[0.9, 0.4], [-0.7, 0.8], [0.2, -1.0]] as const) blob(g, x + dx * s, y + 1.94 * s, z + dz * s, 0.34 * s, 0.1 * s, 0.34 * s, "#fffaf0");
    return;
  }
  if (p.kind === "luz" || p.kind === "farol") {
    // Planta de luz del bosque de setas: apagada de día; al pisarla se enciende (lo hace la capa de luces).
    if (lod > 0) return;
    box(g, x, y, z, 0.07, 0.62 * s, 0.07, p.color2);
    blob(g, x, y + 0.78 * s, z, 0.3 * s, 0.26 * s, 0.3 * s, mix(p.color, "#22382c", 0.55));
    return;
  }
  if (p.kind === "gigante") {
    const h = giantHeight(s), r = 2.1 * s, climb = treeClimb(p);
    cone(g, x, y - 1, z, r * 1.25, h + 1, 6, p.color, p.ry, r * 0.62); // tronco hueco por fuera
    if (lod === 0) {
      for (let i = 0; i < 4; i++) { const a = p.ry + i * 1.6; box(g, x + Math.cos(a) * r * 1.1, y, z + Math.sin(a) * r * 1.1, 0.9 * s, 2.6 * s, 0.9 * s, p.color, a); }
      // La plataforma de la copa: donde se descansa al terminar de trepar.
      cone(g, x, climb.restY - 0.26, z, climb.platform, 0.26, 8, "#b98556", p.ry, climb.platform * 0.9);
      cone(g, x, climb.restY - 1.05, z, climb.trunk * 1.12, 0.8, 6, "#8a5f3a", p.ry, climb.trunk * 1.02);
    }
    // Las hojas empiezan 7 m por encima de la tarima: así arriba se ve la isla y no el interior de la copa.
    const leaf = climb.restY + 7;
    cone(g, x, leaf, z, 10.5 * s, 11 * s, 7, p.color2, p.ry);
    cone(g, x, leaf + h * 0.16, z, 7.5 * s, 10 * s, 7, mix(p.color2, "#ffffff", 0.15), p.ry + 0.6);
    cone(g, x, leaf + h * 0.28, z, 4.5 * s, 8 * s, 6, mix(p.color2, "#ffffff", 0.3), p.ry + 1.1);
  }
}

/** Pinta una pieza construida (o traída de un mundo v1) con la forma y colores que le tocan. Geometría propia. */
function emitBuilt(g: Geo, p: BigPiece, baseY: number) {
  const { color, color2, shape } = colorsOf(p), s = p.s, x = p.x, y = baseY, z = p.z, rot = p.ry * rad;
  const at2 = (dx: number, dz: number) => [x + dx * s * Math.cos(rot) + dz * s * Math.sin(rot), z - dx * s * Math.sin(rot) + dz * s * Math.cos(rot)] as const;
  if (shape === "casa") { box(g, x, y, z, 7 * s, 4.2 * s, 6 * s, color, rot); cone(g, x, y + 4.2 * s, z, 5.6 * s, 2.8 * s, 4, color2, rot + Math.PI / 4); return; }
  if (shape === "cabana") { box(g, x, y, z, 5 * s, 3.2 * s, 4.4 * s, color, rot); cone(g, x, y + 3.2 * s, z, 4.1 * s, 2.4 * s, 4, color2, rot + Math.PI / 4); return; }
  if (shape === "torre") { box(g, x, y, z, 4.2 * s, 9 * s, 4.2 * s, color, rot); cone(g, x, y + 9 * s, z, 3.4 * s, 3.4 * s, 4, color2, rot + Math.PI / 4); box(g, x, y + 6.4 * s, z, 1.2 * s, 1.4 * s, 1.2 * s, "#3a4a52", rot); return; }
  if (shape === "castillo") {
    box(g, x, y, z, 10 * s, 5.5 * s, 9 * s, color, rot);
    for (const [dx, dz] of [[-4.6, -4.1], [4.6, -4.1], [-4.6, 4.1], [4.6, 4.1]] as const) {
      const [px, pz] = at2(dx, dz); box(g, px, y, pz, 2.6 * s, 8 * s, 2.6 * s, color, rot); cone(g, px, y + 8 * s, pz, 2.1 * s, 2.4 * s, 4, color2, rot + Math.PI / 4);
    }
    return;
  }
  if (shape === "arbol") { const h = 2.8 * s; box(g, x, y, z, 0.6 * s, h, 0.6 * s, color, rot); cone(g, x, y + h - 0.2, z, 2.3 * s, 2.8 * s, 6, color2, rot); cone(g, x, y + h + 1.4 * s, z, 1.7 * s, 2.4 * s, 6, mix(color2, "#ffffff", 0.14), rot + 0.4); return; }
  if (shape === "pino") { const h = 1.8 * s; box(g, x, y, z, 0.5 * s, h, 0.5 * s, color, rot); cone(g, x, y + h - 0.2, z, 1.8 * s, 2.8 * s, 6, color2, rot); cone(g, x, y + h + 1.7 * s, z, 1.3 * s, 2.4 * s, 6, mix(color2, "#ffffff", 0.12), rot + 0.4); return; }
  if (shape === "roca") { blob(g, x, y + 0.7 * s, z, 1.5 * s, 1.1 * s, 1.3 * s, color); blob(g, x + 0.9 * s, y + 0.4 * s, z + 0.5 * s, 0.8 * s, 0.6 * s, 0.7 * s, color2); return; }
  if (shape === "farol") { box(g, x, y, z, 0.22 * s, 3.2 * s, 0.22 * s, color, rot); box(g, x, y + 3.2 * s, z, 0.55 * s, 0.65 * s, 0.55 * s, color2, rot); cone(g, x, y + 3.85 * s, z, 0.52 * s, 0.5 * s, 4, color, rot); return; }
  if (shape === "banco") { box(g, x, y + 0.45 * s, z, 2.4 * s, 0.18 * s, 0.8 * s, color, rot); box(g, x, y + 0.9 * s, z - 0.32 * s, 2.4 * s, 0.7 * s, 0.16 * s, color2, rot); return; }
  if (shape === "valla") { box(g, x, y, z, 3.2 * s, 0.16 * s, 0.12 * s, color, rot); box(g, x, y + 0.55 * s, z, 3.2 * s, 0.16 * s, 0.12 * s, color, rot); for (const dx of [-1.5, 0, 1.5]) { const [px, pz] = at2(dx, 0); box(g, px, y, pz, 0.2 * s, 1.2 * s, 0.2 * s, color2, rot); } return; }
  if (shape === "coche") { box(g, x, y + 0.35 * s, z, 2.1 * s, 0.75 * s, 4.2 * s, color, rot); box(g, x, y + 1.1 * s, z, 1.9 * s, 0.7 * s, 2.1 * s, mix(color, "#ffffff", 0.28), rot); box(g, x, y - 0.05 * s, z, 2.2 * s, 0.22 * s, 4.3 * s, color2, rot); return; }
  box(g, x, y, z, 1.9 * s, 1.2 * s, 1.4 * s, color, rot); box(g, x, y + 1.2 * s, z, 2.05 * s, 0.22 * s, 1.55 * s, color2, rot);
}

// ───────── El motor ─────────
export interface BigStats { fps: number; chunks: number; drawCalls: number; triangles: number; memoryMB: number; quality: Quality; heading: string; at: string }
export interface BigHooks {
  onStats(s: BigStats): void; onPrompt(text: string): void; onCut(id: string, kind: PropKind): void; /** Un personaje te ha traído al sitio que le pediste. */ onLlega?(id: string): void;
  /** SONIDO_V1 - inteligencia sonora: cada paso, salto, tala o pájaro avisa de lo que suena. */ onSound?(event: GameSoundEvent): void;
  /** CONDUCIR_V1 - dónde se ha dejado un coche. */ onParked?(id: string, at: { x: number; z: number; ry: number }): void;
  /** MISIONES_V1 - al caer sobre una seta que rebota. */ onBounce?(color: string): void;
}
export interface BigOptions { seed: number; who: CharacterDraft; cut?: Iterable<string>; built?: readonly BigPiece[]; quality?: Quality | "auto"; hooks: BigHooks; /** CAMPUS_V1 - lo que dice el mundo guardado; sin nada, el campus sale si no hay construcciones en su sitio. */ campus?: { on: boolean; sin: readonly string[] }; settings?: SceneSettings; /** CIUDAD_V1 - igual, con la ciudad. */ ciudad?: boolean }
export interface PeerView { x: number; y: number; z: number; ry: number; walking: boolean; aboard: boolean; who: CharacterDraft; cria?: Montura; acomp?: readonly Acompanante[] }
/** RODAJE_V1 - quien rueda decide desde fuera qué cámara se ve y, al repetir una toma, dónde está cada uno. */
export interface FilmHook { step(dt: number, time: number, actors: ActorNow[], game: Pose, ground: Ground): { pose: Pose | null; actors: ActorNow[] | null; hold: boolean; gear: GearView[] } }
interface Chunk { key: string; cx: number; cz: number; lod: Lod; entity: pc.Entity; mesh: pc.Mesh; others: (pc.Mesh | pc.VertexBuffer)[]; tris: number; props: Prop[]; minY: number; maxY: number }

/** Andar y correr, en metros por segundo. Con la palanca a fondo se corre solo. */
interface Reparto { c: WorldCharacter; doll: Doll; home: { x: number; z: number }; go: { x: number; z: number; wait: number; walk: number; ry: number } }
/** ACOMPAÑAR_V1 - lo que un personaje está haciendo por ti. `y` es el piso que lleva; `rodeo`, lo que le queda de esquivar una pared. */
interface Encargo { modo: "sigue" | "espera" | "lleva" | "vuelve"; x: number; z: number; y: number; atasco: number; rodeo: number; lado: number; /** A cuánto del punto ya ha llegado. */ margen: number }
/** MOTO_V1 - las motos y su tamaño; el asiento y los puños, medidos en el modelo de la grande, en metros. */
const MOTOS: Record<string, number> = { "agntia/moto": 1, "agntia/moto-peque": 0.6 }, ASIENTO = { y: 0.84, z: -0.3 }, PUNO = { x: 0.42, y: 1.38, z: 0.03 };
/** VOLADOR_V1 - el coche que vuela: se eleva solo al coger velocidad y se posa al parar. */
const VOLADOR = "agntia/coche-volador", VUELO = 7;
const WALK = 8.4, RUN = 13, SWIM = 4.6, GRAVITY = 23, EYES = 1.66;
const CUTTABLE: Record<string, string> = { arbol: txt("Cortar árbol"), pino: txt("Cortar árbol"), seta: txt("Coger seta"), flor: txt("Coger flor"), concha: txt("Coger concha") };

export class BigEngine {
  readonly app: pc.Application;
  private readonly eye: pc.Entity;
  private readonly sun: pc.Entity;
  private readonly mat: pc.StandardMaterial;
  private readonly matWater: pc.StandardMaterial;
  private readonly matGlow: pc.StandardMaterial;
  private readonly chunks = new Map<string, Chunk>();
  private readonly bases = new Map<string, pc.Mesh>();
  private far: { entity: pc.Entity; mesh: pc.Mesh; at: { x: number; z: number }; for: string } | null = null;
  private readonly water: { entity: pc.Entity; mesh: pc.Mesh } | null = null;
  private readonly dockEntity: pc.Entity;
  private readonly boatEntity: pc.Entity;
  private readonly boatMesh: pc.Mesh;
  private readonly paths: ColorPath[];
  private readonly tileById = new Map<number, PathTile>();
  private readonly pathsEntity: pc.Entity;
  private readonly pathsMesh: pc.Mesh;
  private readonly zip: ZipLine;
  private readonly zipEntity: pc.Entity;
  private readonly zipMesh: pc.Mesh;
  private readonly glowEntity: pc.Entity;
  private glowMesh: pc.Mesh | null = null;
  private glowAt = 0;
  private readonly trail = new Map<number, number>();
  private readonly lit = new Map<string, number>();
  private climb: { p: Prop; h: number; a: number } | null = null;
  private ride: { t: number; speed: number } | null = null;
  private doll: Doll;
  private who: CharacterDraft;
  private readonly seed: number;
  private readonly cut: Set<string>;
  private readonly hooks: BigHooks;
  private built: BigPiece[];
  /** Las paredes de lo construido, con el mismo índice que usa el campus. */
  private readonly bodies = new Indice();
  private ramal: { entity: pc.Entity; mesh: pc.Mesh } | null = null;
  private excursion: { entity: pc.Entity; mesh: pc.Mesh; recorrido: ExcursionBosque; altura?: number } | null = null;
  private readonly fenomenos = new Map<Fenomeno["id"], { entity: pc.Entity; mesh: pc.Mesh; suelo: number; inicio: number; cerca: boolean }>();
  private estacion: EstacionBosque = 0;
  private verBandadaHasta = 0;
  private arboleda: { entity: pc.Entity; mesh: pc.Mesh } | null = null;
  private readonly puestas: Construido;
  private crude: readonly BigPiece[] = [];
  private crudeOld = true;
  /** VISTA_V1 - se mira por los ojos del personaje. */
  private inside = false;
  /** CONSTRUIR_V2 - la cámara de construir va suelta: el personaje se queda donde estaba. */
  private build: { x: number; z: number; y: number; dist: number; pitch: number; to: { x: number; z: number; dist: number; pitch: number }; view: CameraView } | null = null;
  private readonly ring: pc.Entity;
  private chosen: string | null = null;
  private car: { id: string; speed: number; top: number; /** En una moto se te ve montado. */ moto: boolean; /** Solo el que vuela: el último sitio en que se puede dejar. */ posado?: { x: number; z: number } } | null = null;
  private settings: SceneSettings | null = null;
  private stride = 0;
  private rush = 0;
  private asleep = false;
  private builtMesh: pc.Mesh | null = null;
  private builtEntity: pc.Entity | null = null;
  private readonly characters = new Map<string, Reparto>();
  private readonly peers = new Map<string, { p: PeerView; doll: Doll; /** La criatura que lleva, movida con suavidad entre aviso y aviso. */ m?: Montura }>();
  private readonly gestures = new Map<string, { g: string; until: number }>();
  private film: FilmHook | null = null;
  private gear: Gear | null = null;
  private readonly extras = new Map<string, Doll>();
  private parked: { x: number; y: number; z: number; ry: number } | null = null;
  private held = false;
  private shape: { aspect: number; pixels: number } | null = null;
  private stepMeters = 0;
  private oarAt = 0;
  private natureAt = 0;
  private qualityKey: Quality;
  private autoQuality: boolean;
  private readonly player = { x: SPAWN.x, z: SPAWN.z, y: 0, vy: 0, ry: 0, grounded: true, swim: false, walk: 0 };
  private readonly boat = { x: 0, z: 0, ry: 90, speed: 0, aboard: false };
  private readonly joy = { x: 0, y: 0 };
  private readonly keys = new Set<string>();
  private camYaw = 270; // mirando al este: hacia el muelle, el lago y la isla
  private camPitch = 24;
  private time = 0;
  private plan: Wish[] = [];
  private planAt = 0;
  private prompt = "";
  private dead = false;
  private velX = 0;
  private velZ = 0;
  private lastX = SPAWN.x;
  private lastZ = SPAWN.z;
  private zoomTo: number | null = null;
  private promptAt = 0;
  private frames = 0;
  private fpsAt = 0;
  private fps = 60;
  private slow = 0;
  private statsAt = 0;
  private cieloAntes: { fondo: pc.Color; niebla: pc.Color; inicio: number; fin: number } | null = null;
  private readonly resize: ResizeObserver;
  /** CAMPUS_V1 - el campus, si cabe en este mundo. */
  readonly campus: Campus | null;
  private readonly conCampus: boolean;
  /** CIUDAD_V1 - si este mundo tiene la ciudad. */ readonly conCiudad: boolean;
  /** VIDA_V1 - cuánto corres según cómo te cuidas, y el gesto de lo que estás haciendo. */ brio = 1; gestoMio: "Quieto" | "Bailar" | "Sentarse" | "Hablar" = "Quieto";
  private sentado = false;
  private lejosCam = 9;
  private alto(x: number, z: number): number { const b = heightAt(this.seed, x, z), h = this.conCampus ? alturaCampus(x, z, b) : b; return this.conCiudad ? alturaCiudad(x, z, h) : h; }
  /** Altura con la que se dibuja el prado: bajo el campus va hundido, porque el campus pinta su propio suelo. */
  private altoPrado(x: number, z: number): number { return this.alto(x, z) - (this.conCampus ? hundido(x, z) : 0); }
  /** Hora del día, de 0 a 24 (solo con campus). */
  get hora(): number { return this.settings?.hour ?? 11; }
  setHour(h: number) { this.adjust({ ...(this.settings ?? { hour: h, weather: "Sol", light: 70, gravity: 50, players: 2, snap: true, names: false }), hour: h }); }
  /** Hora, clima, luz y gravedad del panel. Se nota en el momento. */
  adjust(s: SceneSettings) {
    this.settings = s; this.campus?.hora(s.hour); const light = this.sun.light!, scene = this.app.scene, fog = scene.fog, k = 0.45 + s.light / 127, gloom = s.weather === "Sol" ? 1 : s.weather === "Niebla" ? 0.7 : 0.55;
    if (!this.campus) { light.intensity = 1.35; scene.ambientLight = new pc.Color(0.48, 0.54, 0.6); fog.color = new pc.Color(0.58, 0.78, 0.95); }
    light.intensity *= gloom * k; scene.ambientLight = scene.ambientLight.clone().mulScalar(k * (gloom < 1 ? 0.92 : 1));
    if (gloom < 1) { const night = this.campus && (s.hour < 6 || s.hour > 20); fog.color = new pc.Color().lerp(fog.color, night ? new pc.Color(0.12, 0.14, 0.2) : new pc.Color(0.74, 0.78, 0.83), 0.8); }
    fog.start = s.weather === "Niebla" ? 14 : s.weather === "Lluvia" ? 60 : 120; fog.end = s.weather === "Niebla" ? 130 : s.weather === "Lluvia" ? 700 : s.weather === "Nublado" ? 1500 : 2300;
  }
  private get pull() { return GRAVITY * (0.35 + ((this.settings?.gravity ?? 50) / 50) * 0.65); }
  private ambienteDeRaices(dentro: boolean): void {
    const fog = this.app.scene.fog, camera = this.eye.camera!;
    if (dentro && !this.cieloAntes) {
      this.cieloAntes = { fondo: camera.clearColor.clone(), niebla: fog.color.clone(), inicio: fog.start, fin: fog.end };
      camera.clearColor = new pc.Color(0.10, 0.12, 0.22);
      fog.color = new pc.Color(0.16, 0.17, 0.29);
      fog.start = 18;
      fog.end = 93;
    } else if (!dentro && this.cieloAntes) {
      const { fondo, niebla, inicio, fin } = this.cieloAntes;
      camera.clearColor = fondo;
      fog.color = niebla;
      fog.start = inicio;
      fog.end = fin;
      this.cieloAntes = null;
    }
  }

  /** Solo se monta el ramal abierto. Su dibujo y sus paredes se sustituyen juntos. */
  ponerRamal(ramal: LaberintoRamal | null): void {
    this.bodies.quitar("ramal-bosque");
    this.ramal?.entity.destroy();
    this.ramal?.mesh.destroy();
    this.ramal = null;
    if (!ramal) return;

    const g = new Geo(), muros: Solido[] = [], suelos: Suelo[] = [];
    const { ambiente } = ramal;
    for (const [i, m] of ramal.muros.entries()) {
      const altoA = this.alto(m.x - m.ancho / 2, m.z - m.fondo / 2);
      const altoB = this.alto(m.x + m.ancho / 2, m.z + m.fondo / 2);
      const centro = this.alto(m.x, m.z);
      const fondo = Math.min(altoA, altoB, centro) - 0.6, cima = Math.max(altoA, altoB, centro) + 3.8;
      const color = i % 2 ? ambiente.corteza : ambiente.sombra;
      box(g, m.x, fondo, m.z, m.ancho, cima - fondo, m.fondo, color);
      muros.push({ x: m.x, z: m.z, hw: m.ancho / 2, hd: m.fondo / 2, cos: 1, sin: 0, y0: fondo, y1: cima });
      if (m.ancho < 12 && m.fondo < 12) {
        const techo = at(m.x, cima, m.z);
        bar(g, at(m.x - m.ancho * 0.39, this.alto(m.x, m.z) + 0.5, m.z - m.fondo * 0.39), techo, 0.17, "#9d8baf");
        blob(g, m.x, cima + 0.1, m.z, 0.55, 0.34, 0.49, ambiente.hoja);
        if (i % 3 === 0) {
          blob(g, m.x, cima - 0.8, m.z, m.ancho > m.fondo ? 0.24 : 0.56, 0.3,
            m.ancho > m.fondo ? 0.56 : 0.24, ambiente.luz);
        }
      }
    }

    const { x, z } = ramal.pasarela, leve = 0.03;
    const norte = this.alto(x, z - 4.1) + leve, sur = this.alto(x, z + 4.1) + leve;
    const arriba = Math.max(norte, sur, this.alto(x, z)) + 1.3;
    const plataforma = (a: number, b: number, y0: number, y1: number) => {
      const hw = 1.3, hd = (b - a) / 2, mz = (b + a) / 2;
      suelos.push({ x, z: mz, hw, hd, cos: 1, sin: 0, y0, y1 });
      g.quad(at(x - hw, y0, a), at(x + hw, y0, a), at(x + hw, y1, b), at(x - hw, y1, b), "#ad886a", 1, [x, Math.min(y0, y1) - 10, mz]);
    };
    plataforma(z - 4.1, z - 1.0, norte, arriba);
    plataforma(z - 1.0, z + 1.0, arriba, arriba);
    plataforma(z + 1.0, z + 4.1, arriba, sur);

    for (const marca of ramal.marcas) {
      const y = this.alto(marca.x, marca.z);
      const color = marca.id === "memoria" ? "#d29bdc" : marca.id === "lamparas" ? "#ffd581" : marca.id === "respiro" ? ambiente.luz : "#86d9b2";
      for (const lado of [-1, 1]) {
        const px = marca.x + lado * 1.8;
        cone(g, px, y, marca.z, 0.18, 2.35, 7, "#94778a", 0, 0.12);
        blob(g, px, y + 2.45, marca.z, 0.35, 0.48, 0.35, color);
      }
    }

    const mesh = g.mesh(this.app.graphicsDevice), entity = new pc.Entity("laberinto de raíces", this.app);
    const instancia = new pc.MeshInstance(mesh, this.mat);
    instancia.castShadows = false;
    entity.addComponent("render", { meshInstances: [instancia] });
    this.app.root.addChild(entity);
    this.ramal = { entity, mesh };
    this.bodies.poner("ramal-bosque", muros, suelos);
  }

  /** Monta una excursión en la isla y devuelve la altura de llegada si es una de las copas. */
  ponerExcursion(excursion: ExcursionBosque | null, archivoAbierto = false) {
    this.bodies.quitar("excursion-bosque");
    this.excursion?.entity.destroy();
    this.excursion?.mesh.destroy();
    this.excursion = null;
    if (!excursion) return undefined;

    const { paradas } = excursion, g = new Geo();
    const altura = excursion.id === "copas" ? Math.max(...paradas.map(p => this.alto(p.x, p.z))) + 11 : undefined;
    const suelos = altura === undefined ? [] : suelosDeLasCopas(excursion, altura);
    for (const [i, parada] of paradas.entries()) {
      const { x, z } = parada, y = altura ?? this.alto(x, z);
      const paleta = excursion.id === "tronco" ? ["#5d4260", "#8ba780"] :
        excursion.id === "hoja" ? ["#41694a", "#b0d46c"] : ["#777391", "#a9e3be"];
      // Dos balizas bajas hacen visible cada parada al acercarse con el mando.
      for (const lado of [-1, 1]) {
        bar(g, at(x + 2.8 * lado, y, z - 1.4), at(x + 2.8 * lado, y + 1.85, z - 1.4), 0.21, paleta[0]!);
        blob(g, x + 2.8 * lado, y + 1.94, z - 1.4, 0.33, 0.38, 0.33, paleta[1]!);
      }

      if (excursion.id === "tronco") {
        for (const dx of [-5, -1, 3]) {
          const ax = x + dx, ay = this.alto(ax, z);
          const arco = [at(ax, ay, z - 5), at(ax, ay + 4.5, z - 4.2), at(ax, ay + 7, z),
            at(ax, ay + 4.5, z + 4.2), at(ax, ay, z + 5)];
          for (let k = 1; k < arco.length; k++) bar(g, arco[k - 1]!, arco[k]!, 0.85, dx === -1 ? "#b18463" : "#755472");
        }
        if (i > 0) {
          for (const lado of [-1, 1]) {
            const tz = z + 6 * lado;
            box(g, x, this.alto(x, tz), tz, 0.75, 3.8, 0.75, "#775a62");
            blob(g, x, this.alto(x, tz) + 4.1, tz, 2.8, 2.0, 2.4, "#669471");
          }
        }
      } else if (excursion.id === "hoja") {
        const punta = at(x + 7.3, y + 8.5, z), tallo = at(x - 7.2, y + 3.4, z);
        const nervio = at(x, y + 10, z), a = at(x - 1.5, y + 6.4, z - 6), b = at(x + 1, y + 6.4, z + 6);
        for (const [izq, der, color] of [[a, punta, "#7ca656"], [punta, b, "#59855d"], [b, tallo, "#688a4e"], [tallo, a, "#8db66b"]] as const) {
          g.add(nervio, izq, der, color, 1, [x, y + 20, z]);
          g.add(nervio, der, izq, color, 1, [x, y - 10, z]);
        }
        for (const punto of [tallo, punta, a, b]) bar(g, nervio, punto, 0.17, "#c2d97d");
        bar(g, at(x - 7.6, y, z), tallo, 0.53, "#66844a");
        if (i === 1) blob(g, x + 3, y + 0.9, z + 3.0, 1.7, 0.9, 1.5, "#a2d9e8");
        for (const n of [-1, 1]) {
          box(g, x + n * 6, y, z + 4, 1.2, 1.2, 1.2, "#c89c72");
          cone(g, x + n * 6, y + 1.15, z + 4, 0.95, 0.7, 6, "#a85d81");
        }
      } else if (excursion.id === "archivo") {
        dibujaTallaArchivo(g, i, x, y, z, archivoAbierto);
        const siguiente = paradas[i + 1];
        if (siguiente) {
          for (let j = 1; j < 5; j++) {
            const t = j / 5, lx = x + (siguiente.x - x) * t, lz = z + (siguiente.z - z) * t;
            blob(g, lx, this.alto(lx, lz) + 0.18, lz + 2.7, 0.65, 0.19, 0.44, "#c8a378");
          }
        }
      } else {
        blob(g, x, y - 2.65, z, 5.3, 2.6, 5.0, paleta[0]!);
        for (const lado of [-1, 1]) {
          bar(g, at(x + 3.3 * lado, y - 0.9, z + 3.1), at(x + 2.8 * lado, y - 6.3, z + 1.1), 0.37, "#776478");
          blob(g, x + 3.3 * lado, y + 0.47, z + 2.7, 0.92, 0.6, 0.92, paleta[1]!);
        }
      }
    }
    for (const [i, suelo] of suelos.entries()) {
      const { x, z, hw, hd, sin, cos, y0 } = suelo;
      const esquina = (u: number, v: number) => at(x + u * cos + v * sin, y0, z - u * sin + v * cos);
      g.quad(esquina(-hw, -hd), esquina(hw, -hd), esquina(hw, hd), esquina(-hw, hd),
        i < paradas.length ? "#94bb84" : "#c79470", 1, [x, y0 - 4, z]);
    }

    const mesh = g.mesh(this.app.graphicsDevice), entity = new pc.Entity(excursion.nombre, this.app);
    if (excursion.id === "archivo" && archivoAbierto) entity.tags.add("memoria-del-archivo");
    const instancia = new pc.MeshInstance(mesh, this.mat);
    instancia.castShadows = false;
    entity.addComponent("render", { meshInstances: [instancia] });
    this.app.root.addChild(entity);
    this.bodies.poner("excursion-bosque", [], suelos);
    this.excursion = { entity, mesh, recorrido: excursion, altura };
    return altura;
  }

  ponerEstacion(estacion: EstacionBosque) {
    if (this.estacion === estacion) return;
    this.estacion = estacion;
    this.quitarArboleda();
  }

  private quitarArboleda() {
    this.arboleda?.entity.destroy();
    this.arboleda?.mesh.destroy();
    this.arboleda = null;
  }

  private muestraArboleda(x: number, z: number) {
    const dx = x - ARBOLEDA.x, dz = z - ARBOLEDA.z;
    if (dx * dx + dz * dz >= ARBOLEDA.alcance * ARBOLEDA.alcance) {
      if (this.arboleda) this.arboleda.entity.enabled = false;
      return;
    }
    if (this.arboleda) { this.arboleda.entity.enabled = true; return; }
    const g = new Geo(), { copa, suelo, detalle } = ESTACIONES_BOSQUE[this.estacion];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, tx = ARBOLEDA.x + Math.cos(a) * 11, tz = ARBOLEDA.z + Math.sin(a) * 9;
      const ty = this.alto(tx, tz), h = 3.9 + (i % 3) * 0.5;
      bar(g, at(tx, ty, tz), at(tx, ty + h, tz), 0.52, "#79584b");
      if (copa) {
        blob(g, tx, ty + h, tz, 2.45, 1.65, 2.10, copa);
        blob(g, tx + 1.25, ty + h + 1.05, tz - 0.55, 1.65, 1.28, 1.65, copa);
      }
      for (const lado of [-1, 1]) {
        bar(g, at(tx, ty + h - 1.6, tz), at(tx + 1.9 * lado, ty + h + 0.3, tz + lado * 0.8), 0.2, "#94796e");
        const fx = tx - lado * 2.4, fz = tz + lado * 1.4, fy = this.alto(fx, fz) + 0.14;
        blob(g, fx, fy, fz, 1.1 + (i % 3) * 0.25, 0.10, 0.98, suelo);
        blob(g, fx + 0.62, fy + 0.21, fz, 0.32, 0.19, 0.34, detalle);
      }
    }
    const mesh = g.mesh(this.app.graphicsDevice), entity = new pc.Entity("Arboleda", this.app);
    const instancia = new pc.MeshInstance(mesh, this.mat);
    instancia.castShadows = false;
    entity.addComponent("render", { meshInstances: [instancia] });
    this.app.root.addChild(entity);
    this.arboleda = { entity, mesh };
  }

  esperaBandada() {
    const bandada = this.fenomenos.get("migracion");
    if (bandada) bandada.inicio = this.time;
    this.verBandadaHasta = this.time + 19;
  }

  private escenaFenomeno(fenomeno: Fenomeno) {
    const { id, color, x, z, y } = fenomeno;
    const g = new Geo();
    if (id === "corriente") {
      for (let i = 0; i < 10; i++) {
        const a = i * 0.68, radio = 1.25 + 0.12 * i, r = 0.16 + (i % 3) * 0.09;
        blob(g, Math.cos(a) * radio, i * 0.43, Math.sin(a) * radio, r, r * 1.7, r, i % 2 ? color : "#b4e9f2");
      }
    } else if (id === "capullo") {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        blob(g, Math.cos(a) * 0.86, 0.45, Math.sin(a) * 0.86, 0.64, 0.37, 0.60, i % 2 ? color : "#e6a3e6");
      }
      blob(g, 0, 0.58, 0, 0.48, 0.40, 0.48, "#ffdda7");
    } else if (id === "migracion") {
      for (let i = 0; i < 7; i++) {
        const lado = i % 2 ? -1 : 1, fila = Math.ceil(i / 2);
        const bx = -fila * 5, by = (fila % 2) * 0.9, bz = fila * lado * 5.7;
        blob(g, bx, by, bz, 1.55, 0.44, 0.57, "#39536e");
        const centro = at(bx + 0.5, by, bz), cola = at(bx - 1.3, by, bz);
        for (const ala of [-1, 1]) {
          const punta = at(bx - 1.7, by + 1.6, bz + ala * 3.6), codo = at(bx + 0.3, by + 1.1, bz + ala * 1.8);
          g.add(centro, codo, cola, "#4e7291", 1, [bx, by + 12, bz]);
          g.add(centro, cola, codo, "#4e7291", 1, [bx, by - 12, bz]);
          g.add(cola, codo, punta, color, 1, [bx, by + 12, bz]);
          g.add(cola, punta, codo, color, 1, [bx, by - 12, bz]);
        }
      }
    } else {
      for (let i = 0; i < 9; i++) {
        const x0 = i * 2.4 - 10.8, x1 = x0 + 2.4;
        const h0 = Math.cos(i * 0.6) * 1.3, h1 = Math.cos((i + 1) * 0.6) * 1.3;
        const z0 = Math.sin(i * 0.6) * 2, z1 = Math.sin((i + 1) * 0.6) * 2;
        g.quad(at(x0, h0, z0), at(x1, h1, z1), at(x1, h1 + 1.2, z1), at(x0, h0 + 1.2, z0),
          i % 2 ? color : "#b2bcff", 1, [x0, h0, z0 + 10]);
        g.quad(at(x0, h0 + 1.4, z0), at(x1, h1 + 1.4, z1), at(x1, h1 + 1.7, z1), at(x0, h0 + 1.7, z0),
          "#c5e8e4", 1, [x0, h0, z0 - 10]);
      }
    }
    const mesh = g.mesh(this.app.graphicsDevice), entity = new pc.Entity(id, this.app);
    const instancia = new pc.MeshInstance(mesh, this.matGlow);
    instancia.castShadows = false;
    entity.addComponent("render", { meshInstances: [instancia] });
    this.app.root.addChild(entity);
    return { entity, mesh, suelo: this.alto(x, z) + y, inicio: this.time, cerca: true };
  }

  private animaFenomenos(x: number, z: number): void {
    for (const fenomeno of FENOMENOS) {
      const dx = x - fenomeno.x, dz = z - fenomeno.z;
      const cerca = dx * dx + dz * dz < fenomeno.alcance * fenomeno.alcance;
      let efecto = this.fenomenos.get(fenomeno.id);
      if (!cerca) {
        if (efecto) { efecto.entity.enabled = false; efecto.cerca = false; }
        continue;
      }
      if (!efecto) {
        efecto = this.escenaFenomeno(fenomeno);
        this.fenomenos.set(fenomeno.id, efecto);
      } else if (!efecto.cerca) {
        efecto.inicio = this.time;
        efecto.cerca = true;
        efecto.entity.enabled = true;
      }
      if (fenomeno.id === "migracion") {
        const paso = pasoBandada(this.time - efecto.inicio);
        efecto.entity.enabled = paso.visible;
        if (paso.visible) {
          efecto.entity.setPosition(fenomeno.x + paso.x, efecto.suelo + paso.altura, fenomeno.z + paso.z);
          efecto.entity.setEulerAngles(paso.alabeo, 0, paso.alabeo * 0.5);
        }
        continue;
      }
      const estado = momentoFenomeno(fenomeno.id, this.time - efecto.inicio);
      efecto.entity.setPosition(fenomeno.x, efecto.suelo + estado.altura, fenomeno.z);
      efecto.entity.setEulerAngles(0, estado.giro, 0);
      efecto.entity.setLocalScale(Math.max(0.001, estado.escala), Math.max(0.001, estado.escala), Math.max(0.001, estado.escala));
    }
  }

  /** Llevar al jugador a un sitio: el mapa del campus lo usa. */
  private aura: Aura | null = null;
  private salto: { x: number; z: number; ry: number; altura?: number | undefined; falta: number; llega?: (() => void) | undefined } | null = null;
  /** TELETRANSPORTE_V1: el aura carga, se salta y estalla al llegar. Si vas en la barca, la dejas donde está. */
  teletransporta(x: number, z: number, ry = 0, altura?: number, llega?: () => void) {
    if (this.dead || this.held) return;
    if (this.boat.aboard) { this.boat.aboard = false; this.boat.speed = 0; }
    this.aura ??= new Aura(this.app, typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const pl = this.player; this.aura.carga(pl.x, pl.y, pl.z); this.sound({ type: "aura", llega: false }); this.salto = { x, z, ry, altura, falta: CARGA, llega };
  }
  /** Al empezar el fotograma: así el suelo, el muñeco y la cámara ya se dibujan en el sitio nuevo. */
  private saltaYa(dt: number) {
    const s = this.salto;
    if (s && (s.falta -= dt) <= 0) {
      this.salto = null; this.goTo(s.x, s.z, s.ry, s.altura); s.llega?.();
      const pl = this.player; this.aura?.estalla(pl.x, pl.y, pl.z); this.sound({ type: "aura", llega: true }); this.bump(45);
    }
  }
  goTo(x: number, z: number, ry = 0, altura?: number) { const pl = this.player; if (this.boat.aboard) return; this.verBandadaHasta = 0; this.leaveCar(); this.campus?.criaturas.suelta(); this.ride = null; this.climb = null; this.sentado = false; this.campus?.cargaYa(x, z); pl.x = this.lastX = x; pl.z = this.lastZ = z; pl.y = (altura ?? this.alto(x, z)) + 0.3; pl.vy = this.velX = this.velZ = 0; pl.ry = ry; pl.swim = false; this.camYaw = ry + 180; this.camPitch = 14; this.planAt = 0; }
  constructor(canvas: HTMLCanvasElement, opts: BigOptions) {
    this.seed = opts.seed; this.conCampus = opts.campus ? opts.campus.on : cabeCampus(opts.built ?? []); this.conCiudad = this.conCampus && (opts.ciudad ?? cabeCiudad(opts.built ?? [])); this.cut = new Set(opts.cut ?? []); this.built = opts.built ? opts.built.slice() : []; this.hooks = opts.hooks;
    this.autoQuality = !opts.quality || opts.quality === "auto";
    this.qualityKey = this.autoQuality ? this.guessQuality() : (opts.quality as Quality);
    const app = this.app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, powerPreference: "high-performance" } });
    app.setCanvasFillMode(pc.FILLMODE_NONE); app.setCanvasResolution(pc.RESOLUTION_AUTO);
    this.eye = new pc.Entity("camara", app); this.sun = new pc.Entity("sol", app);
    this.eye.addComponent("camera", { fov: 56, nearClip: 0.25, farClip: 2600, clearColor: new pc.Color(0.47, 0.75, 0.95) }); app.root.addChild(this.eye);
    this.sun.addComponent("light", { type: "directional", castShadows: true, shadowDistance: 70, shadowResolution: 1024, shadowBias: 0.3, normalOffsetBias: 0.09, shadowType: pc.SHADOW_PCF3_32F, intensity: 1.35 });
    this.sun.setEulerAngles(52, 35, 0); app.root.addChild(this.sun);
    const soft = new pc.Entity("relleno", app); soft.addComponent("light", { type: "directional", castShadows: false, intensity: 0.42 }); soft.setLocalEulerAngles(80, 0, 0); this.eye.addChild(soft);
    app.scene.ambientLight = new pc.Color(0.48, 0.54, 0.6);
    const fog = app.scene.fog; fog.type = pc.FOG_LINEAR; fog.color = new pc.Color(0.58, 0.78, 0.95); fog.start = 120; fog.end = 2300;
    this.mat = new pc.StandardMaterial(); this.mat.diffuseVertexColor = true; this.mat.diffuse.set(1, 1, 1); this.mat.gloss = 0.08; this.mat.update();
    this.matGlow = new pc.StandardMaterial(); this.matGlow.diffuseVertexColor = true; this.matGlow.emissiveVertexColor = true; this.matGlow.useLighting = false; this.matGlow.update();
    this.matWater = new pc.StandardMaterial(); this.matWater.diffuseVertexColor = true; this.matWater.diffuse.set(1, 1, 1); this.matWater.opacity = 0.78; this.matWater.blendType = pc.BLEND_NORMAL; this.matWater.depthWrite = false; this.matWater.gloss = 0.85; this.matWater.update();

    // El agua: una malla con olas bajas encima de todo el mundo, a la altura del lago.
    const wg = new Geo(), step = 50, n = 80;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (this.conCampus && dentroCampus(-BIG_HALF + (i + 0.5) * step, -BIG_HALF + (j + 0.5) * step, -20) && heightAt(this.seed, -BIG_HALF + (i + 1) * step, -BIG_HALF + (j + 0.5) * step) > 2) continue;
      const x0 = -BIG_HALF + i * step, z0 = -BIG_HALF + j * step, y = (x: number, z: number) => WATER_Y + waveAt(x, z, 0) * 1.1;
      const hex = mix("#2e86b8", "#8fd8ee", clamp(waveAt(x0 + step / 2, z0 + step / 2, 0) * (this.conCampus ? 0.5 : 2) + 0.5, 0, 1));
      wg.quad(at(x0, y(x0, z0), z0), at(x0 + step, y(x0 + step, z0), z0), at(x0 + step, y(x0 + step, z0 + step), z0 + step), at(x0, y(x0, z0 + step), z0 + step), hex, 1, [x0 + step / 2, WATER_Y - 10, z0 + step / 2]);
    }
    const waterMesh = wg.mesh(app.graphicsDevice), waterEntity = new pc.Entity("lago", app);
    const wmi = new pc.MeshInstance(waterMesh, this.matWater); wmi.castShadows = false; wmi.receiveShadows = false; wmi.setCustomAabb(new pc.BoundingBox(new pc.Vec3(0, 0, 0), new pc.Vec3(BIG_HALF, 10, BIG_HALF)));
    waterEntity.addComponent("render", { meshInstances: [wmi] }); app.root.addChild(waterEntity);
    this.water = { entity: waterEntity, mesh: waterMesh };

    // El muelle y una barca amarrada a su lado.
    const dock = dockOf(this.seed), dg = new Geo();
    for (let i = 0; i < 13; i++) box(dg, dock.x - dock.length / 2 + 1 + i * 2, 0.78, dock.z, 1.8, 0.22, dock.width, i % 2 ? "#b98556" : "#c39163");
    for (const [dx, dz] of [[-0.33, -1], [-0.33, 1], [0.33, -1], [0.33, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]] as const) box(dg, dock.x + dx * (dock.length / 2 - 0.8), -1.4, dock.z + dz * (dock.width / 2 - 0.25), 0.4, 3.4, 0.4, "#8a5f3a");
    for (const dz of [-1, 1]) { box(dg, dock.x - (dock.length / 2 - 1.2), 2.0, dock.z + dz * (dock.width / 2 - 0.25), 0.34, 0.14, 0.34, "#5a4630"); box(dg, dock.x - (dock.length / 2 - 1.2), 2.14, dock.z + dz * (dock.width / 2 - 0.25), 0.26, 0.42, 0.26, "#ffd76a"); }
    cone(dg, dock.x + dock.length / 2 - 3.2, 1.0, dock.z + 1.35, 0.48, 0.95, 8, "#a97648", 0, 0.88); cone(dg, dock.x + dock.length / 2 - 5.0, 1.0, dock.z - 1.3, 0.42, 0.85, 8, "#9a6a40", 0, 0.88);
    const dockMesh = dg.mesh(app.graphicsDevice); this.dockEntity = new pc.Entity("muelle", app); this.dockEntity.addComponent("render", { meshInstances: [new pc.MeshInstance(dockMesh, this.mat)], castShadows: true }); app.root.addChild(this.dockEntity);

    this.boat.x = dock.box.x; this.boat.z = dock.box.z; this.boat.ry = dock.box.ry;
    const bg = new Geo();
    box(bg, 0, 0.02, 0, 2.3, 0.45, 4.6, "#b98556"); box(bg, 0, 0.47, -0.2, 2.5, 0.22, 4.0, "#d7a86b"); box(bg, 0, 0.47, 2.25, 1.5, 0.22, 0.9, "#c39163");
    box(bg, 0, 0.69, -0.5, 2.0, 0.17, 0.5, "#8a5f3a"); box(bg, 0, 0.69, 0.9, 1.7, 0.17, 0.5, "#8a5f3a");
    box(bg, 1.1, 0.8, -0.5, 0.12, 0.12, 2.8, "#7a5230", 0.32); box(bg, -1.1, 0.8, -0.5, 0.12, 0.12, 2.8, "#7a5230", -0.32);
    box(bg, 0, 0.9, -2.05, 0.2, 0.2, 0.2, "#5a4630"); box(bg, 0, 1.1, -2.05, 0.28, 0.36, 0.28, "#ffd76a");
    this.boatMesh = bg.mesh(app.graphicsDevice); this.boatEntity = new pc.Entity("barca", app); this.boatEntity.addComponent("render", { meshInstances: [new pc.MeshInstance(this.boatMesh, this.mat)], castShadows: true }); app.root.addChild(this.boatEntity);

    // Fase 2: los tres caminos de colores de la isla, la tirolina y la capa de luces que se encienden al pisar.
    this.paths = [...pathsOf(this.seed), ...sendasDelBosque(this.seed)];
    const pg = new Geo();
    for (const path of this.paths) for (const tile of path.tiles) { this.tileById.set(tile.id, tile); const r = 1.7, y = tile.y; pg.quad(at(tile.x - r, y, tile.z - r), at(tile.x + r, y, tile.z - r), at(tile.x + r, y, tile.z + r), at(tile.x - r, y, tile.z + r), mix(tile.color, "#3a4a52", 0.42), 1, [tile.x, y - 5, tile.z]); }
    this.pathsMesh = pg.mesh(app.graphicsDevice); this.pathsEntity = new pc.Entity("caminos", app); const pmi = new pc.MeshInstance(this.pathsMesh, this.mat); pmi.castShadows = false; pmi.receiveShadows = false; this.pathsEntity.addComponent("render", { meshInstances: [pmi] }); app.root.addChild(this.pathsEntity);
    this.zip = zipLineOf(this.seed);
    const zg = new Geo(), zl = this.zip, gb = this.alto(zl.b.x, zl.b.z);
    // Salida en el mirador: tarima baja con sus postes y el anclaje del cable.
    box(zg, zl.a.x, zl.deckA - 0.26, zl.a.z, 3.4, 0.26, 3.4, "#b98556");
    for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]] as const) { const gy = this.alto(zl.a.x + dx, zl.a.z + dz); box(zg, zl.a.x + dx, gy - 0.4, zl.a.z + dz, 0.26, zl.deckA - 0.26 - gy + 0.4, 0.26, "#8a5f3a"); }
    for (const dz of [-1.5, 1.5]) box(zg, zl.a.x, zl.deckA, zl.a.z + dz, 0.32, 2.3, 0.32, "#8a5f3a");
    box(zg, zl.a.x, zl.a.y - 0.12, zl.a.z, 0.5, 0.24, 2.9, "#5a4630");
    // Llegada junto al camino del muelle: torre de madera con su plataforma.
    for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]] as const) { box(zg, zl.b.x + dx, gb - 0.4, zl.b.z + dz, 0.34, zl.platB - 0.26 - gb + 0.4, 0.34, "#8a5f3a"); box(zg, zl.b.x + dx, zl.platB, zl.b.z + dz, 0.22, 1.25, 0.22, "#a97648"); }
    box(zg, zl.b.x, zl.platB - 0.72, zl.b.z, 3.8, 0.24, 3.8, "#b98556"); box(zg, zl.b.x, zl.platB - 0.48, zl.b.z, 2.6, 0.12, 2.6, "#c39163");
    box(zg, zl.b.x, zl.b.y - 0.35, zl.b.z, 0.5, 0.35, 0.5, "#5a4630");
    bar(zg, [zl.a.x, zl.a.y, zl.a.z], [zl.b.x, zl.b.y, zl.b.z], 0.1, "#3b3026");
    this.zipMesh = zg.mesh(app.graphicsDevice); this.zipEntity = new pc.Entity("tirolina", app); this.zipEntity.addComponent("render", { meshInstances: [new pc.MeshInstance(this.zipMesh, this.mat)] }); app.root.addChild(this.zipEntity);
    this.glowEntity = new pc.Entity("luces", app); this.glowEntity.addComponent("render", { meshInstances: [] }); app.root.addChild(this.glowEntity);

    const violet = new pc.StandardMaterial(); violet.useLighting = false; violet.useFog = false; violet.diffuse.set(0, 0, 0); violet.emissive.fromString("#7a3fd0"); violet.opacity = 0.6; violet.blendType = pc.BLEND_NORMAL; violet.depthWrite = false; violet.update();
    this.ring = new pc.Entity("marca", app); this.ring.addComponent("render", { type: "cylinder", material: violet, castShadows: false }); this.ring.enabled = false; app.root.addChild(this.ring);
    this.puestas = new Construido(app, this.bodies, (p) => this.floorOf(p), () => { this.crudeOld = true; });
    // Lo construido en el gran mundo (y lo traído de un mundo v1): se dibuja en el mismo sitio donde juegas.
    this.rebuildBuilt();

    // El jugador: con los colores, el pelo y la ropa que eligió en Personajes.
    this.who = opts.who; this.player.y = this.alto(this.player.x, this.player.z);
    this.campus = this.conCampus ? new Campus(app, this.eye, this.sun, this.qualityKey, opts.settings?.hour ?? 11, opts.campus?.sin) : null; this.campus?.conecta((x, z) => this.alto(x, z), dockOf(this.seed), [this.zip.b, this.zip.a]); if (this.conCiudad) this.campus?.ponCiudad((x, z) => this.alto(x, z), this.seed);
    if (this.campus) this.campus.criaturas.alSonar = (forma) => this.sound({ type: "criatura", forma });
    this.doll = this.cuerpo(opts.who); app.root.addChild(this.doll.root);
    this.applyQuality(false); if (opts.settings) this.adjust(opts.settings);
    app.on("update", this.update, this); app.start();
    this.resize = new ResizeObserver(() => this.layout()); this.resize.observe(canvas.parentElement ?? canvas);
    this.updatePrompt();
  }
  destroy() { this.dead = true; this.salto = null; this.aura?.destroy(); this.aura = null; this.ponerRamal(null); this.ponerExcursion(null); this.quitarArboleda(); for (const efecto of this.fenomenos.values()) { efecto.entity.destroy(); efecto.mesh.destroy(); } this.fenomenos.clear(); this.puestas.destroy(); this.campus?.destroy(); this.film = null; this.gear?.destroy(); for (const d of this.extras.values()) d.destroy(); this.resize.disconnect(); this.app.off("update", this.update, this); for (const k of [...this.chunks.keys()]) this.dropChunk(k); for (const m of this.bases.values()) m.destroy(); this.far?.mesh.destroy(); this.water?.mesh.destroy(); this.dockEntity.destroy(); this.boatEntity.destroy(); this.boatMesh.destroy(); this.pathsEntity.destroy(); this.pathsMesh.destroy(); this.zipEntity.destroy(); this.zipMesh.destroy(); this.glowMesh?.destroy(); this.builtMesh?.destroy(); this.builtEntity?.destroy(); for (const x of this.characters.values()) x.doll.destroy(); this.characters.clear(); for (const x of this.peers.values()) x.doll.destroy(); this.peers.clear(); this.glowEntity.destroy(); this.doll.destroy(); this.mat.destroy(); this.matWater.destroy(); this.matGlow.destroy(); this.app.destroy(); }
  get quality(): Quality { return this.qualityKey; }
  private guessQuality(): Quality {
    const nav = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number };
    return pickQuality({ cores: nav.hardwareConcurrency, memory: nav.deviceMemory, coarse: matchMedia("(pointer: coarse)").matches });
  }
  private applyQuality(rebuild: boolean) {
    const q = QUALITY[this.qualityKey], device = this.app.graphicsDevice;
    device.maxPixelRatio = Math.min(devicePixelRatio || 1, q.dpr);
    const light = this.sun.light!; light.castShadows = q.shadows > 0; if (q.shadows > 0) light.shadowResolution = q.shadows; light.shadowDistance = Math.max(1, q.shadowDistance); this.campus?.ponCalidad(this.qualityKey);
    if (rebuild) { for (const k of [...this.chunks.keys()]) this.dropChunk(k); this.plan = []; this.far = null; this.planAt = 0; }
  }
  /** Elige calidad a mano: `auto` deja que la app baje sola si va lenta. */
  setQuality(next: Quality | "auto") {
    this.autoQuality = next === "auto"; this.qualityKey = next === "auto" ? this.guessQuality() : next; this.slow = 0; this.applyQuality(true);
  }

  // ───────── Trozos ─────────
  private dropChunk(key: string) {
    const c = this.chunks.get(key); if (!c) return; this.chunks.delete(key);
    c.entity.destroy(); c.mesh.destroy(); for (const d of c.others) d.destroy();
  }
  private addInstances(key: string, props: Prop[], base: (g: Geo) => void, box_: pc.BoundingBox, lists: { mis: pc.MeshInstance[]; extra: (pc.Mesh | pc.VertexBuffer)[] }) {
    let mesh = this.bases.get(key);
    if (!mesh) { const g = new Geo(); base(g); mesh = g.mesh(this.app.graphicsDevice); mesh.incRefCount(); this.bases.set(key, mesh); } // la comparten todos los trozos: soltar uno no la borra
    const data = new Float32Array(props.length * 16), m = new pc.Mat4(), q = new pc.Quat(), pv = new pc.Vec3(), sv = new pc.Vec3();
    props.forEach((prop, i) => { q.setFromEulerAngles(0, prop.ry / rad, 0); pv.set(prop.x, prop.y, prop.z); sv.set(prop.s, prop.s, prop.s); m.setTRS(pv, q, sv); data.set(m.data, i * 16); });
    const vb = new pc.VertexBuffer(this.app.graphicsDevice, pc.VertexFormat.getDefaultInstancingFormat(this.app.graphicsDevice), props.length, { data });
    const mi = new pc.MeshInstance(mesh, this.mat); mi.setInstancing(vb); mi.instancingCount = props.length; mi.castShadows = false; mi.setCustomAabb(box_); lists.mis.push(mi); lists.extra.push(vb);
  }
  private buildChunk(cx: number, cz: number, lod: Lod): Chunk {
    const device = this.app.graphicsDevice, g = new Geo(), q = QUALITY[this.qualityKey], seg = lod === 0 ? q.terrainSeg : lod === 1 ? 12 : 6;
    const cell = BIG_CHUNK / seg, stride = seg + 1, ox = cx * BIG_CHUNK - BIG_HALF, oz = cz * BIG_CHUNK - BIG_HALF, e = 1.6;
    const hs: number[] = [], ss_: Surface[] = []; let minY = Infinity, maxY = -Infinity;
    for (let j = 0; j < stride; j++) for (let i = 0; i < stride; i++) { const x = ox + i * cell, z = oz + j * cell, y = this.altoPrado(x, z); hs.push(y); ss_.push(surfaceAt(this.seed, x, z)); if (y < minY) minY = y; if (y > maxY) maxY = y; }
    for (let j = 0; j < stride; j++) for (let i = 0; i < stride; i++) {
      const x = ox + i * cell, z = oz + j * cell, y = hs[j * stride + i]!, s = ss_[j * stride + i]!;
      const nx = -(this.alto(x + e, z) - this.alto(x - e, z)) / (2 * e), nz = -(this.alto(x, z + e) - this.alto(x, z - e)) / (2 * e), l = Math.hypot(nx, 1, nz), ny = 1 / l;
      g.pos.push(x, y, z); g.nor.push(nx / l, ny, nz / l);
      let hex: string;
      if (y < 0) hex = mix("#d9c38a", "#2a6c94", ss(0, -7, y));
      else if (y < 0.32) hex = "#eef8fc";
      else if (y < 0.95) hex = "#e6c488";
      else if (y > 52 || (ny < 0.78 && s !== "bosque")) hex = mix("#9a9ea7", "#e8eef2", clamp((y - 60) / 70, 0, 1));
      else if (s === "bosque") hex = zoneLook(zoneAt(this.seed, x, z)).ground;
      else hex = "#7dbb4f";
      const speck = 1 + (((i * 73 + j * 151 + cx * 17 + cz * 31) % 11) - 5) * 0.012, c = rgb(hex);
      g.col.push(c[0] * speck, c[1] * speck, c[2] * speck, 1);
    }
    for (let j = 0; j < seg; j++) for (let i = 0; i < seg; i++) { if (this.conCampus && dentroCampus(ox + (i + 0.5) * cell, oz + (j + 0.5) * cell, -cell * 1.1)) continue; const k = j * stride + i; g.idx.push(k, k + stride, k + stride + 1, k, k + stride + 1, k + 1); }

    // La bóveda y las raíces suspendidas forman parte de la malla de este trozo.
    if (lod < 2 && Math.abs(ox + BIG_CHUNK / 2 - RAICES.x - 55) < 178 && Math.abs(oz + BIG_CHUNK / 2 - RAICES.z + 4) < 170) {
      const pasos = 6, d = BIG_CHUNK / pasos;
      const techo = (x: number, z: number) => 21 + 5 * Math.sin(x * 0.045) + 4 * Math.cos(z * 0.068);
      for (let j = 0; j < pasos; j++) for (let i = 0; i < pasos; i++) {
        const x = ox + i * d, z = oz + j * d, mx = x + d / 2, mz = z + d / 2;
        if (pesoRaices(mx, mz) < 0.28) continue;
        const y = techo(mx, mz);
        g.quad(at(x, techo(x, z), z), at(x + d, techo(x + d, z), z),
          at(x + d, techo(x + d, z + d), z + d), at(x, techo(x, z + d), z + d),
          (i + j) % 2 ? "#322f51" : "#413653", 1, [mx, y + 20, mz]);
        if ((i + j * 2) % 3 === 0) {
          const base = at(mx - 2, y - 6, mz + 1);
          bar(g, at(mx + 3, y, mz - 1), base, 0.36, "#5b4b73");
          blob(g, base[0]!, base[1]!, base[2]!, 0.37, 0.55, 0.42, "#86dfbc");
        }
      }
    }

    const props = lod === 2 ? [] : chunkProps(this.seed, cx, cz).filter((p) => !this.cut.has(p.id) && !this.claros.some((c) => Math.hypot(p.x - c.x, p.z - c.z) < c.r) && !(this.conCampus && dentroCampus(p.x, p.z, 4)) && !(this.conCiudad && enCiudad(p.x, p.z, 3)) && !(p.kind !== "hierba" && this.campus?.orilla?.dentro(p.x, p.z) && !this.campus.orilla.libre(p.x, p.z, p.kind === "arbol" || p.kind === "pino" ? 2.4 : 0.2)) && !(p.kind === "hierba" && this.campus?.orilla?.dentro(p.x, p.z) && !this.campus.orilla.libre(p.x, p.z, -0.4))).map((p) => (this.conCampus ? { ...p, y: this.alto(p.x, p.z) } : p));
    const groups = new Map<string, Prop[]>(), rest: Prop[] = [];
    for (const p of props) {
      if (p.kind === "hierba" || p.kind === "flor" || p.kind === "junco" || p.kind === "concha") {
        const key = `${p.kind}|${p.color}|${p.color2}`, list = groups.get(key) ?? []; list.push(p); groups.set(key, list);
      } else rest.push(p);
    }
    for (const p of rest) emitProp(g, p, lod);
    if (lod < 2) {
      // Una silueta distinta por claro. Se dibuja en el mismo lote que sus árboles.
      for (const claro of CLAROS_BOSQUE) {
        const x = claro.x - 6, z = claro.z + 5;
        if (x >= ox && x < ox + BIG_CHUNK && z >= oz && z < oz + BIG_CHUNK) {
          dibujaClaro(g, claro.id, x, this.alto(x, z), z);
        }
      }
    }

    const entity = new pc.Entity(`trozo-${cx}-${cz}`, this.app), mesh = g.mesh(device);
    const extra: (pc.Mesh | pc.VertexBuffer)[] = [], mis: pc.MeshInstance[] = [];
    const center = new pc.Vec3(ox + BIG_CHUNK / 2, (minY + maxY) / 2 + 18, oz + BIG_CHUNK / 2), box_ = new pc.BoundingBox(center, new pc.Vec3(BIG_CHUNK / 2 + 5, (maxY - minY) / 2 + 64, BIG_CHUNK / 2 + 5));
    const main = new pc.MeshInstance(mesh, this.mat); main.castShadows = true; main.setCustomAabb(box_); mis.push(main);
    // La hierba y las flores van con copias por hardware (instancing), agrupadas por color dentro del trozo.
    for (const [key, list] of groups) {
      const [kind, color, color2] = key.split("|") as [PropKind, string, string];
      const sample: Prop = { id: "", kind, x: 0, z: 0, y: 0, s: 1, ry: 0, color, color2 };
      this.addInstances(key, list, (bg) => emitProp(bg, sample, 0), box_, { mis, extra });
    }
    entity.addComponent("render", { meshInstances: mis }); this.app.root.addChild(entity);
    return { key: `${cx},${cz}`, cx, cz, lod, entity, mesh, others: extra, tris: g.tris, props, minY, maxY };
  }
  private rebuildChunkAt(cx: number, cz: number) {
    const key = `${cx},${cz}`, have = this.chunks.get(key); if (!have) return;
    this.dropChunk(key);
  }
  private buildFar(playerX: number, playerZ: number) {
    const old = this.far; if (old) { old.entity.destroy(); old.mesh.destroy(); }
    const radius = QUALITY[this.qualityKey].radius, cells = farCells(this.seed, playerX, playerZ, farHideRadius(radius)), g = new Geo(), half = 50;
    for (const cell of cells) {
      if (this.conCampus && dentroCampus(cell.x, cell.z, 80)) { // junto al campus, el mapa lejano se hace más fino para no asomar por encima
        for (let b = 0; b < 10; b++) for (let a = 0; a < 10; a++) { const x = cell.x - half + a * 10, z = cell.z - half + b * 10; if (dentroCampus(x + 5, z + 5, -11)) continue; const H = (p: number, q: number) => Math.max(this.altoPrado(p, q), cell.color === "#3f8fb0" ? WATER_Y - 0.4 : -100); g.quad(at(x, H(x, z), z), at(x + 10, H(x + 10, z), z), at(x + 10, H(x + 10, z + 10), z + 10), at(x, H(x, z + 10), z + 10), H(x + 5, z + 5) < 0.9 ? "#e6c488" : "#7dbb4f", 1, [x, cell.y + 400, z]); }
        continue;
      }
      const x0 = cell.x - half, x1 = cell.x + half, z0 = cell.z - half, z1 = cell.z + half, h = (x: number, z: number) => Math.max(this.alto(x, z), cell.color === "#3f8fb0" ? WATER_Y - 0.4 : -100);
      const y00 = h(x0, z0), y10 = h(x1, z0), y11 = h(x1, z1), y01 = h(x0, z1);
      g.quad(at(x0, y00, z0), at(x1, y10, z0), at(x1, y11, z1), at(x0, y01, z1), cell.color, 1, [cell.x, cell.y + 400, cell.z]);
    }
    const mesh = g.mesh(this.app.graphicsDevice), entity = new pc.Entity("lejos", this.app), mi = new pc.MeshInstance(mesh, this.mat);
    mi.castShadows = false; mi.setCustomAabb(new pc.BoundingBox(new pc.Vec3(0, 60, 0), new pc.Vec3(BIG_HALF + 100, 400, BIG_HALF + 100)));
    entity.addComponent("render", { meshInstances: [mi] }); this.app.root.addChild(entity);
    this.far = { entity, mesh, at: { x: playerX, z: playerZ }, for: this.qualityKey };
  }
  private syncChunks() {
    const now = performance.now(), radius = QUALITY[this.qualityKey].radius, eye = this.build ?? this.player;
    if (now - this.planAt > 250 || !this.plan.length) {
      this.planAt = now; this.plan = planChunks(eye.x, eye.z, radius, this.build ? 0 : this.velX, this.build ? 0 : this.velZ);
      const want = new Set(this.plan.map((w) => w.key));
      for (const k of chunksToDrop(this.chunks.keys(), want)) this.dropChunk(k);
      if (!this.far || this.far.for !== this.qualityKey || Math.hypot(eye.x - this.far.at.x, eye.z - this.far.at.z) > 45) this.buildFar(eye.x, eye.z);
      this.puestas.mira(eye.x, eye.z);
    }
    const until = now + 4;
    for (const w of this.plan) {
      if (performance.now() > until) break;
      const have = this.chunks.get(w.key);
      if (have && have.lod === w.lod) continue;
      if (have) this.dropChunk(w.key);
      this.chunks.set(w.key, this.buildChunk(w.cx, w.cz, w.lod));
    }
  }

  // ───────── Mandos ─────────
  move(x: number, y: number) { this.joy.x = clamp(x, -1, 1); this.joy.y = clamp(y, -1, 1); }
  rotate(dx: number, dy: number) { this.verBandadaHasta = 0; this.camYaw -= dx * (this.inside ? 0.2 : 0.26); this.camPitch = clamp(this.camPitch + dy * (this.inside ? 0.16 : 0.2), this.inside ? -72 : 6, this.inside ? 75 : 68); }
  /** VISTA_V1 - desde dentro del personaje, o siguiéndolo por detrás. */
  setInside(on: boolean) { if (on === this.inside) return; this.inside = on; this.camPitch = on ? 2 : 22; this.eye.camera!.fov = on ? 72 : 56; this.eye.camera!.nearClip = on ? 0.08 : 0.25; }
  get fromInside() { return this.inside; }
  /** Llevar al protagonista de un sitio a otro mientras se construye. */
  carry(x: number, z: number, y?: number) { const pl = this.player; if (this.boat.aboard || this.campus?.criaturas.montada) return; this.ride = null; this.climb = null; this.sentado = false; pl.x = x; pl.z = z; pl.y = y ?? this.alto(x, z); pl.vy = 0; pl.swim = false; }
  turnTo(ry: number) { this.player.ry = ry; }
  /** Con otra pantalla encima no se dibuja: el móvil descansa. */
  sleep(on: boolean) { this.asleep = on; this.app.autoRender = !on; }
  zoom(k: number) { this.zoomTo = clamp((this.zoomTo ?? 9) * k, 4, 24); }
  key(code: string, down: boolean) { if (code === "KeyR" || code === "KeyC") this.campus?.criaturas.ponAltura(down ? (code === "KeyR" ? 1 : -1) : 0); if (down) { this.keys.add(code); if (code === "Space" || code === "KeyE" || code === "KeyF") this.use(); } else this.keys.delete(code); }
  private bump(n = 8) { try { navigator.vibrate?.(n); } catch { /* sin vibración */ } }
  /** El botón único: se suelta de la tirolina o del árbol, sube al barco, trepa, corta o coge; si no hay nada, salta. */
  use() {
    const pl = this.player, boat = this.boat;
    if (this.car) { this.leaveCar(); this.updatePrompt(); return; }
    if (this.campus?.criaturas.montada) { this.bajaDeCriatura(); return; }
    if (this.ride) { this.ride = null; pl.vy = 2.4; pl.grounded = false; this.bump(8); this.updatePrompt(); return; }
    if (this.climb) { this.climb = null; pl.vy = 0; this.bump(6); this.updatePrompt(); return; }
    if (boat.aboard) { boat.aboard = false; pl.x = boat.x; pl.z = boat.z; pl.y = Math.max(this.walkY(pl.x, pl.z), WATER_Y - 0.55); pl.vy = 0; pl.ry = boat.ry; this.sound({ type: "barco" }); this.bump(10); this.updatePrompt(); return; }
    if (this.sentado) { this.sentado = false; pl.vy = 2; pl.grounded = false; this.updatePrompt(); return; }
    const enCampus = pl.grounded ? this.campus?.accion(pl.x, pl.y, pl.z) : null;
    if (enCampus) { const r = enCampus.hacer(); if (r) { pl.x = r.x; pl.y = r.y; pl.z = r.z; pl.vy = 0; if (r.ry !== undefined) pl.ry = r.ry; this.sentado = !!r.sentado; pl.walk = 0; } this.bump(8); this.updatePrompt(); return; }
    const criatura = this.campus?.criaturas.cerca(pl.x - ORIGEN.x, pl.y, pl.z - ORIGEN.z);
    if (criatura && !this.held && this.campus!.criaturas.montar(criatura.d.id)) { this.lejosCriatura = criatura.p.camara * criatura.k; this.camYaw = criatura.ry + 180; this.bump(12); this.updatePrompt(); return; }
    const coche = pl.grounded && !this.held ? this.puestas.coche(pl.x, pl.y, pl.z) : null;
    if (coche) { this.car = { id: coche.id, speed: 0, top: [12, 20, 30][coche.speed ?? 1]!, moto: coche.asset in MOTOS, ...(coche.asset === VOLADOR ? { posado: { x: coche.x, z: coche.z } } : {}) }; this.puestas.arranca(coche.id); pl.x = coche.x; pl.z = coche.z; pl.ry = coche.ry; pl.walk = 0; this.camYaw = coche.ry + 180; this.bump(12); this.updatePrompt(); return; }
    if (this.nearZip()) { this.ride = { t: 0, speed: 3 }; this.sound({ type: "tirolina" }); this.bump(10); this.updatePrompt(); return; }
    const tree = this.nearTree();
    if (tree) { this.startClimb(tree.p, tree.fromTop); return; }
    if (Math.hypot(boat.x - pl.x, boat.z - pl.z) < 3.6) { boat.aboard = true; boat.speed = 0; this.sound({ type: "barco" }); this.bump(10); this.updatePrompt(); return; }
    const near = this.nearProp();
    if (near) { this.cut.add(near.p.id); this.sound({ type: "coger", kind: near.p.kind }); this.hooks.onCut(near.p.id, near.p.kind); this.rebuildChunkAt(near.cx, near.cz); this.updatePrompt(); return; }
    if (pl.grounded) { pl.vy = 7.8; pl.grounded = false; this.sound({ type: "salto" }); this.bump(8); }
  }
  /** Tierra firme, sin agua ni un edificio debajo. */
  private suelo(x: number, z: number, y: number): boolean { const t = this.alto(x, z); return t > WATER_Y + 0.1 && Math.abs(this.walkY(x, z, y) - t) < 0.6; }
  /** CONDUCIR_V1 - el coche se queda donde lo dejas, también en lo guardado. */
  private leaveCar() {
    const c = this.car; if (!c) return; this.car = null; const pl = this.player;
    // El volador no se deja en el agua ni en un tejado: vuelve al último suelo por el que pasó.
    if (c.posado && !this.suelo(pl.x, pl.z, pl.y)) { pl.x = c.posado.x; pl.z = c.posado.z; pl.y = this.alto(pl.x, pl.z); }
    const at3 = { x: pl.x, z: pl.z, ry: pl.ry }, a = pl.ry * rad;
    this.hooks.onParked?.(c.id, at3); this.built = this.built.map((p) => (p.id === c.id ? { ...p, ...at3, y: undefined } : p)); this.rebuildBuilt();
    pl.x += Math.cos(a) * 2.2; pl.z -= Math.sin(a) * 2.2; pl.y = this.walkY(pl.x, pl.z, pl.y + 0.5); pl.vy = 0; pl.grounded = true; this.bump(8);
  }
  /** CAMPUS_V1 - bajarse de la criatura; si va volando, primero aterriza sola. */
  private bajaDeCriatura() { const r = this.campus!.criaturas.bajar(), pl = this.player; if (r) { pl.x = r.x + ORIGEN.x; pl.y = r.y; pl.z = r.z + ORIGEN.z; pl.ry = r.ry; pl.vy = 0; } this.bump(8); this.updatePrompt(); }
  private lejosCriatura = 14;
  private nearProp(): { p: Prop; cx: number; cz: number } | null {
    let best: { p: Prop; cx: number; cz: number; d: number } | null = null;
    for (const c of this.chunks.values()) {
      if (c.lod > 1) continue;
      for (const p of c.props) {
        if (!CUTTABLE[p.kind]) continue;
        const d = Math.hypot(p.x - this.player.x, p.z - this.player.z);
        if (d < 2.6 && (!best || d < best.d)) best = { p, cx: c.cx, cz: c.cz, d };
      }
    }
    return best ? { p: best.p, cx: best.cx, cz: best.cz } : null;
  }
  /** ¿Está el jugador en la tarima de salida de la tirolina? */
  private nearZip(): boolean {
    const pl = this.player, z = this.zip;
    return pl.grounded && Math.hypot(pl.x - z.a.x, pl.z - z.a.z) < 2.6 && Math.abs(pl.y - z.deckA) < 1.2;
  }
  /** Árbol gigante al que se puede trepar (o del que se puede bajar si estás en su copa). */
  private nearTree(): { p: Prop; fromTop: boolean } | null {
    if (this.ramal) return null;
    let best: { p: Prop; fromTop: boolean; d: number } | null = null;
    const pl = this.player;
    for (const c of this.chunks.values()) {
      if (c.lod > 0) continue;
      for (const p of c.props) {
        if (p.kind !== "gigante") continue;
        const tc = treeClimb(p), d = Math.hypot(p.x - pl.x, p.z - pl.z);
        if (d > tc.trunk + 1.3) continue;
        const onTop = Math.abs(pl.y - tc.restY) < 1.3 && d <= tc.platform;
        if (!onTop && Math.abs(pl.y - p.y) > 2.2) continue;
        if (!best || d < best.d) best = { p, fromTop: onTop, d };
      }
    }
    return best ? { p: best.p, fromTop: best.fromTop } : null;
  }
  private startClimb(p: Prop, fromTop: boolean) {
    const pl = this.player, tc = treeClimb(p);
    let a = Math.atan2(pl.x - p.x, pl.z - p.z); if (Math.hypot(pl.x - p.x, pl.z - p.z) < 0.05) a = this.camYaw * rad;
    this.climb = { p, h: fromTop ? Math.max(0.2, tc.topH - 0.5) : 0.2, a };
    pl.vy = 0; pl.grounded = false; pl.walk = 0; this.sound({ type: "trepar" }); this.bump(8); this.updatePrompt();
  }
  /** Seta que lanza hacia arriba cuando caes encima. */
  private bounceAt(x: number, z: number, fromY: number, toY: number): Prop | null {
    if (this.ramal) return null;
    for (const c of this.chunks.values()) {
      if (c.lod > 0) continue;
      for (const p of c.props) {
        if (p.kind !== "rebote" || Math.hypot(p.x - x, p.z - z) > bounceRadius(p)) continue;
        const top = bounceTop(p);
        if (fromY >= top - 0.15 && toY <= top) return p;
      }
    }
    return null;
  }
  private updatePrompt() {
    let text: string;
    const pl = this.player, boat = this.boat;
    if (this.ride || this.climb) text = txt("Soltarse");
    else if (this.car) text = this.car.moto ? txt("Bajar de la moto") : txt("Bajar del coche");
    else if (boat.aboard) text = this.alto(this.boat.x, this.boat.z) > -1.0 ? txt("Bajar del barco") : txt("Tirarse al agua");
    else if (this.campus?.criaturas.montada) text = txt("Bajarse de {nombre}", { nombre: this.campus.criaturas.montada.d.nombre }); else if (this.sentado) text = txt("Levantarse"); else if (pl.grounded && this.campus?.accion(pl.x, pl.y, pl.z)) text = this.campus.accion(pl.x, pl.y, pl.z)!.texto;
    else if (this.campus?.criaturas.cerca(pl.x - ORIGEN.x, pl.y, pl.z - ORIGEN.z)) text = txt("Montar en {nombre}", { nombre: this.campus.criaturas.cerca(pl.x - ORIGEN.x, pl.y, pl.z - ORIGEN.z)!.d.nombre }); else if (pl.grounded && this.puestas.coche(pl.x, pl.y, pl.z)) text = this.puestas.coche(pl.x, pl.y, pl.z)!.asset in MOTOS ? txt("Subir a la moto") : txt("Subir al coche"); else if (this.nearZip()) text = txt("Lanzarse por la tirolina");
    else if (Math.hypot(boat.x - pl.x, boat.z - pl.z) < 3.6) text = txt("Subir al barco");
    else { const tree = this.nearTree(), near = tree ? null : this.nearProp(); text = tree ? (tree.fromTop ? txt("Bajar del árbol") : "Trepar") : near ? CUTTABLE[near.p.kind]! : txt("Saltar"); }
    if (text !== this.prompt) { this.prompt = text; this.hooks.onPrompt(text); }
  }
  /** Altura donde se pisa: el suelo, la tarima del muelle, la torre de la tirolina o la copa de un árbol gigante. */
  private walkY(x: number, z: number, yNow = this.player.y): number {
    let y = this.alto(x, z); const d = dockOf(this.seed), zp = this.zip;
    if (Math.abs(z - d.z) <= d.width / 2 && x >= d.x - d.length / 2 && x <= d.x + d.length / 2) y = Math.max(y, 1.0);
    if (yNow > zp.deckA - 1.4 && Math.hypot(x - zp.a.x, z - zp.a.z) <= 2.1) y = Math.max(y, zp.deckA);
    if (yNow > zp.platB - 1.4 && Math.hypot(x - zp.b.x, z - zp.b.z) <= 2.4) y = Math.max(y, zp.platB);
    for (const c of this.chunks.values()) {
      if (c.lod > 0) continue;
      for (const p of c.props) {
        if (p.kind !== "gigante") continue;
        const tc = treeClimb(p);
        if (yNow > tc.restY - 1.4 && Math.hypot(x - p.x, z - p.z) <= tc.platform) y = Math.max(y, tc.restY);
      }
    }
    y = this.bodies.suelo(x, z, yNow, y);
    return this.campus ? this.campus.suelo(x, z, yNow, y) : y;
  }
  playerAt() { return { x: this.player.x, y: this.player.y, z: this.player.z, aboard: this.boat.aboard, ry: this.player.ry, walking: this.player.walk > 0.3 }; }
  /** MENTES_V1 - dónde está ahora cada habitante del campus con quien se puede hablar: a tu altura y a la vista. */
  habitantes(): { tipo: "vecino" | "criatura" | "animal"; id: string; x: number; z: number }[] {
    const c = this.campus; if (!c) return []; const y = this.player.y, a = <T extends "vecino" | "criatura" | "animal">(tipo: T, q: { id: string; x: number; z: number }) => ({ tipo, id: q.id, x: q.x + ORIGEN.x, z: q.z + ORIGEN.z });
    return [...c.gente.donde().filter((q) => q.visible && Math.abs(q.y - y) < 4).map((q) => a("vecino", q)), ...c.criaturas.lista().filter((q) => q.jinete === "yo" || Math.abs(q.y - y) < 8).map((q) => a("criatura", q)), ...c.animales.donde().filter((q) => q.visible && Math.abs(q.y - y) < 3).map((q) => a("animal", q))];
  }
  get clock() { return this.time; }
  /** La criatura que montas, en coordenadas del mundo: el compañero la ve en su pantalla. */
  mounted(): Montura | undefined { const c = this.campus?.criaturas.montada; return c ? { id: c.d.id, x: c.x + ORIGEN.x, y: c.y, z: c.z + ORIGEN.z, ry: c.ry, anda: Math.min(1, c.v / c.p.vel), vuela: c.vuela } : undefined; }
  boatAt() { return { ...this.boat }; }

  // ───────── Rodaje ─────────
  setFilm(film: FilmHook | null): void {
    this.film = film; this.held = false;
    if (!film) { this.gear?.destroy(); this.gear = null; this.stage(null); this.shape = null; this.layout(); this.eye.camera!.fov = this.inside ? 72 : 56; }
  }
  /** Encuadre de cine: el lienzo toma la forma pedida y, con `pixels`, una resolución fija en el lado largo (para grabar). */
  setFrame(aspect: number, pixels = 0): void { this.shape = { aspect, pixels }; this.layout(); }
  /** CAMPUS_V1 - alguien lleva una cámara o se repite una toma: el protagonista no se maneja. */
  get frenado() { return this.held; }
  private layout(): void {
    const canvas = this.app.graphicsDevice.canvas as HTMLCanvasElement, box = canvas.parentElement ?? canvas, w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    const s = this.shape, fw = s ? Math.min(w, h * s.aspect) : w, fh = s ? fw / s.aspect : h;
    if (s?.pixels) {
      const even = (v: number) => Math.round(v / 2) * 2, ratio = Math.min(this.app.graphicsDevice.maxPixelRatio, devicePixelRatio || 1), long = s.pixels;
      this.app.setCanvasResolution(pc.RESOLUTION_FIXED, even(s.aspect >= 1 ? long : long * s.aspect) / ratio, even(s.aspect >= 1 ? long / s.aspect : long) / ratio);
    } else this.app.setCanvasResolution(pc.RESOLUTION_AUTO);
    this.app.resizeCanvas(fw, fh);
    canvas.style.position = s ? "absolute" : ""; canvas.style.left = s ? `${(w - fw) / 2}px` : ""; canvas.style.top = s ? `${(h - fh) / 2}px` : "";
  }
  get canvas(): HTMLCanvasElement { return this.app.graphicsDevice.canvas as HTMLCanvasElement; }
  /** CORTINAS_V1 - mueve el centro de lo que se ve a un lado (-1 a 1) sin girar la cámara: el protagonista queda en medio del hueco que dejan las cortinas. */
  ponLente(centro: number): void {
    const cam = this.eye.camera; if (!cam) return;
    const c = clamp(centro, -1, 1);
    cam.calculateProjection = (Math.abs(c) < 0.002 ? null : (m: pc.Mat4) => { m.setPerspective(cam.fov, cam.aspectRatio, cam.nearClip, cam.farClip, cam.horizontalFov); m.data[8] = -c; }) as never;
  }
  /** Avisa justo después de dibujar cada cuadro. Devuelve cómo dejar de avisar. */
  alPintar(fn: () => void): () => void { this.app.on("frameend", fn); return () => { if (!this.dead) this.app.off("frameend", fn); }; }
  /** Una foto de lo que se ve: hay que cogerla justo después de dibujar. */
  photo(): Promise<Blob | null> { return new Promise((resolve) => { if (this.dead) { resolve(null); return; } this.app.once("frameend", () => this.canvas.toBlob((b) => resolve(b), "image/jpeg", 0.94)); }); }
  /** Quién hay en escena. Los nombres de los jugadores no salen: van a parar a textos para otras IA. */
  private actors(): ActorNow[] {
    const pl = this.player, me = this.who, out: ActorNow[] = [{ id: "yo", name: txt("Protagonista"), look: lookOf(me), who: me, x: pl.x, y: pl.y + (this.boat.aboard ? 0.62 : 0), z: pl.z, ry: pl.ry, walk: pl.walk, air: !pl.grounded && !pl.swim && !this.climb && !this.boat.aboard }];
    for (const [id, { p }] of this.peers) out.push({ id, name: p.who.name || txt("Compañero"), look: lookOf(p.who), who: p.who, x: p.x, y: p.y + (p.aboard ? 0.62 : 0), z: p.z, ry: p.ry, walk: p.walking ? 1 : 0, air: false });
    for (const [id, { c, doll }] of this.characters) { const at3 = doll.root.getPosition(); if (Math.hypot(at3.x - pl.x, at3.z - pl.z) < 90) out.push({ id, name: c.name, look: lookOf(c.who), who: c.who, x: at3.x, y: at3.y, z: at3.z, ry: doll.root.getEulerAngles().y, walk: 0, air: false }); }
    // Los vecinos del campus y las criaturas que haya cerca también salen en la toma: primero los más próximos.
    const cp = this.campus; if (cp) { const lx = pl.x - ORIGEN.x, lz = pl.z - ORIGEN.z, near: { d: number; a: ActorNow }[] = [];
      for (const q of cp.gente.donde()) { const d = Math.hypot(q.x - lx, q.z - lz); if (q.visible && d < 60) near.push({ d, a: { id: `vecino:${q.id}`, name: q.nombre, look: lookOf(person(q.ropa)), x: q.x + ORIGEN.x, y: q.y, z: q.z + ORIGEN.z, ry: q.ry, walk: q.anda, air: false } }); }
      for (const c of cp.criaturas.escena()) { const d = Math.hypot(c.x - lx, c.z - lz); if (d < 90) near.push({ d: c.mia ? 0 : d, a: { id: `criatura:${c.id}`, name: c.nombre, look: c.aspecto, x: c.x + ORIGEN.x, y: c.y, z: c.z + ORIGEN.z, ry: c.ry, walk: c.anda, air: c.vuela } }); }
      for (const q of near.sort((a, b) => a.d - b.d)) out.push(q.a); }
    return out;
  }
  /** Repetir una toma: cada uno va a donde estaba. Con `null` todo vuelve a su sitio. */
  private stage(list: ActorNow[] | null): void {
    const pl = this.player;
    if (!list) {
      for (const d of this.extras.values()) d.destroy(); this.extras.clear(); this.campus?.gente.pon("", null); this.campus?.criaturas.pon("", null);
      if (this.parked) { Object.assign(pl, this.parked, { vy: 0, walk: 0, grounded: true, swim: false }); this.parked = null; }
      return;
    }
    if (!this.parked) { this.parked = { x: pl.x, y: pl.y, z: pl.z, ry: pl.ry }; this.climb = null; this.ride = null; this.boat.aboard = false; this.campus?.criaturas.suelta(); this.sentado = false; }
    const yo = list.find((a) => a.id === "yo"), cp = this.campus; let montado = false;
    for (const a of list) {
      const [clase, quien] = a.id.split(":"); if (quien) { const p = { x: a.x - ORIGEN.x, y: a.y, z: a.z - ORIGEN.z, ry: a.ry, anda: a.walk, vuela: a.air }; if (clase === "vecino") cp?.gente.pon(quien, p); else if (yo && cp?.criaturas.pon(quien, p, { x: yo.x - ORIGEN.x, y: yo.y, z: yo.z - ORIGEN.z })) montado = true; }
    }
    for (const a of list) {
      let doll = a.id === "yo" ? this.doll : this.characters.get(a.id)?.doll ?? this.peers.get(a.id)?.doll ?? this.extras.get(a.id);
      if (!doll && a.who) { doll = this.cuerpo(a.who); this.app.root.addChild(doll.root); this.extras.set(a.id, doll); }
      if (a.id === "yo") Object.assign(pl, { x: a.x, y: a.y, z: a.z, ry: a.ry, vy: 0, walk: a.walk, grounded: true });
      if (!doll) continue;
      doll.root.setPosition(a.x, a.y, a.z); doll.root.setEulerAngles(0, a.ry, 0); doll.pose(this.time, a.id === "yo" && montado ? 0 : a.walk, a.id === "yo" && montado ? "Sentarse" : "Quieto", a.air && !(a.id === "yo" && montado));
    }
  }

  /** El cuerpo de alguien: articulado como la gente del campus; en los mundos sin campus, el muñeco de bloques. */
  private cuerpo(who: CharacterDraft): Doll {
    const base = this.campus ? { ...haceFigura(this.app, this.campus.pintor, trazaDe(who)), key: dollKey(who) } : makeDoll(this.app, who);
    return who.modelo ? { ...haceFiguraHecha(this.app, who.modelo, base), key: dollKey(who) } : base;
  }
  private sound(event: GameSoundEvent) { this.hooks.onSound?.(event); }

  /** Las piezas construidas: se guardan en el documento y se dibujan en el mismo mundo donde juegas. */
  setBuilt(pieces: readonly BigPiece[]): void { this.built = pieces.slice(); this.rebuildBuilt(); }
  /** Las piezas del catálogo del servidor que no estaban a mano al entrar. */
  retryModels(): void { this.puestas.sync(this.built); this.puestas.otraVez(); this.crudeOld = true; }
  private floorOf(p: BigPiece): number {
    // Un edificio al que se entra se apoya en lo más alto de su terreno: así el prado no asoma por el suelo.
    if (p.y === undefined && porDentro(p.asset)) { let y = WATER_Y; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) y = Math.max(y, this.alto(p.x + i * 3.2 * p.s, p.z + j * 3.2 * p.s)); return y + 0.02; }
    return p.y ?? Math.max(this.alto(p.x, p.z), WATER_Y - 0.15) + 0.02;
  }
  /** INTERIOR_V1 - dentro de un edificio al que se entra no crecen árboles ni hierba. */
  private claros: { x: number; z: number; r: number }[] = [];
  private rebuildBuilt(): void {
    this.puestas.sync(this.built); this.crudeOld = true;
    const antes = this.claros, ahora = this.built.filter((p) => porDentro(p.asset)).map((p) => ({ x: p.x, z: p.z, r: 9.6 * p.s }));
    if (JSON.stringify(antes) === JSON.stringify(ahora)) return; this.claros = ahora;
    for (const c of [...antes, ...ahora]) for (let cx = chunkIndexAt(c.x - c.r); cx <= chunkIndexAt(c.x + c.r); cx++) for (let cz = chunkIndexAt(c.z - c.r); cz <= chunkIndexAt(c.z + c.r); cz++) this.rebuildChunkAt(cx, cz);
  }
  /** Lo que no tiene modelo se dibuja con formas propias, todo en una malla. Solo se rehace si ha cambiado. */
  private drawCrude(): void {
    this.crudeOld = false; const list = this.built.filter((p) => p.kind !== "personaje" && !(modelOf(p) && this.puestas.listo(p.id)));
    if (list.length === this.crude.length && list.every((p, i) => p === this.crude[i])) return; this.crude = list;
    if (this.builtEntity) { this.builtEntity.destroy(); this.builtEntity = null; }
    if (this.builtMesh) { this.builtMesh.destroy(); this.builtMesh = null; }
    const g = new Geo(), solids: Solido[] = [], floors: Suelo[] = [];
    for (const p of list) { const y = this.floorOf(p), body = bodyOf(p, y); solids.push(...body.solids); floors.push(...body.floors); emitBuilt(g, p, y); }
    this.bodies.quitar("construido"); this.bodies.poner("construido", solids, floors);
    if (!g.tris) return;
    const mesh = g.mesh(this.app.graphicsDevice), entity = new pc.Entity("construido", this.app), mi = new pc.MeshInstance(mesh, this.mat);
    mi.castShadows = true; entity.addComponent("render", { meshInstances: [mi] }); this.app.root.addChild(entity);
    this.builtMesh = mesh; this.builtEntity = entity;
  }
  /** Cambiar cómo es el protagonista sin volver a levantar el mundo. */
  setWho(who: CharacterDraft): void { this.who = who; if (this.doll.key === dollKey(who)) return; this.doll.destroy(); this.doll = this.cuerpo(who); this.app.root.addChild(this.doll.root); }

  // ───────── CONSTRUIR_V2: cámara suelta, tocar y arrastrar piezas ─────────
  /** Si una pieza se ha quedado encima del jugador, sale a su lado. */
  private salDeLaPieza() {
    const pl = this.player; if (this.boat.aboard || this.car) return;
    for (let i = 0; i < 160; i++) {
      const a = i * 2.4, r = 0.9 * Math.sqrt(i), x = pl.x + Math.cos(a) * r, z = pl.z + Math.sin(a) * r;
      if (this.bodies.empuja(x, z, pl.y, 0.4).tocado || this.campus?.empuja(x, z, pl.y)) continue;
      if (i) this.carry(x, z); return;
    }
  }
  setBuilding(on: boolean): void {
    if (!on) this.salDeLaPieza();
    if (on === (this.build !== null)) return; const pl = this.player;
    if (!on) { this.build = null; this.chosen = null; this.ring.enabled = false; this.campus?.cargaYa(pl.x, pl.z); this.planAt = 0; this.camPitch = this.inside ? 2 : 22; return; }
    this.leaveCar(); if (this.campus?.criaturas.montada) this.bajaDeCriatura(); this.joy.x = this.joy.y = 0;
    const to = { x: pl.x, z: pl.z, dist: 34, pitch: 38 }; this.build = { x: to.x, z: to.z, y: pl.y + 1, dist: 14, pitch: 24, to, view: "orbital" };
  }
  get center() { const b = this.build?.to ?? this.player; return { x: b.x, z: b.z }; }
  get distance() { return this.build?.to.dist ?? 34; }
  choose(id: string | null): void { this.chosen = id; }
  /** La cámara de construir, dicha desde los botones. */
  aim(next: { x: number; z: number; dist: number; view: CameraView }): void {
    const b = this.build; if (!b) return; b.to.x = clamp(next.x, -BIG_HALF + 4, BIG_HALF - 4); b.to.z = clamp(next.z, -BIG_HALF + 4, BIG_HALF - 4); b.to.dist = clamp(next.dist, 7, 170);
    if (next.view !== b.view) { b.view = next.view; b.to.pitch = next.view === "superior" ? 86 : next.view === "perspectiva" ? 52 : next.view === "libre" ? 16 : 38; }
  }
  /** Un dedo gira o desplaza según la vista; dos dedos, siempre desplazan. */
  dragBuild(dx: number, dy: number, fingers: number): void {
    const b = this.build; if (!b) return;
    if (fingers === 1 && (b.view === "orbital" || b.view === "libre")) { this.camYaw -= dx * 0.32; b.to.pitch = clamp(b.to.pitch + dy * 0.22, b.view === "libre" ? 4 : 12, 86); b.pitch = b.to.pitch; return; }
    const k = (b.dist * 1.05) / Math.max(1, this.canvas.clientHeight), a = this.camYaw * rad, ahead = (dy * k) / Math.max(0.35, Math.sin(b.pitch * rad)), side = -dx * k;
    b.to.x = b.x = clamp(b.to.x + Math.cos(a) * side - Math.sin(a) * ahead, -BIG_HALF + 4, BIG_HALF - 4); b.to.z = b.z = clamp(b.to.z - Math.sin(a) * side - Math.cos(a) * ahead, -BIG_HALF + 4, BIG_HALF - 4);
  }
  pinchBuild(k: number, turn: number): void { const b = this.build; if (!b) return; b.to.dist = b.dist = clamp(b.to.dist / k, 7, 170); this.camYaw += turn; }
  private rayAt(px: number, py: number) { const cam = this.eye.camera!, o = cam.screenToWorld(px, py, cam.nearClip), d = cam.screenToWorld(px, py, 100).sub(o).normalize(); return { o, d }; }
  /** Qué punto del suelo (o de un piso, o de un techo plano) hay debajo del dedo. */
  floorAt(px: number, py: number): { x: number; y: number; z: number; t: number; floor?: number } | null {
    const { o, d } = this.rayAt(px, py), at3 = (t: number) => [o.x + d.x * t, o.y + d.y * t, o.z + d.z * t] as const;
    const ground = (x: number, y: number, z: number) => { const land = Math.max(this.alto(x, z), WATER_Y - 0.15), a = this.campus ? this.campus.suelo(x, z, y, land) : land; return this.bodies.suelo(x, z, y, a); };
    let last = 0;
    for (let t = 0.5; t < 900; t += Math.max(0.35, t * 0.012)) {
      const [x, y, z] = at3(t); if (Math.abs(x) > BIG_HALF || Math.abs(z) > BIG_HALF) return null;
      if (y <= ground(x, y, z)) { let a = last, b = t; for (let i = 0; i < 12; i++) { const m = (a + b) / 2, [mx, my, mz] = at3(m); if (my <= ground(mx, my, mz)) b = m; else a = m; } const [fx, fy, fz] = at3(b), land = Math.max(this.alto(fx, fz), WATER_Y - 0.15), h = ground(fx, fy, fz); return { x: fx, y: h, z: fz, t: b, ...(h - land > 0.08 ? { floor: h } : {}) }; }
      last = t;
    }
    return null;
  }
  /** Qué se ha tocado: una pieza, un personaje o a ti (`yo`). */
  pieceAt(px: number, py: number): string | null {
    const { o, d } = this.rayAt(px, py), floor = this.floorAt(px, py); let best: string | null = null, near = floor ? floor.t + 0.8 : 900;
    const hit = (id: string, x: number, y: number, z: number, ry: number, w: number, h: number, l: number, cx = 0, cz = 0, k = 1, pad = 0.2) => {
      const a = ry * rad, c = Math.cos(a), n = Math.sin(a), to = (p: number, q: number) => [(p * c - q * n) / k, (p * n + q * c) / k] as const, [ox, oz] = to(o.x - x, o.z - z), [dx, dz] = to(d.x, d.z), oy = (o.y - y) / k, dy = d.y / k; let lo = 0, hi = Infinity;
      for (const [q, v, m, size] of [[ox, dx, cx, w], [oy, dy, h / 2, h], [oz, dz, cz, l]] as const) { const a1 = (m - size / 2 - pad - q) / v, b1 = (m + size / 2 + pad - q) / v; lo = Math.max(lo, Math.min(a1, b1)); hi = Math.min(hi, Math.max(a1, b1)); }
      if (lo <= hi && lo < near) { near = lo; best = id; }
    };
    for (const p of this.built) { if (p.kind === "personaje") continue; const b = this.sizeOf(p); hit(p.id, p.x, this.floorOf(p), p.z, p.ry, b.x, b.y, b.z, 0, 0, p.s); }
    for (const [id, { doll }] of this.characters) { const p = doll.root.getPosition(); hit(id, p.x, p.y, p.z, 0, 0.9, 1.85, 0.7, 0, 0, 1, 0.4); }
    hit("yo", this.player.x, this.player.y, this.player.z, 0, 0.9, 1.85, 0.7, 0, 0, 1, 0.4);
    return best;
  }
  private sizeOf(p: BigPiece): { x: number; y: number; z: number } {
    const m = this.puestas.medida(p.id); if (m) return m;
    const b = bodyOf({ ...p, s: 1 }, 0).solids[0]; if (!b) return { x: 1.5, y: 1.5, z: 1.5 };
    const wide = p.kind === "naturaleza" ? 2.6 : 0; return { x: Math.max(wide, b.hw * 2), y: b.y1 + (p.kind === "edificio" ? 2 : wide), z: Math.max(wide, b.hd * 2) };
  }
  /** Altura a la que se apoya algo en un punto, viniendo de `y`. */
  restAt(x: number, z: number, y: number): number | undefined { const land = Math.max(this.alto(x, z), WATER_Y - 0.15), h = this.campus ? this.campus.suelo(x, z, y, land) : land; return h - land > 0.08 ? h : undefined; }
  /** Punto de la pantalla sobre la cabeza de una pieza elegida. */
  aboveBuilt(id: string): { x: number; y: number; behind: boolean } | null {
    if (id === "yo") return this.above("player"); if (this.characters.has(id)) return this.above("char", id);
    const p = this.built.find((v) => v.id === id); if (!p) return null; const q = this.eye.camera!.worldToScreen(new pc.Vec3(p.x, this.floorOf(p) + this.sizeOf(p).y * p.s + 0.2, p.z)); return { x: q.x, y: q.y, behind: q.z < 0 };
  }
  private showRing(): void {
    const id = this.build ? this.chosen : null; let at3: { x: number; y: number; z: number; r: number } | null = null;
    if (id === "yo") at3 = { ...this.player, r: 1.7 }; else if (id && this.characters.has(id)) { const p = this.characters.get(id)!.doll.root.getPosition(); at3 = { x: p.x, y: p.y, z: p.z, r: 1.7 }; }
    else if (id) { const p = this.built.find((v) => v.id === id); if (p) { const z = this.sizeOf(p); at3 = { x: p.x, y: this.floorOf(p), z: p.z, r: Math.max(1.5, Math.max(z.x, z.z) * p.s * 1.25) }; } }
    this.ring.enabled = at3 !== null; if (at3) { this.ring.setPosition(at3.x, at3.y + 0.12, at3.z); this.ring.setLocalScale(at3.r, 0.05, at3.r); }
  }
  /** Los personajes con IA y los vecinos: el mastermind manda la lista y el motor les pone su muñeco en el mundo. */
  syncCharacters(list: readonly WorldCharacter[]): void {
    const keep = new Set(list.map((c) => c.id));
    for (const [id, item] of [...this.characters]) if (!keep.has(id)) { item.doll.destroy(); this.characters.delete(id); this.encargos.delete(id); }
    for (const c of list) {
      const have = this.characters.get(c.id);
      const same = have && have.home.x === c.x && have.home.z === c.z, home = { x: c.x, z: c.z }, go = same ? have.go : { x: c.x, z: c.z, wait: 1, walk: 0, ry: 180 };
      if (same && !this.build) { c.x = have.c.x; c.z = have.c.z; } // quien paseaba sigue por donde iba
      if (have && have.doll.key === dollKey(c.who)) { have.c = c; have.home = home; have.go = go; continue; }
      if (have) have.doll.destroy();
      const doll = this.cuerpo(c.who); this.app.root.addChild(doll.root);
      doll.root.setPosition(c.x, Math.max(this.alto(c.x, c.z), WATER_Y - 0.1), c.z); doll.root.setEulerAngles(0, 180, 0);
      this.characters.set(c.id, { c, doll, home, go });
    }
  }
  /** RUTINAS_V1 - los vecinos sencillos pasean, vigilan o te siguen, como en el mundo de antes. */
  private routine(q: { c: WorldCharacter; home: { x: number; z: number }; go: { x: number; z: number; wait: number; walk: number; ry: number } }, dt: number): void {
    const { c, home, go } = q, pl = this.player, kind = c.who.brain.routine;
    if (this.build) { c.x = go.x = home.x; c.z = go.z = home.z; go.walk = 0; go.wait = 1; return; }
    let speed = 0; const gap = Math.hypot(pl.x - c.x, pl.z - c.z); if (gap > 160 && kind !== "Sigue al jugador") return;
    if (kind === "Sigue al jugador") {
      if (gap > 90) { if (this.car || this.boat.aboard || this.campus?.criaturas.montada || !pl.grounded || pl.swim) return; c.x = pl.x - 2; c.z = pl.z - 2; } // te alcanza cuando te paras
      const a = pl.ry * rad; go.x = pl.x + Math.cos(a) * 1.8; go.z = pl.z - Math.sin(a) * 1.8; const far = Math.hypot(go.x - c.x, go.z - c.z); if (far > (go.walk > 0.1 ? 0.4 : 1.5)) speed = far > 6 ? RUN * 1.1 : far > 3 ? WALK : 4.6;
    } else if (kind !== "Atiende un local" && gap > 3.5 && (go.wait -= dt) <= 0) {
      if (Math.hypot(go.x - c.x, go.z - c.z) < 0.6) { const r = Math.random() * (kind === "Vigila" ? 6 : 13), a = Math.random() * 7; go.x = home.x + Math.cos(a) * r; go.z = home.z + Math.sin(a) * r; go.wait = 1 + Math.random() * 3; } else speed = 1.9;
    }
    if (speed) {
      const dx = go.x - c.x, dz = go.z - c.z, d = Math.hypot(dx, dz) || 1, step = Math.min(d, speed * dt), nx = c.x + (dx / d) * step, nz = c.z + (dz / d) * step, y = this.alto(c.x, c.z), hit = this.bodies.empuja(nx, nz, y, 0.4);
      if (this.alto(hit.x, hit.z) < WATER_Y + 0.1 || (hit.tocado && Math.hypot(hit.x - c.x, hit.z - c.z) < step * 0.2)) { go.x = c.x; go.z = c.z; go.wait = 0.5; speed = 0; } else { c.x = hit.x; c.z = hit.z; go.ry = Math.atan2(dx, dz) / rad; }
    }
    go.walk += ((speed ? Math.min(1, speed / 4) : 0) - go.walk) * Math.min(1, dt * 8);
  }
  // ───────── ACOMPAÑAR_V1: los personajes hacen caso con el cuerpo ─────────
  private readonly encargos = new Map<string, Encargo>();
  /** Que alguien te siga, te espere, te lleve a un sitio o se vuelva al suyo. Dice si de verdad puede. */
  encarga(id: string, modo: Encargo["modo"], a?: { x: number; z: number }): boolean {
    const q = this.characters.get(id); if (!q || (modo === "lleva" && !a)) return false;
    const have = this.encargos.get(id), to = modo === "vuelve" ? q.home : a ?? { x: q.c.x, z: q.c.z };
    this.encargos.set(id, { modo, x: to.x, z: to.z, y: have?.y ?? q.c.y ?? this.walkY(q.c.x, q.c.z, this.alto(q.c.x, q.c.z) + 0.5), atasco: 0, rodeo: 0, lado: 1, margen: this.borde(to) }); return true;
  }
  /** Si el sitio es un edificio, se llega a su puerta y no a su centro. */
  private borde(a: { x: number; z: number }): number {
    const p = this.built.find((q) => q.kind === "edificio" && Math.hypot(q.x - a.x, q.z - a.z) < 0.5), m = p && this.puestas.medida(p.id); return p ? (m ? Math.hypot(m.x, m.z) / 2 : 6) * p.s + 1.5 : 0;
  }
  /** Qué está haciendo por ti. */
  encargoDe(id: string): Encargo["modo"] | null { return this.encargos.get(id)?.modo ?? null; }
  /** ¿Se llega andando? Más lejos, o con el lago por medio, es mejor saltar los dos. */
  sePuedeAndar(id: string, a: { x: number; z: number }, tope = 180): boolean {
    const q = this.characters.get(id); if (!q) return false; const d = Math.hypot(a.x - q.c.x, a.z - q.c.z); if (d > tope) return false;
    for (let i = 1, n = Math.ceil(d / 4); i < n; i++) if (this.alto(q.c.x + ((a.x - q.c.x) * i) / n, q.c.z + ((a.z - q.c.z) * i) / n) < WATER_Y + 0.05) return false;
    return true;
  }
  private junto(q: Reparto, e: Encargo): void {
    const pl = this.player, a = (pl.ry + 180) * rad; let x = pl.x + Math.sin(a) * 2, z = pl.z + Math.cos(a) * 2;
    const p = this.bodies.empuja(x, z, pl.y, 0.4), s = this.campus?.empuja(p.x, p.z, pl.y) ?? p; x = s.x; z = s.z;
    q.c.x = x; q.c.z = z; e.y = this.walkY(x, z, pl.y + 0.5); e.atasco = 0;
  }
  private cumple(q: Reparto, e: Encargo, dt: number): void {
    const { c, go } = q, pl = this.player, libre = !this.boat.aboard && !this.car && !this.ride && !this.climb && !this.campus?.criaturas.montada && !pl.swim;
    const lejos = Math.hypot(pl.x - c.x, pl.z - c.z); let v = 0, tx = e.x, tz = e.z, cerca = 0.5;
    if (e.modo === "sigue") {
      tx = pl.x; tz = pl.z; cerca = go.walk > 0.1 ? 2.1 : 3;
      // Has viajado de golpe o hay algo en medio: aparece a tu espalda, cuando pisas suelo.
      if (libre && pl.grounded && (lejos > 45 || e.atasco > 2.5)) { this.junto(q, e); return; }
      if (lejos > 60) { go.walk = 0; return; }
      v = lejos > 9 ? RUN * 1.15 : lejos > 5 ? WALK * 1.15 : WALK * 0.75;
    } else if (e.modo === "lleva") {
      if (lejos > 60 && libre && pl.grounded) { this.junto(q, e); return; }
      // Va delante, pero no te deja atrás.
      v = lejos > 13 ? 0 : lejos > 8 ? WALK * 0.55 : WALK; cerca = Math.max(1.6, e.margen);
    } else if (e.modo === "vuelve") v = lejos > 70 ? 60 : WALK;
    const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
    if (e.modo !== "espera" && d <= cerca && e.modo !== "sigue") {
      if (e.modo === "vuelve") { c.x = q.home.x; c.z = q.home.z; this.encargos.delete(c.id); go.walk = 0; return; }
      e.modo = "espera"; e.x = c.x; e.z = c.z; this.hooks.onLlega?.(c.id); v = 0;
    }
    let anda = 0;
    if (v && e.modo !== "espera" && d > cerca) {
      const paso = Math.min(d - cerca * 0.9, v * dt), giro = e.rodeo > 0 ? e.lado * 1.25 : 0, a = Math.atan2(dx, dz) + giro, mx = Math.sin(a), mz = Math.cos(a); e.rodeo = Math.max(0, e.rodeo - dt);
      const p = this.bodies.empuja(c.x + mx * paso, c.z + mz * paso, e.y, 0.36), s = this.campus?.empuja(p.x, p.z, e.y) ?? p, y = this.walkY(s.x, s.z, e.y), hecho = Math.hypot(s.x - c.x, s.z - c.z);
      if (y < WATER_Y - 0.2 || y - e.y > 1.4) e.atasco += dt;
      else { c.x = s.x; c.z = s.z; e.y += (y - e.y) * Math.min(1, dt * 14); if (Math.abs(y - e.y) > 1.5) e.y = y; if (hecho > 0.001) go.ry = Math.atan2(mx, mz) / rad; anda = Math.min(1, v / RUN + 0.35); e.atasco = hecho < paso * 0.35 ? e.atasco + dt : Math.max(0, e.atasco - dt * 0.5); }
      // Contra una pared: la rodea por un lado, luego por el otro; si no hay manera, da un salto adelante.
      if (e.modo !== "sigue" && e.rodeo <= 0 && e.atasco > 0.5) { e.rodeo = 1.4; e.lado = -e.lado; }
      if (e.modo !== "sigue" && e.atasco > 5) { const k = Math.min(d, 6), t = tierraFirme((x, z) => this.alto(x, z), c.x + (dx / d) * k, c.z + (dz / d) * k); c.x = t.x; c.z = t.z; e.y = this.walkY(c.x, c.z, this.alto(c.x, c.z) + 0.5); e.atasco = 0; }
    } else { e.atasco = 0; e.y = this.walkY(c.x, c.z, e.y + 0.1); }
    go.walk += (anda - go.walk) * Math.min(1, dt * 8);
  }
  /** Un gesto temporal de un personaje (bailar, saludar) pedido por una capacidad MCP. */
  characterGesture(id: string, gesture: string, seconds = 4): void { this.gestures.set(id, { g: gesture, until: this.time + seconds }); }
  /** El otro jugador de la sala: su muñeco con la ropa que trae y su postura al andar. */
  setPeer(id: string, state: PeerView | null): void {
    const suyos = () => this.campus?.gente.acompanaDe(id, state?.acomp ?? [], (state?.x ?? 0) - ORIGEN.x, state?.y ?? 0, (state?.z ?? 0) - ORIGEN.z);
    if (!state) { const have = this.peers.get(id); if (have) { if (have.m) this.campus?.criaturas.pon(have.m.id, null); have.doll.destroy(); this.peers.delete(id); } suyos(); return; }
    const have = this.peers.get(id);
    if (have) { have.p = state; suyos(); return; }
    const doll = this.cuerpo(state.who); this.app.root.addChild(doll.root);
    doll.root.setPosition(state.x, state.y, state.z); doll.root.setEulerAngles(0, state.ry, 0);
    this.peers.set(id, { p: state, doll }); suyos();
  }
  /** BOCADILLO_V1 - dónde cae en la pantalla la cabeza de alguien: el jugador, un personaje o el otro jugador. */
  above(kind: "player" | "char" | "peer" | "vecino" | "criatura" | "animal", id?: string): { x: number; y: number; behind: boolean } | null {
    const cam = this.eye.camera; if (!cam) return null;
    let x: number, y: number, z: number;
    if (kind === "player") { x = this.player.x; y = this.player.y + (this.boat.aboard ? 0.62 : 0) + 2.15; z = this.player.z; }
    else if (kind === "char") {
      const c = this.characters.get(id ?? ""); if (!c) return null;
      x = c.c.x; z = c.c.z; y = Math.max((this.encargos.get(c.c.id)?.y ?? c.c.y ?? this.walkY(c.c.x, c.c.z, this.alto(c.c.x, c.c.z))), WATER_Y - 0.1) + 2.1;
    } else if (kind === "vecino") {
      const q = this.campus?.gente.donde().find((v) => v.id === id); if (!q?.visible) return null;
      x = q.x + ORIGEN.x; y = q.y + 2.05; z = q.z + ORIGEN.z;
    } else if (kind === "criatura") {
      const q = this.campus?.criaturas.lista().find((v) => v.id === id); if (!q) return null;
      x = q.x + ORIGEN.x; y = q.y + q.alto; z = q.z + ORIGEN.z;
    } else if (kind === "animal") {
      const q = this.campus?.animales.donde().find((v) => v.id === id); if (!q?.visible) return null;
      x = q.x + ORIGEN.x; y = q.y + (q.especie === "vaca" || q.especie === "caballo" ? 2.2 : q.especie === "oveja" || q.especie === "cabra" ? 1.4 : 0.9); z = q.z + ORIGEN.z;
    } else {
      const p = this.peers.get(id ?? ""); if (!p) return null;
      x = p.p.x; y = p.p.y + (p.p.aboard ? 0.62 : 0) + 2.15; z = p.p.z;
    }
    const q = cam.worldToScreen(new pc.Vec3(x, y, z));
    // En Rodaje el lienzo puede ser más pequeño que la pantalla y estar centrado.
    const el = this.canvas, inside = q.x >= 0 && q.y >= 0 && q.x <= el.clientWidth && q.y <= el.clientHeight;
    return { x: q.x + el.offsetLeft, y: q.y + el.offsetTop, behind: q.z < 0 || (this.shape !== null && !inside) };
  }
  /** Punto delante del jugador (hacia donde mira la cámara): ahí se pone lo que construyes. */
  frontSpot(far = 4.5): { x: number; z: number; y: number; ry: number; floor?: number } {
    // Dentro de un edificio, la pieza se queda a este lado de la pared y en el piso donde estás.
    const pl = this.player, a = this.camYaw * rad, eye = pl.y + 1, wall = this.campus?.vista([pl.x, eye, pl.z], [pl.x - Math.sin(a) * far, eye, pl.z - Math.cos(a) * far]) ?? far, dist = Math.min(far, Math.max(1, wall - 0.5));
    const yaw = this.camYaw * rad, x = clamp(this.player.x - Math.sin(yaw) * dist, -BIG_HALF + 2, BIG_HALF - 2), z = clamp(this.player.z - Math.cos(yaw) * dist, -BIG_HALF + 2, BIG_HALF - 2);
    const land = this.alto(x, z), y = this.walkY(x, z, pl.y);
    return { x, z, y, ry: ((this.camYaw + 180) % 360 + 360) % 360, ...(y - land > 0.05 ? { floor: y } : {}) };
  }

  /** La capa de luces: baldosas de los caminos y plantas del bosque de setas que se encienden al pasar. */
  private updateGlow() {
    if (this.time - this.glowAt < 0.09) return;
    this.glowAt = this.time;
    for (const [id, when] of this.trail) if (this.time - when >= TRAIL_SECONDS) this.trail.delete(id);
    for (const [id, when] of this.lit) if (this.time - when >= TRAIL_SECONDS) this.lit.delete(id);
    if (!this.trail.size && !this.lit.size && !this.glowMesh) return;
    const g = new Geo();
    for (const [id, when] of this.trail) {
      const tile = this.tileById.get(id); if (!tile) continue;
      const k = trailBrightness(this.time - when), r = 1.55 + 0.55 * k, y = tile.y + 0.07, hex = mix("#14303a", mix(tile.color, "#ffffff", 0.25), k);
      g.quad(at(tile.x - r, y, tile.z - r), at(tile.x + r, y, tile.z - r), at(tile.x + r, y, tile.z + r), at(tile.x - r, y, tile.z + r), hex, 1, [tile.x, y - 4, tile.z]);
    }
    for (const [id, when] of this.lit) {
      let found: Prop | null = null;
      for (const c of this.chunks.values()) { if (c.lod > 0) continue; const hit = c.props.find((p) => p.id === id); if (hit) { found = hit; break; } }
      if (!found) continue;
      const k = trailBrightness(this.time - when), s = 0.55 + 0.75 * k;
      blob(g, found.x, found.y + 0.85 * found.s, found.z, 0.4 * found.s * s, 0.46 * found.s * s, 0.4 * found.s * s, mix("#1a3326", found.color, k));
    }
    if (this.glowMesh) { this.glowMesh.destroy(); this.glowMesh = null; }
    if (g.tris > 0) {
      const mesh = g.mesh(this.app.graphicsDevice), mi = new pc.MeshInstance(mesh, this.matGlow); mi.castShadows = false; mi.receiveShadows = false;
      this.glowMesh = mesh; const render = this.glowEntity.render; if (render) render.meshInstances = [mi];
    } else { const render = this.glowEntity.render; if (render) render.meshInstances = []; }
  }

  // ───────── Cada cuadro ─────────
  private update(delta: number) {
    if (this.dead || this.asleep) return;
    if (this.crudeOld) this.drawCrude();
    const dt = Math.min(delta, 0.05); this.time += dt;
    this.saltaYa(dt);
    const pl = this.player, boat = this.boat, seed = this.seed;
    // Teclado: se suma al joystick.
    let jx = this.joy.x, jy = this.joy.y;
    const kx = (this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0) - (this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0);
    const ky = (this.keys.has("KeyS") || this.keys.has("ArrowDown") ? 1 : 0) - (this.keys.has("KeyW") || this.keys.has("ArrowUp") ? 1 : 0);
    if (kx || ky) { jx = kx; jy = ky; }
    if (this.held || this.build) { jx = 0; jy = 0; this.campus?.criaturas.ponAltura(0); }
    const sprint = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    const walk = Math.min(1, Math.hypot(jx, jy));

    let climbing = false, riding = false;
    if (this.build) { pl.walk = 0; climbing = this.climb !== null; riding = this.ride !== null; } // quien construye deja al personaje quieto
    else if (this.car) {
      const c = this.car, gas = -jy; c.speed += (gas * c.top - c.speed) * Math.min(1, dt * (gas ? 1.3 : 2.2));
      pl.ry -= jx * dt * 95 * clamp(c.speed / 8, -1, 1); const a = pl.ry * rad, nx = clamp(pl.x + Math.sin(a) * c.speed * dt, -BIG_HALF + 4, BIG_HALF - 4), nz = clamp(pl.z + Math.cos(a) * c.speed * dt, -BIG_HALF + 4, BIG_HALF - 4);
      const own = this.bodies.empuja(nx, nz, pl.y, 1.3), here = own.tocado ? own : { x: nx, z: nz }, wall = this.campus?.empuja(here.x, here.z, pl.y, 1.3) ?? here, y = this.walkY(wall.x, wall.z, pl.y);
      if (own.tocado || wall !== here) c.speed *= 0.9;
      if (c.posado) {
        const base = Math.max(y, WATER_Y + 0.3), alza = VUELO * clamp(Math.abs(c.speed) / 9, 0, 1);
        if (base - pl.y > 5) c.speed *= -0.25; else { pl.x = wall.x; pl.z = wall.z; pl.y = Math.max(base, pl.y + (base + alza - pl.y) * Math.min(1, dt * 1.8)); if (this.suelo(pl.x, pl.z, pl.y)) c.posado = { x: pl.x, z: pl.z }; }
      } else if (y < WATER_Y || y - pl.y > 1.6) c.speed *= -0.25; else { pl.x = wall.x; pl.z = wall.z; pl.y += (y - pl.y) * Math.min(1, dt * 14); }
      pl.vy = 0; pl.walk = 0; pl.grounded = true; pl.swim = false; this.puestas.lleva(c.id, pl.x, pl.y, pl.z, pl.ry);
      this.camYaw += ((((pl.ry + 180 - this.camYaw) % 360) + 540) % 360 - 180) * Math.min(1, dt * 2.6);
    } else if (this.ride) {
      // Colgado del cable: acelera al bajar y al final se para en la torre. Con el botón o el salto te sueltas.
      riding = true;
      const z = this.zip, r = this.ride;
      r.speed = Math.min(17.5, r.speed + 7.5 * dt); r.t += (r.speed * dt) / z.length;
      const t = Math.min(1, r.t);
      pl.x = clamp(z.a.x + (z.b.x - z.a.x) * t, -BIG_HALF + 2, BIG_HALF - 2); pl.y = z.a.y + (z.b.y - z.a.y) * t - 1.95; pl.z = clamp(z.a.z + (z.b.z - z.a.z) * t, -BIG_HALF + 2, BIG_HALF - 2);
      pl.ry = Math.atan2(z.b.x - z.a.x, z.b.z - z.a.z) / rad; pl.walk = 0; pl.vy = 0; pl.swim = false; pl.grounded = false;
      if (r.t >= 1) { this.ride = null; pl.y = z.platB + 0.06; pl.vy = 0; this.bump(8); }
    } else if (this.climb) {
      // Trepando un árbol gigante por el tronco: arriba y abajo con la palanca o W/S.
      climbing = true;
      const c = this.climb, p = c.p, tc = treeClimb(p), up = -jy;
      c.h = clamp(c.h + up * 3.8 * dt, 0, tc.topH);
      const radAt = tc.trunk * (1.05 - 0.25 * (c.h / Math.max(1, tc.topH)));
      pl.x = p.x + Math.sin(c.a) * radAt; pl.z = p.z + Math.cos(c.a) * radAt; pl.y = p.y + c.h;
      pl.ry = Math.atan2(-Math.sin(c.a), -Math.cos(c.a)) / rad; pl.vy = 0; pl.grounded = false; pl.swim = false; pl.walk = Math.abs(up) > 0.15 ? 1 : 0;
      if (c.h >= tc.topH && up > 0.1) {
        // Ya arriba: se sube a la plataforma de la copa.
        const out = tc.platform * 0.62;
        pl.x = p.x + Math.sin(c.a) * out; pl.z = p.z + Math.cos(c.a) * out; pl.y = tc.restY; pl.vy = 0; pl.grounded = true; pl.walk = 0;
        this.climb = null; this.bump(8);
      } else if (c.h <= 0.01 && up < -0.1) { this.climb = null; pl.y = this.alto(pl.x, pl.z); pl.vy = 0; pl.grounded = true; }
    } else if (this.campus?.criaturas.montada) {
      const f = this.campus.criaturas, c = f.montada!, r = f.lleva(dt, jx, jy, sprint, this.camYaw); pl.x = clamp(r.x + ORIGEN.x, -BIG_HALF + 2, BIG_HALF - 2); pl.y = r.y; pl.z = clamp(r.z + ORIGEN.z, -BIG_HALF + 2, BIG_HALF - 2); pl.ry = r.ry; pl.vy = 0; pl.walk = 0; pl.swim = false; pl.grounded = false;
      if (walk > 0.08 && jy < 0.3) { const g = ((r.ry + 180 - this.camYaw + 540) % 360 + 360) % 360 - 180; this.camYaw += clamp(g, -60, 60) * Math.min(1, dt * 0.9); }
      if (f.tocoSuelo) this.bajaDeCriatura(); else this.lejosCriatura = c.p.camara * c.k;
    } else if (boat.aboard) {
      const top = sprint ? 15 : 11, throttle = -jy, turn = -jx;
      boat.speed += (throttle * top - boat.speed) * Math.min(1, dt * (throttle ? 0.85 : 1.8));
      if (Math.abs(throttle) < 0.05 && Math.abs(boat.speed) < 0.05) boat.speed = 0;
      boat.ry += turn * dt * 75 * Math.min(1, Math.abs(boat.speed) / 3 + 0.12) * (boat.speed < -0.1 ? -1 : 1);
      const a = boat.ry * rad, nx = boat.x + Math.sin(a) * boat.speed * dt, nz = boat.z + Math.cos(a) * boat.speed * dt;
      if (this.alto(nx, nz) > -0.35) { boat.speed *= -0.25; } else { boat.x = clamp(nx, -BIG_HALF + 2, BIG_HALF - 2); boat.z = clamp(nz, -BIG_HALF + 2, BIG_HALF - 2); }
      pl.x = boat.x; pl.z = boat.z; pl.ry = boat.ry; pl.walk = 0; pl.swim = false;
      pl.y = WATER_Y + waveAt(boat.x, boat.z, this.time) * 0.9 + 0.1;
      if (Math.abs(boat.speed) > 1 && this.time - this.oarAt > 0.85) { this.oarAt = this.time; this.sound({ type: "remo" }); }
    } else {
      // Palanca a fondo: en un momento ya va corriendo. A medias, pasea.
      this.rush = clamp(this.rush + (walk > 0.92 ? dt * 2.2 : -dt * 5), 0, 1);
      const speed = (pl.swim ? SWIM : sprint ? RUN : WALK + (RUN - WALK) * this.rush) * this.brio, pull = this.pull;
      // La cámara acompaña al girar, sin tener que usar el otro dedo.
      if (walk > 0.08 && !kx) this.camYaw -= jx * dt * (this.inside ? 62 : 38);
      if (walk > 0.08) {
        const n = Math.hypot(jx, jy) || 1, ux = jx / n, uy = jy / n, yaw = this.camYaw * rad;
        const mx = ux * Math.cos(yaw) + uy * Math.sin(yaw), mz = -ux * Math.sin(yaw) + uy * Math.cos(yaw);
        pl.x = clamp(pl.x + mx * speed * dt * walk, -BIG_HALF + 2, BIG_HALF - 2); pl.z = clamp(pl.z + mz * speed * dt * walk, -BIG_HALF + 2, BIG_HALF - 2);
        pl.ry = Math.atan2(mx, mz) / rad; this.sentado = false;
      }
      const hit = this.sentado ? null : this.bodies.empuja(pl.x, pl.z, pl.y, 0.34); if (hit?.tocado) { pl.x = hit.x; pl.z = hit.z; }
      const libre = this.sentado ? null : this.campus?.empuja(pl.x, pl.z, pl.y); if (libre) { pl.x = libre.x; pl.z = libre.z; }
      this.stepMeters += speed * dt * walk;
      if (this.stepMeters >= 2.3) {
        this.stepMeters = 0;
        const dk = dockOf(seed), onDock = Math.abs(pl.z - dk.z) <= dk.width / 2 && pl.x >= dk.x - dk.length / 2 && pl.x <= dk.x + dk.length / 2 && pl.y > 0.8;
        this.sound({ type: "paso", surface: pl.swim ? "agua" : onDock ? "madera" : surfaceAt(seed, pl.x, pl.z) });
      }
      pl.walk += ((walk > 0.08 ? walk * (pl.swim ? 0.4 : 1) : 0) - pl.walk) * Math.min(1, dt * 10);
      const beforeY = pl.y, ground = this.walkY(pl.x, pl.z, pl.y), swimY = WATER_Y - 0.55 + waveAt(pl.x, pl.z, this.time) * 0.25;
      if (this.sentado) { pl.vy = 0; pl.grounded = true; pl.swim = false; }
      else if (ground < swimY) { if (!pl.swim) this.sound({ type: "agua" }); pl.swim = true; pl.y = swimY; pl.vy = 0; pl.grounded = false; }
      else {
        pl.swim = false; pl.vy -= pull * dt; pl.y += pl.vy * dt;
        // Caer sobre una seta de rebote lanza hacia arriba: cada color, una altura.
        if (pl.vy < 0) { const m = this.bounceAt(pl.x, pl.z, beforeY, pl.y); if (m) { pl.y = bounceTop(m); pl.vy = Math.sqrt(2 * pull * (BOUNCE_HEIGHT[m.color] ?? 8)); pl.grounded = false; this.sound({ type: "rebote" }); this.hooks.onBounce?.(m.color ?? ""); this.bump(8); } }
        if (pl.y <= ground) { if (!pl.grounded) { if (pl.vy < -6) this.bump(6); if (pl.vy < -2) this.sound({ type: "aterrizaje" }); } pl.y = ground; pl.vy = 0; pl.grounded = true; } else if (pl.vy > 0) pl.grounded = false;
      }
      // La barca queda donde la dejes, meciéndose en el agua.
      if (this.alto(boat.x, boat.z) > -0.35) { const a = boat.ry * rad, bx = boat.x + Math.sin(a) * 0.6, bz = boat.z + Math.cos(a) * 0.6; if (this.alto(bx, bz) > -0.5) { boat.x = bx; boat.z = bz; } }
    }
    const vuelo = this.excursion;
    if (!this.build && vuelo?.altura !== undefined && pl.y < vuelo.altura - 4.5 && dentroExcursion(vuelo.recorrido, pl.x, pl.z)) {
      const entrada = vuelo.recorrido.paradas[0];
      this.goTo(entrada.x, entrada.z, 90, vuelo.altura);
    }
    const boatY = WATER_Y + waveAt(boat.x, boat.z, this.time) * 0.9 + 0.08;
    this.boatEntity.setPosition(boat.x, boatY, boat.z); this.boatEntity.setEulerAngles(Math.sin(this.time * 1.5) * 2.2, boat.ry, Math.sin(this.time * 1.15 + 1) * 2.6);
    this.stride += dt * (1 + pl.walk * (this.rush * 0.55 + 0.2)); this.doll.root.enabled = (!this.car || this.car.moto) && !(this.inside && !this.build && !this.film);
    const suya = this.car?.moto ? this.built.find((p) => p.id === this.car!.id) : undefined, moto = suya ? suya.s * MOTOS[suya.asset]! : 0, atras = ASIENTO.z * moto, asiento = this.doll.asiento ?? 0.38;
    if (moto) this.doll.agarra = { x: PUNO.x * moto, y: (PUNO.y - ASIENTO.y) * moto + asiento, z: (PUNO.z - ASIENTO.z) * moto };
    this.doll.root.setPosition(pl.x + Math.sin(pl.ry * rad) * atras, pl.y + (boat.aboard ? 0.62 : moto ? ASIENTO.y * moto - asiento : 0), pl.z + Math.cos(pl.ry * rad) * atras); // en la barca va de pie sobre las tablas
    this.doll.root.setEulerAngles(0, pl.ry, 0);
    this.doll.pose(this.stride, pl.walk, climbing ? "Trepar" : moto ? "Montar" : this.sentado || this.campus?.criaturas.montada ? "Sentarse" : pl.walk < 0.1 ? this.gestoMio : "Quieto", riding || (!this.campus?.criaturas.montada && (!pl.grounded && !pl.swim && !climbing)));
    // Personajes con IA: en su sitio, mirando a quien pasa y saludando si te acercas.
    for (const q of this.characters.values()) {
      const { c, doll, go } = q;
      if (c.id.startsWith("bosque-")) {
        const dx = pl.x - c.x, dz = pl.z - c.z;
        doll.root.enabled = dx * dx + dz * dz < 95 * 95 && (!this.ramal || pesoRaices(c.x, c.z) <= 0.18);
        if (!doll.root.enabled) continue;
      }
      let e = this.encargos.get(c.id);
      // Al construir, cada uno vuelve a donde está puesto.
      if (e && this.build) { c.x = q.home.x; c.z = q.home.z; go.walk = 0; this.encargos.delete(c.id); e = undefined; }
      if (e) this.cumple(q, e, dt); else if (c.brain === "script" && !this.film) this.routine(q, dt);
      e = this.encargos.get(c.id);
      const d = Math.hypot(pl.x - c.x, pl.z - c.z);
      doll.root.setPosition(c.x, Math.max((e?.y ?? c.y ?? this.walkY(c.x, c.z, this.alto(c.x, c.z))), WATER_Y - 0.1), c.z);
      if (go.walk > 0.15) { doll.root.setEulerAngles(0, go.ry, 0); doll.pose(this.time, go.walk, "Quieto", false); continue; }
      if (d < 30) doll.root.setEulerAngles(0, Math.atan2(pl.x - c.x, pl.z - c.z) / rad, 0);
      const gesture = this.gestures.get(c.id);
      doll.pose(this.time, 0, gesture && gesture.until > this.time ? gesture.g : d < 12 && Math.sin(this.time * 0.9) > 0.55 ? "Saludar" : "Quieto", false);
    }
    // El otro jugador de la sala (si la hay).
    for (const q of this.peers.values()) {
      const { p, doll } = q, cr = this.campus?.criaturas, n = this.parked ? undefined : p.cria;
      if (q.m && q.m.id !== n?.id && !this.parked) { cr?.pon(q.m.id, null); delete q.m; }
      if (cr && n && cr.montada?.d.id !== n.id && [n.x, n.y, n.z, n.ry, n.anda].every(Number.isFinite)) {
        const m = q.m ??= { ...n }, k = Math.hypot(n.x - m.x, n.z - m.z) > 60 ? 1 : Math.min(1, dt * 3.5); m.x += (n.x - m.x) * k; m.y += (n.y - m.y) * k; m.z += (n.z - m.z) * k; m.ry += (((n.ry - m.ry + 540) % 360 + 360) % 360 - 180) * k; m.anda = n.anda; m.vuela = n.vuela;
        cr.pon(m.id, { ...m, x: m.x - ORIGEN.x, z: m.z - ORIGEN.z }); const s = cr.silla(m.id); if (s) { doll.root.setPosition(s.x + ORIGEN.x, s.y, s.z + ORIGEN.z); doll.root.setEulerAngles(0, s.ry, 0); doll.pose(this.time, 0, "Sentarse", false); continue; }
      }
      doll.root.setPosition(p.x, p.y + (p.aboard ? 0.62 : 0), p.z);
      doll.root.setEulerAngles(0, p.ry, 0);
      doll.pose(this.time, p.walking ? 1 : 0, "Quieto", false);
    }

    const techo = this.campus ? this.campus.bajoTecho(pl.x, pl.y, pl.z) : Infinity; let dist = this.zoomTo ?? (this.car ? 12 : this.ride ? 12 : this.campus?.criaturas.montada ? this.lejosCriatura : boat.aboard ? 14 : climbing ? 8 : techo < 4.5 ? 4.6 : techo < 9 ? 6 : 9);
    if (this.campus || this.ramal) { const y0 = this.camYaw * rad, p0 = this.camPitch * rad, h = pl.y + 1.55, f = (k: number) => [pl.x + Math.sin(y0) * Math.cos(p0) * k, h + Math.sin(p0) * k, pl.z + Math.cos(y0) * Math.cos(p0) * k] as const, libre = Math.max(0.9, Math.min(this.campus?.vista([pl.x, h, pl.z], f(dist)) ?? Infinity, this.bodies.vista([pl.x, h, pl.z], f(dist)))); dist = Math.min(dist, libre); this.lejosCam += (dist - this.lejosCam) * Math.min(1, dt * (dist < this.lejosCam ? 16 : 3.5)); dist = Math.min(this.lejosCam, libre + 0.25); }
    const tx = pl.x, ty = pl.y + 1.5, tz = pl.z, yaw = this.camYaw * rad, pitch = this.camPitch * rad;
    let cx = tx + Math.sin(yaw) * Math.cos(pitch) * dist, cz = tz + Math.cos(yaw) * Math.cos(pitch) * dist, cy = ty + Math.sin(pitch) * dist;
    const floor = this.alto(cx, cz) + (this.campus ? 0.5 : 1.3); if (cy < floor) cy = floor;
    if (this.build) {
      const b = this.build, k = Math.min(1, dt * 8); b.x += (b.to.x - b.x) * k; b.z += (b.to.z - b.z) * k; b.dist += (b.to.dist - b.dist) * k; b.pitch += (b.to.pitch - b.pitch) * k;
      b.y += (Math.max(this.alto(b.x, b.z), WATER_Y) + 1.5 - b.y) * k; const p = b.pitch * rad, flat = Math.cos(p) * b.dist, ex = b.x + Math.sin(yaw) * flat, ez = b.z + Math.cos(yaw) * flat;
      this.eye.setPosition(ex, Math.max(b.y + Math.sin(p) * b.dist, this.alto(ex, ez) + 0.8, WATER_Y + 0.8), ez); this.eye.lookAt(b.x, b.y, b.z);
    } else if (this.inside) {
      // Desde los ojos: lo que se ve es hacia donde mira la cara.
      const h = pl.y + (this.car ? 1.55 : this.sentado ? 1.15 : this.campus?.criaturas.montada ? 1.75 : EYES + (boat.aboard ? 0.62 : 0)) + Math.abs(Math.sin(this.stride * 8.6)) * 0.05 * pl.walk, f = Math.cos(pitch);
      this.eye.setPosition(tx, h, tz); this.eye.lookAt(tx - Math.sin(yaw) * f, h - Math.sin(pitch), tz - Math.cos(yaw) * f); if (pl.walk < 0.1 && !boat.aboard && !this.car && !this.climb && !this.ride && !this.sentado && !this.campus?.criaturas.montada) pl.ry = this.camYaw + 180;
    } else { this.eye.setPosition(cx, cy, cz); this.eye.lookAt(tx, ty, tz); }
    const tiembla = this.aura?.paso(dt, this.camYaw) ?? 0;
    if (tiembla > 0 && !this.film && !this.build) this.eye.translate(Math.sin(this.time * 71) * tiembla, Math.sin(this.time * 93 + 1) * tiembla * 0.7, 0);
    if (walk > 0.1 || this.build || this.film) this.verBandadaHasta = 0;
    if (this.verBandadaHasta > this.time) {
      this.eye.setPosition(tx - 3, ty + 1.2, tz + 5);
      const bandada = this.fenomenos.get("migracion")?.entity;
      if (bandada?.enabled) this.eye.lookAt(bandada.getPosition());
      else this.eye.lookAt(tx - 26, ty + 20, tz);
    }
    this.showRing();
    if (this.film) {
      const aspect = this.shape?.aspect ?? 1, out = this.film.step(dt, this.time, this.actors(), { x: cx, y: cy, z: cz, tx, ty, tz, lens: 18 / Math.tan(28 * rad) / Math.max(1, aspect) }, (x, z) => this.alto(x, z));
      this.held = out.hold;
      if (out.actors || this.parked) this.stage(out.actors);
      (this.gear ??= new Gear(this.app)).show(out.gear, this.time);
      if (out.pose) {
        // Una cámara de cine tampoco ve a través de una pared: se acerca hasta tener al actor delante.
        let p = out.pose; const de = [p.tx, p.ty, p.tz] as const, a = [p.x, p.y, p.z] as const, lejos = Math.hypot(a[0] - de[0], a[1] - de[1], a[2] - de[2]), libre = Math.min(this.campus?.vista(de, a) ?? Infinity, this.bodies.vista(de, a));
        if (libre < lejos - 0.05) { const k = Math.max(0.6, libre - 0.25) / lejos; if (k < 1) p = { ...p, x: de[0] + (a[0] - de[0]) * k, y: de[1] + (a[1] - de[1]) * k, z: de[2] + (a[2] - de[2]) * k }; }
        this.eye.setPosition(p.x, p.y, p.z); this.eye.lookAt(p.tx, p.ty, p.tz);
        // La palanca va según lo que se ve en pantalla, aunque la cámara la lleve otro.
        this.camYaw = Math.atan2(p.x - p.tx, p.z - p.tz) / rad;
      }
      this.eye.camera!.fov = out.pose ? fovOf(out.pose.lens, aspect) : this.inside ? 72 : 56;
    }

    this.velX = (pl.x - this.lastX) / Math.max(dt, 1e-3) * 2.2; this.velZ = (pl.z - this.lastZ) / Math.max(dt, 1e-3) * 2.2; this.lastX = pl.x; this.lastZ = pl.z;
    this.animaFenomenos(this.build?.x ?? pl.x, this.build?.z ?? pl.z);
    this.muestraArboleda(this.build?.x ?? pl.x, this.build?.z ?? pl.z);
    this.syncChunks(); if (this.build) this.campus?.actualiza(dt, this.time, this.build.x, this.build.y, this.build.z); else this.campus?.actualiza(dt, this.time, pl.x, pl.y, pl.z);
    // Los caminos de colores y las plantas de luz se encienden al pisarlos y se apagan solos detrás.
    if (!this.ride && !this.climb) {
      for (const tile of nearPathTiles(this.paths, pl.x, pl.z, 3.6)) this.trail.set(tile.id, this.time);
      for (const c of this.chunks.values()) { if (c.lod > 0) continue; for (const p of c.props) if ((p.kind === "luz" || p.kind === "farol") && !this.lit.has(p.id) && Math.hypot(p.x - pl.x, p.z - pl.z) < 3.4) { this.lit.set(p.id, this.time); this.sound({ type: "luz" }); } }
    }
    this.updateGlow();
    if (this.time - this.promptAt > 0.25) { this.promptAt = this.time; this.updatePrompt(); }
    // Sonidos naturales de fondo: pájaros de día, grillos de noche y agua junto al lago.
    if (this.time - this.natureAt > 6) {
      this.natureAt = this.time + 4 + (Math.sin(this.time * 7.3) + 1) * 4;
      const hour = new Date().getHours();
      if (hour >= 21 || hour < 7) this.sound({ type: "grillo" });
      else if (this.alto(pl.x, pl.z) < 2) this.sound({ type: "lago" });
      else this.sound({ type: "pajaro" });
    }

    // Cuentas de rendimiento: imágenes por segundo, trozos, dibujos y memoria.
    this.frames++;
    const now = performance.now();
    if (now - this.fpsAt >= 500) {
      this.fps = (this.frames * 1000) / (now - this.fpsAt); this.frames = 0; this.fpsAt = now;
      if (this.autoQuality) {
        if (this.fps < 24) this.slow++; else this.slow = 0;
        if (this.slow >= 6 && this.qualityKey !== "baja") { this.qualityKey = this.qualityKey === "alta" ? "media" : "baja"; this.slow = 0; this.applyQuality(true); }
      }
      if (now - this.statsAt >= 500) {
        this.statsAt = now;
        const stats = this.app.stats as unknown as { drawCalls?: { total?: number }; frame?: { triangles?: number } }, perf = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
        this.ambienteDeRaices(pesoRaices(pl.x, pl.z) > 0.18);
        const spot = whereAt(pl.x, pl.z, boat.aboard, seed);
        this.hooks.onStats({ fps: Math.round(this.fps), chunks: this.chunks.size, drawCalls: stats.drawCalls?.total ?? 0, triangles: stats.frame?.triangles ?? 0, memoryMB: perf ? Math.round(perf.usedJSHeapSize / 1048576) : 0, quality: this.qualityKey, heading: this.conCampus && dentroCampus(pl.x, pl.z) ? txt("Campus AgntiaPro") : this.conCiudad && enCiudad(pl.x, pl.z) ? txt("Ciudad") : this.campus?.orilla?.donde(pl.x, pl.z) ? txt("La orilla del lago") : spot.heading, at: this.campus && dentroCampus(pl.x, pl.z) ? this.campus.donde(pl.x, pl.z) : this.campus?.orilla?.donde(pl.x, pl.z) ?? spot.at });
      }
    }
  }
}

/** Dónde estás, dicho en palabras: prado, lago, isla… y cuánto queda para el muelle o la isla. */
function whereAt(x: number, z: number, aboard: boolean, seed: number): { heading: string; at: string } {
  const claro = claroCercano(x, z, 23);
  if (!aboard && claro) return { heading: claro.capa === "raices" ? txt("Bosque bajo tierra") : txt("Bosque de las Dos Orillas"), at: claro.nombre };
  const y = heightAt(seed, x, z), dist = (px: number, pz: number) => Math.round(Math.hypot(x - px, z - pz));
  const heading = y < WATER_Y - 0.2 ? (aboard ? txt("Navegando por el lago") : txt("Nadando en el lago")) : surfaceAt(seed, x, z) === "bosque" ? txt("Bosque mágico") : y > 40 ? txt("Montaña") : txt("Prado");
  const dock = dockOf(seed), toDock = dist(dock.x, dock.z), toIsland = Math.max(0, Math.round(Math.hypot(x - ISLAND.x, z - ISLAND.z) - ISLAND.r)), toSpawn = dist(SPAWN.x, SPAWN.z);
  const at = toDock < 25 ? txt("En el muelle") : toIsland < 25 ? txt("En la isla") : surfaceAt(seed, x, z) === "prado" && toDock < 900 ? txt("A {todock} m del muelle", { todock: toDock }) : toSpawn < 30 ? txt("Punto de partida") : surfaceAt(seed, x, z) === "bosque" ? txt("Isla del lago") : txt("A {toisland} m de la isla", { toisland: toIsland });
  return { heading, at };
}
