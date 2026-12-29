// GRAN_MUNDO_V2 - las piezas del catálogo dentro del gran mundo, con su modelo de verdad: cargar lo cercano, pintar y no atravesarlo.
import * as pc from "playcanvas";
import type { BigPiece } from "../../../../../../packages/domain/src/world-doc";
import { shapeOf } from "./build-catalog";
import type { Indice, Solido, Suelo } from "./campus/solidos";
import { partOf } from "./catalog";
import { applyLook } from "./looks";
import { esSuelo, Modelos, porDentro, type Modelo } from "./modelos";

interface Puesta { piece: BigPiece; model: string; entity: pc.Entity; body: pc.Entity | null; m: Modelo | null; state: "espera" | "cargando" | "listo" | "falla"; look: string; own: pc.Material[]; tries: number }
const rad = Math.PI / 180, CAR = "city-builder-kaykit/car-hatchback";
/** Qué modelo le toca a una pieza; nada, si se dibuja con formas propias. */
export function modelOf(p: BigPiece): string | null {
  if (p.kind === "personaje") return null;
  if (partOf(p.asset)?.url) return p.asset;
  return shapeOf(p) === "coche" && partOf(CAR)?.url ? CAR : null;
}

/** INTERIOR_V1 - los edificios en los que se entra: sus paredes, muebles, suelos y techo, medidos sobre el modelo. Cada fila es [x, z, medio ancho, medio fondo, altura]. */
export function interiorDe(p: Pick<BigPiece, "asset" | "x" | "z" | "ry" | "s">, y: number): { solids: Solido[]; floors: Suelo[] } | null {
  const h = porDentro(p.asset); if (!h) return null; y -= h.hunde * p.s; const a = p.ry * rad, cos = Math.cos(a), sin = Math.sin(a), s = p.s;
  const en = ([x, z, w, d]: number[]) => ({ x: p.x + (x! * cos + z! * sin) * s, z: p.z + (z! * cos - x! * sin) * s, hw: w! * s, hd: d! * s, cos, sin });
  return { solids: h.muros.map((m) => ({ ...en(m), y0: y, y1: y + m[4]! * s })), floors: [...h.suelos, ...h.techos].map((m) => ({ ...en(m), y0: y + m[4]! * s, y1: y + m[4]! * s })) };
}
export class Construido {
  private readonly puestas = new Map<string, Puesta>(); private readonly modelos: Modelos; private dead = false; private at = { x: 0, z: 0 };
  /** `cambia` avisa de que una pieza ya tiene su modelo y sobra el dibujo provisional. */
  constructor(private readonly app: pc.AppBase, private readonly cuerpos: Indice, private readonly suelo: (p: BigPiece) => number, private readonly cambia: () => void) { this.modelos = new Modelos(app); }
  destroy() { this.dead = true; this.modelos.destroy(); for (const q of this.puestas.values()) this.quita(q); this.puestas.clear(); }
  listo(id: string) { return this.puestas.get(id)?.state === "listo"; }
  /** Tamaño de la pieza sin escalar, si ya se sabe. */
  medida(id: string): pc.Vec3 | null { return this.puestas.get(id)?.m?.size ?? null; }
  sync(pieces: readonly BigPiece[]) {
    const seen = new Set<string>();
    for (const p of pieces) {
      const model = modelOf(p); if (!model) continue; seen.add(p.id);
      let q = this.puestas.get(p.id);
      if (q?.piece === p) continue;
      if (q && q.model !== model) { this.quita(q); this.puestas.delete(p.id); q = undefined; }
      if (!q) { const entity = new pc.Entity(p.id, this.app as pc.Application); this.app.root.addChild(entity); q = { piece: p, model, entity, body: null, m: null, state: "espera", look: "", own: [], tries: 0 }; this.puestas.set(p.id, q); }
      q.piece = p; this.pon(q);
    }
    for (const [id, q] of this.puestas) if (!seen.has(id)) { this.quita(q); this.puestas.delete(id); }
    this.mira(this.at.x, this.at.z);
  }
  /** Solo se cargan y se dibujan las que se ven desde aquí. */
  mira(x: number, z: number) {
    this.at = { x, z };
    for (const q of this.puestas.values()) { const d = Math.hypot(q.piece.x - x, q.piece.z - z); q.entity.enabled = d < 620; if (d < 480 && q.state === "espera") void this.carga(q); }
  }
  /** El catálogo del servidor puede llegar después que el mundo. */
  otraVez() { for (const q of this.puestas.values()) if (q.state === "falla") { q.state = "espera"; q.tries = 0; } this.mira(this.at.x, this.at.z); }
  private quita(q: Puesta) { this.cuerpos.quitar(`p:${q.piece.id}`); q.entity.destroy(); for (const m of q.own) m.destroy(); }
  private async carga(q: Puesta) {
    q.state = "cargando";
    try {
      const m = await this.modelos.get(q.model); if (this.dead || this.puestas.get(q.piece.id) !== q) return;
      q.m = m; q.state = "listo"; this.pon(q); this.cambia();
    } catch { if (!this.dead) q.state = ++q.tries < 3 ? "espera" : "falla"; }
  }
  private pon(q: Puesta) {
    const p = q.piece, y = this.suelo(p); q.entity.setPosition(p.x, y, p.z); q.entity.setEulerAngles(0, p.ry, 0); q.entity.setLocalScale(p.s, p.s, p.s); if (!q.m) return;
    const look = JSON.stringify(p.look ?? null);
    if (!q.body || look !== q.look) { // Se parte siempre del modelo limpio.
      q.body?.destroy(); for (const m of q.own) m.destroy(); q.own = []; q.body = this.modelos.copia(q.model, q.m); q.entity.addChild(q.body); q.look = look;
      if (p.look && Object.keys(p.look).length) { q.entity.syncHierarchy(); q.own = applyLook(this.app.graphicsDevice, q.body, p.look); }
    }
    this.pared(q);
  }
  /** Lo que estorba: la caja del modelo; en los árboles altos, solo el tronco. */
  private pared(q: Puesta) {
    const p = q.piece, m = q.m!, g = `p:${p.id}`; this.cuerpos.quitar(g); if (m.size.y * p.s < 0.45 || esSuelo(q.model, m)) return;
    const dentro = interiorDe(p, this.suelo(p)); if (dentro) { this.cuerpos.poner(g, dentro.solids, dentro.floors); return; }
    const a = p.ry * rad, cos = Math.cos(a), sin = Math.sin(a), thin = p.kind === "naturaleza" && m.size.y > 3 && m.size.x < 6 ? 0.18 : 0.94, y = this.suelo(p), s = p.s;
    const caja = { x: p.x + (m.center.x * cos + m.center.z * sin) * s, z: p.z + (m.center.z * cos - m.center.x * sin) * s, hw: (m.size.x * s * thin) / 2, hd: (m.size.z * s * thin) / 2, cos, sin }, alto = y + m.size.y * s;
    // A lo bajo se puede subir de un salto.
    this.cuerpos.poner(g, [{ ...caja, y0: y, y1: alto }], m.size.y * s < 2.4 && thin > 0.5 ? [{ ...caja, y0: alto, y1: alto }] : []);
  }

  // ───────── Conducir ─────────
  coche(x: number, y: number, z: number): BigPiece | null {
    let best: BigPiece | null = null, near = 3.4;
    for (const q of this.puestas.values()) { if (q.piece.kind !== "vehiculo" || q.state !== "listo") continue; const p = q.entity.getPosition(), d = Math.hypot(p.x - x, p.z - z); if (d < near && Math.abs(p.y - y) < 2) { near = d; best = q.piece; } }
    return best;
  }
  /** Mientras se conduce, el coche no choca consigo mismo. */
  arranca(id: string) { this.cuerpos.quitar(`p:${id}`); }
  lleva(id: string, x: number, y: number, z: number, ry: number) { const e = this.puestas.get(id)?.entity; if (!e) return; e.enabled = true; e.setPosition(x, y, z); e.setEulerAngles(0, ry, 0); }
}
