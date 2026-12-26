// CAMPUS_V1 - la gente del campus: aparece cuando te acercas, pasea por su sitio y te saluda. Su mente va vacía.
import type * as pc from "playcanvas";
import type { WorldCharacter } from "../characters";
import { person } from "../doc";
import { haceFigura, type Figura } from "./figura";
import { VECINOS, type Vecino } from "./gente-datos";
import type { Pintor } from "./pintor";
import { nivel, ORIGEN } from "./plano";
import { DESPACHOS } from "./zonas-centro";

/** Los vecinos con el mismo formato que los personajes del mundo. Mente vacía: la escribe AgntiaPro cuando se conecten. */
export function personajesCampus(): WorldCharacter[] {
  return VECINOS.map((q) => { const [x, z] = q.ronda[0]!; const who = person({ id: `campus-${q.id}`, name: q.nombre, role: q.papel, ...q.ropa, brain: { kind: "script", routine: "", personality: "", story: "", goals: "", prompt: "", knowledge: "", memory: false, model: "" }, mcp: { server: "campus-agntiapro", capabilities: [] } }); return { id: `campus-${q.id}`, name: q.nombre, role: q.papel, x: x + ORIGEN.x, z: z + ORIGEN.z, who, brain: "script" as const, mcp: { server: "campus-agntiapro", capabilities: [] }, default: true }; });
}
export { MENTES_ENCENDIDAS, VECINOS } from "./gente-datos";
interface Vivo { q: Vecino; f: Figura | null; x: number; y: number; z: number; ry: number; i: number; para: number; sentado: boolean }
export class Gente {
  private readonly vivos: Vivo[]; private readonly gestos = new Map<string, { g: string; hasta: number }>();
  constructor(private readonly app: pc.AppBase, private readonly pintor: Pintor, private readonly raiz: pc.Entity, private readonly piso: (x: number, z: number, y: number) => number, private readonly hora: () => number, private readonly alcance: () => number) {
    this.vivos = VECINOS.map((q, i) => { const [x, z] = q.ronda[0]!; return { q, f: null, x, y: nivel(x) + 0.1, z, ry: 90, i: 0, para: 2 + i * 0.7, sentado: false }; });
  }
  /** Sentar a alguien en una criatura. `null` lo devuelve a su sitio. */
  monta(id: string, p: { x: number; y: number; z: number; ry: number } | null) { if (p) { this.jinetes.set(id, p); return; } if (!this.jinetes.delete(id)) return; const q = this.vivos.find((v) => v.q.id === id); if (q) { [q.x, q.z] = q.q.ronda[0]! as [number, number]; q.y = nivel(q.x) + 0.1; q.i = 0; q.para = 2; } }
  private readonly jinetes = new Map<string, { x: number; y: number; z: number; ry: number }>();
  gesto(id: string, g: string, s = 4, t = 0) { this.gestos.set(id, { g, hasta: t + s }); }
  donde() { return this.vivos.map((q) => ({ id: q.q.id, nombre: q.q.nombre, papel: q.q.papel, x: q.x, y: q.y, z: q.z, visible: !!q.f })); }
  cerca(x: number, y: number, z: number, r = 2.6) { let m: Vivo | null = null, d = r; for (const q of this.vivos) { const k = Math.hypot(q.x - x, q.z - z); if (k < d && Math.abs(q.y - y) < 2) { d = k; m = q; } } return m ? { id: m.q.id, nombre: m.q.nombre } : null; }
  actualiza(dt: number, t: number, x: number, y: number, z: number) {
    const h = this.hora(), noche = h >= 22 || h < 7, R = this.alcance();
    for (const q of this.vivos) {
      const j = this.jinetes.get(q.q.id); if (j) { q.x = j.x; q.y = j.y; q.z = j.z; q.ry = j.ry; q.sentado = false; }
      // De noche, cada cual en su despacho; de día, en su sitio.
      const d = DESPACHOS.find((k) => k.id === q.q.id)!; if (!j && noche !== q.sentado) { q.sentado = noche; if (noche) { const s = d.norte ? 1 : -1; q.x = d.x + s * 0.1; q.z = d.z - s * 3.1; q.y = nivel(0) + 7 + 0.52; q.ry = d.norte ? 0 : 180; } else { [q.x, q.z] = q.q.ronda[0]! as [number, number]; q.y = nivel(q.x) + 0.1; q.i = 0; } }
      const lejos = Math.hypot(q.x - x, q.z - z), alt = Math.abs(q.y - y); if (lejos > R + 12) { if (q.f) { q.f.destroy(); q.f = null; } } else if (lejos < R && !q.f) { q.f = haceFigura(this.app, this.pintor, q.q.traza); this.raiz.addChild(q.f.root); } if (!q.f && lejos > R * 1.5) continue;
      let anda = 0, g = q.sentado || j ? "Sentarse" : "Quieto"; const mira = lejos < 6.5 && alt < 2.5, ge = this.gestos.get(q.q.id);
      if (!q.sentado && !j) { if (mira) { const a = (Math.atan2(x - q.x, z - q.z) * 180) / Math.PI; let k = ((a - q.ry + 540) % 360) - 180; k = Math.max(-220 * dt, Math.min(220 * dt, k)); q.ry += k; q.para = Math.max(q.para, 1.2); g = lejos < 5.5 && (t + q.q.alto0) % 9 < 2.6 ? "Saludar" : "Quieto"; } else if (q.para > 0) { q.para -= dt; if (q.para > 1.5 && Math.sin(t * 0.31 + q.i * 2 + q.q.alto0) > 0.35) g = "Hablar"; } else { const n = q.q.ronda.length, [ox, oz] = q.q.ronda[q.i]!, k = Math.hypot(ox - q.x, oz - q.z); if (k < 0.15) { q.para = 3 + ((q.i * 37 + q.q.alto0 * 11) % 7); if (n > 2) q.i = (q.i + 1) % n; else q.i = 1 - q.i; } else { const v2 = Math.min(k, 1.25 * dt); q.x += ((ox - q.x) / k) * v2; q.z += ((oz - q.z) / k) * v2; const a = (Math.atan2(ox - q.x, oz - q.z) * 180) / Math.PI, r = ((a - q.ry + 540) % 360) - 180; q.ry += Math.max(-260 * dt, Math.min(260 * dt, r)); anda = 0.62; } } if (q.f) q.y = this.piso(q.x, q.z, q.y); }
      if (ge && ge.hasta > t) g = q.sentado || j ? "Hablar sentado" : ge.g; if (q.f) { q.f.root.setLocalPosition(q.x, q.y, q.z); q.f.root.setLocalEulerAngles(0, q.ry, 0); q.f.pose(t + q.q.alto0, anda, g); }
    }
  }
  destroy() { for (const q of this.vivos) q.f?.destroy(); }
}
