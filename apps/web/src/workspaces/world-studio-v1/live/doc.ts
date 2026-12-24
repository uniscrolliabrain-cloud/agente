// MUNDO_3D_V1 - el mundo que se está editando: cambios puros, deshacer y avisos. No sabe nada del motor.
import { GROUND_CELL, GROUND_N, MAX_PIECES, WORLD_SIZE, type WorldDoc, type WorldPiece } from "../../../../../../packages/domain/src/world-doc";
import { LEO, SETTINGS } from "../defaults";
import type { CharacterDraft } from "../contracts";

export { GROUND_CELL, GROUND_N, WORLD_SIZE, type WorldDoc, type WorldPiece };
export const PERSON = "persona", GROUND = "suelo";
export const HEIGHT_STEP = 0.5;
export type Brush = { tool: "terreno" | "agua" | "caminos"; erase: boolean } | null;
const half = WORLD_SIZE / 2, a = 97;
export const newId = () => (globalThis.crypto?.randomUUID?.() ?? `p${Date.now()}${Math.random().toString(36).slice(2)}`).slice(0, 36);
export const inside = (v: number) => Math.min(half - 1, Math.max(-half + 1, v));
const round = (v: number) => Math.round(v * 100) / 100;

const flat = () => ({ cells: "h".repeat(GROUND_N * GROUND_N), heights: "a".repeat((GROUND_N + 1) ** 2) });
export const person = (over: Partial<CharacterDraft> = {}): CharacterDraft => ({ ...LEO, ...over, brain: { ...LEO.brain, ...(over.brain ?? {}) } });

/** Altura del suelo en un punto, en metros. */
export function heightAt(heights: string, x: number, z: number): number {
  const u = Math.min(GROUND_N - 1e-4, Math.max(0, (x + half) / GROUND_CELL)), v = Math.min(GROUND_N - 1e-4, Math.max(0, (z + half) / GROUND_CELL));
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, at = (p: number, q: number) => (heights.charCodeAt(q * (GROUND_N + 1) + p) - a) * HEIGHT_STEP;
  return (at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv;
}
export function cellAt(cells: string, x: number, z: number): string {
  const i = Math.floor((x + half) / GROUND_CELL), j = Math.floor((z + half) / GROUND_CELL);
  return i < 0 || j < 0 || i >= GROUND_N || j >= GROUND_N ? "h" : cells[j * GROUND_N + i]!;
}
/** Una pasada de pincel sobre el suelo. Devuelve el mismo suelo si no cambia nada. */
export function paint(ground: WorldDoc["ground"], brush: NonNullable<Brush>, x: number, z: number): WorldDoc["ground"] {
  if (brush.tool === "terreno") {
    const out = [...ground.heights], r = 7; let changed = false;
    // Una cúpula: el centro sube un escalón y lo de alrededor lo acompaña.
    const peak = Math.min(20, Math.round(heightAt(ground.heights, x, z) / HEIGHT_STEP) + 1);
    for (let q = 0; q <= GROUND_N; q++) for (let p = 0; p <= GROUND_N; p++) {
      const d = Math.hypot(p * GROUND_CELL - half - x, q * GROUND_CELL - half - z);
      if (d > r) continue;
      const k = q * (GROUND_N + 1) + p, now = out[k]!.charCodeAt(0) - a, dome = Math.round(peak * Math.cos((d / r) * (Math.PI / 2)) ** 2);
      const next = brush.erase ? Math.max(0, now - (d < r * 0.8 ? 1 : 0)) : Math.max(now, Math.min(dome, now + 2));
      if (next !== now) { out[k] = String.fromCharCode(a + next); changed = true; }
    }
    return changed ? { ...ground, heights: out.join("") } : ground;
  }
  const out = [...ground.cells], r = brush.tool === "agua" ? 3 : 1.7, value = brush.erase ? "h" : brush.tool === "agua" ? "a" : "c"; let changed = false;
  for (let j = 0; j < GROUND_N; j++) for (let i = 0; i < GROUND_N; i++) {
    if (Math.hypot((i + 0.5) * GROUND_CELL - half - x, (j + 0.5) * GROUND_CELL - half - z) > r) continue;
    const k = j * GROUND_N + i; if (out[k] !== value) { out[k] = value; changed = true; }
  }
  return changed ? { ...ground, cells: out.join("") } : ground;
}

const p = (id: string, asset: string, name: string, kind: WorldPiece["kind"], x: number, z: number, ry = 0, s = 1, more: Partial<WorldPiece> = {}): WorldPiece => ({ id, asset, name, kind, x, z, ry, s, ...more });
const C = "city-builder-kaykit/", M = "medieval-hexagon-kaykit/";
/** El fundador y su hijo, de juguete. Quien entra lleva al suyo y se encuentra con el otro. */
export const DAD: Partial<CharacterDraft> = { role: "Creador de este mundo", skin: "#eeb48f", hair: "Rizado", hairColor: "#54301f", eyes: "#6d8ea3", beard: "Larga", face: "Tranquilo", top: "Camisa con corbata", topColor: "#25232b", bottomColor: "#3b3a45", shoeColor: "#2b2734" };
export const SON: Partial<CharacterDraft> = { role: "Explorador", skin: "#e3a37c", hair: "Rizado", hairColor: "#3b2720", eyes: "#5b3a22", face: "Risa", top: "Camiseta", topColor: "#f4f1ea", bottomColor: "#3d6fd0", shoeColor: "#e5484d" };
export interface Family { me: string; other: string; dad: boolean }
/** El primer mundo: una plaza pequeña, ya con vida, para tocar y cambiar. */
export function starterWorld(family: Family = { me: "Leo", other: "Papá", dad: false }, name = "Plaza del Lago"): WorldDoc {
  let ground: WorldDoc["ground"] = flat();
  for (const [x, z] of [[20, -4], [23, -1], [25, 3], [22, 5], [19, 2], [24, 7], [27, 0], [28, 5]] as const) ground = paint(ground, { tool: "agua", erase: false }, x, z);
  for (let t = -26; t <= 14; t += 1.2) ground = paint(ground, { tool: "caminos", erase: false }, t, 5 + Math.sin(t / 6) * 1.2);
  for (let t = 5; t >= -15; t -= 1.2) ground = paint(ground, { tool: "caminos", erase: false }, 0, t);
  for (const [x, z, n] of [[-24, -24, 9], [-19, -27, 6], [26, -26, 7]] as const) for (let i = 0; i < n; i++) ground = paint(ground, { tool: "terreno", erase: false }, x, z);
  const neighbour = (id: string, name_: string, x: number, z: number, look: Partial<CharacterDraft>, routine: string) => p(id, PERSON, name_, "personaje", x, z, 0, 1, { who: person({ id, name: name_, role: "Vecina", ...look, brain: { ...LEO.brain, kind: "script", routine } }) });
  return { v: 1, name, settings: { ...SETTINGS }, ground, pieces: [
    p("casa-1", `${C}building-a-without-base`, "Casa", "edificio", -11, -4, 0), p("casa-2", `${C}building-b-without-base`, "Casa", "edificio", 9, -8, 0),
    p("cabana-1", `${M}building-home-b-yellow`, "Cabaña", "edificio", -20, -5, 30), p("mercado-1", `${M}building-market-green`, "Mercado", "edificio", 9, 13, 180),
    p("molino-1", `${M}building-windmill-red`, "Molino", "edificio", -13, 17, 150), p("castillo-1", `${M}building-castle-blue`, "Castillo", "edificio", 0, -27, 0),
    p("arbol-1", `${M}tree-single-b`, "Árbol", "naturaleza", -5, -9), p("arbol-2", `${M}tree-single-a`, "Árbol", "naturaleza", 16, -13), p("arbol-3", `${M}tree-single-b`, "Árbol", "naturaleza", 17, 12, 60, 0.9), p("arbol-4", `${M}tree-single-a`, "Árbol", "naturaleza", -21, 12, 0, 1.1),
    p("bosque-1", `${M}trees-a-medium`, "Bosque", "naturaleza", -26, -16), p("bosque-2", `${M}trees-b-medium`, "Bosque", "naturaleza", 30, 18), p("roca-1", `${M}rock-single-c`, "Roca", "naturaleza", 15, 6),
    p("coche-1", `${C}car-taxi`, "Taxi", "vehiculo", -6, 5.5, 90), p("coche-2", `${C}car-police`, "Coche de policía", "vehiculo", 6, 4.2, 270),
    p("banco-1", `${C}bench`, "Banco", "objeto", 13, 1, 270, 1.3), p("farola-1", `${C}streetlight`, "Farola", "objeto", 3, 0.5, 180), p("farola-2", `${C}streetlight`, "Farola", "objeto", -16, 1.5, 180), p("pozo-1", `${M}building-well-red`, "Pozo", "objeto", -4, 11),
    p("yo", PERSON, family.me, "personaje", 0, 9, 180, 1, { who: person({ id: "yo", name: family.me, ...(family.dad ? DAD : SON) }) }),
    neighbour("familia", family.other, 2.5, 6, family.dad ? SON : DAD, "Sigue al jugador"),
    neighbour("vera", "Vera", 5, 9, { hair: "Largo", hairColor: "#a9582a", topColor: "#2fa8a0", bottomColor: "#f4f1ea", shoeColor: "#e5484d", top: "Camiseta" }, "Pasea por la plaza"),
    neighbour("nico", "Nico", -9, 9, { hair: "Rapado", hairColor: "#2a1c17", skin: "#8a5534", topColor: "#f0803c", bottomColor: "#3d8bea", accessory: "Gorra" }, "Pasea por la plaza"),
  ] };
}
export const emptyWorld = (name: string, family: Family = { me: "Leo", other: "Papá", dad: false }): WorldDoc => ({ v: 1, name, settings: { ...SETTINGS }, ground: flat(), pieces: [p("yo", PERSON, family.me, "personaje", 0, 0, 180, 1, { who: person({ id: "yo", name: family.me, ...(family.dad ? DAD : SON) }) })] });

export class WorldStore {
  doc: WorldDoc; brush: Brush = null;
  /** Empujón del joystick y del botón «Usar», para el motor. */
  readonly push = { x: 0, y: 0 }; use = 0;
  private past: WorldDoc[] = []; private grouped = "";
  private readonly listeners = new Set<() => void>();
  constructor(doc: WorldDoc) { this.doc = doc; }
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  snapshot = () => this.doc;
  tell() { for (const l of this.listeners) l(); }
  /** `group` junta en un solo «deshacer» todo un arrastre. */
  edit(change: (doc: WorldDoc) => WorldDoc, group = ""): void {
    const next = change(this.doc);
    if (next === this.doc) return;
    if (!group || group !== this.grouped) { this.past.push(this.doc); if (this.past.length > 40) this.past.shift(); }
    this.grouped = group; this.doc = next; this.tell();
  }
  settle() { this.grouped = ""; }
  load(doc: WorldDoc) { this.past = []; this.grouped = ""; this.brush = null; this.doc = doc; this.tell(); }
  get canUndo() { return this.past.length > 0; }
  undo(): boolean { const last = this.past.pop(); if (!last) return false; this.grouped = ""; this.doc = last; this.tell(); return true; }

  piece = (id: string | null) => this.doc.pieces.find((x) => x.id === id);
  update(id: string, change: Partial<WorldPiece>, group = "") {
    const clean = { ...change, ...(change.x === undefined ? {} : { x: round(inside(change.x)) }), ...(change.z === undefined ? {} : { z: round(inside(change.z)) }), ...(change.ry === undefined ? {} : { ry: round(((change.ry % 360) + 360) % 360) }), ...(change.s === undefined ? {} : { s: round(Math.min(6, Math.max(0.25, change.s))) }) };
    this.edit((d) => { const now = d.pieces.find((x) => x.id === id); return !now || Object.entries(clean).every(([k, v]) => now[k as keyof WorldPiece] === v) ? d : { ...d, pieces: d.pieces.map((x) => (x.id === id ? { ...x, ...clean } : x)) }; }, group);
  }
  add(piece: Omit<WorldPiece, "id"> & { id?: string }): WorldPiece {
    if (this.doc.pieces.length >= MAX_PIECES) throw new Error("Este mundo ya está lleno");
    const made: WorldPiece = { ...piece, id: piece.id ?? newId(), x: round(inside(piece.x)), z: round(inside(piece.z)) };
    this.edit((d) => ({ ...d, pieces: [...d.pieces, made] }));
    return made;
  }
  remove(id: string) { this.edit((d) => (d.pieces.some((x) => x.id === id) ? { ...d, pieces: d.pieces.filter((x) => x.id !== id) } : d)); }
}
/** Sitio libre cerca de donde se mira. */
export function freeSpot(store: WorldStore, x: number, z: number, room: number): { x: number; z: number } {
  for (let r = 0; r < 30; r += 1.5) for (let a = 0; a < 6.28; a += r ? 1.6 / Math.max(1, r / 2) : 7) { const p = { x: Math.round((x + Math.cos(a) * r) * 2) / 2, z: Math.round((z + Math.sin(a) * r) * 2) / 2 }; if (store.doc.pieces.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > room)) return p; }
  return { x, z };
}
