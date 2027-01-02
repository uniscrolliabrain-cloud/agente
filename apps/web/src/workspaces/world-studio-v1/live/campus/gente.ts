// CAMPUS_V1 - la gente del campus: aparece cuando te acercas, pasea por su sitio y te saluda. Lo que piensa cada uno está en `mentes.ts`.
import type * as pc from "playcanvas";
import { haceFigura, type Figura } from "./figura";
import { VECINOS, type Vecino } from "./gente-datos";
import type { Pintor } from "./pintor";
import { nivel } from "./plano";
import type { vida } from "./orilla-datos";
import { DESPACHOS } from "./zonas-centro";

type Vida = ReturnType<typeof vida>;
/** Por debajo de esto ya es agua: quien acompaña espera en la orilla. */
const SECO = -0.35;
/** Un sitio de la semana: por dónde anda allí. `y` fija la altura donde no hay suelo que buscar, como en un muelle. */
export interface Parada { clave: string; dormir: boolean; ronda: Vecino["ronda"]; y?: number; alto: number }
interface Vivo { q: Vecino; /** Dónde le toca estar según lo que escribió. */ parada?: Parada; ronda: Vecino["ronda"]; /** Su casa en la orilla, si no duerme en el campus. */ casa?: Vida; f: Figura | null; x: number; y: number; z: number; ry: number; i: number; para: number; sentado: boolean; anda?: number }
export class Gente {
  private readonly vivos: Vivo[]; private readonly gestos = new Map<string, { g: string; hasta: number }>();
  constructor(private readonly app: pc.AppBase, private readonly pintor: Pintor, private readonly raiz: pc.Entity, private piso: (x: number, z: number, y: number) => number, private readonly hora: () => number, private readonly alcance: () => number) {
    this.vivos = VECINOS.map((q, i) => { const [x, z] = q.ronda[0] ?? [1e6, 1e6]; return { q, ronda: q.ronda, f: null, x, y: nivel(x) + 0.1, z, ry: 90, i: 0, para: 2 + i * 0.7, sentado: false }; });
  }
  /** Los de la orilla estrenan casa: el terreno ya se conoce. Quien no tenga sitio en este mundo, no sale. */
  muda(casas: readonly Vida[], piso: (x: number, z: number, y: number) => number) { this.piso = piso; for (const q of this.vivos) { const c = casas.find((k) => k.id === q.q.id); if (c) { q.casa = c; q.ronda = c.ronda; this.vuelve(q); } } for (let i = this.vivos.length - 1; i >= 0; i--) if (!this.vivos[i]!.ronda.length) this.vivos.splice(i, 1); }
  /** SEMANA_V1 - dónde le toca estar a cada uno ahora. `null` si no ha escrito nada: hace su vida de siempre. */
  agenda: ((id: string, turno: number) => Parada | null) | null = null;
  private agendaAt = -1;
  /** Cambiar de sitio solo cuando nadie mira: delante de ti no desaparece ni aparece nadie. */
  private mueve(q: Vivo, p: Parada | null, x: number, z: number) {
    if ((p?.clave ?? "") === (q.parada?.clave ?? "") || this.jinetes.has(q.q.id) || this.conmigo.has(q.q.id)) return; const ve = (a: number, b: number) => Math.hypot(a - x, b - z) < 45, [nx, nz] = p && !p.dormir ? p.ronda[0]! : [1e6, 1e6]; if (q.f && (ve(q.x, q.z) || ve(nx, nz))) return;
    if (p) q.parada = p; else delete q.parada; q.sentado = false; q.para = 2; this.vuelve(q);
  }
  private vuelve(q: Vivo) { const p = q.parada; if (p && !p.dormir) { [q.x, q.z] = p.ronda[0]! as [number, number]; q.y = p.y ?? this.piso(q.x, q.z, p.alto); q.i = 0; return; } [q.x, q.z] = q.ronda[0]! as [number, number]; q.y = q.casa ? this.piso(q.x, q.z, q.casa.noche.y) : nivel(q.x) + 0.1; q.i = 0; }
  /** Rodaje: mientras se repite una toma, cada uno está donde la toma dice. `null` los suelta. */
  pon(id: string, p: { x: number; y: number; z: number; ry: number; anda: number } | null) { if (p) this.puestos.set(id, p); else { if (id) this.puestos.delete(id); else this.puestos.clear(); } }
  /** El golpe de la música que suena, para quien pincha. */
  golpe: (() => number | null) | null = null;
  private readonly puestos = new Map<string, { x: number; y: number; z: number; ry: number; anda: number }>();
  /** Sentar a alguien en una criatura. `null` lo devuelve a su sitio. */
  monta(id: string, p: { x: number; y: number; z: number; ry: number } | null) { if (p) { this.jinetes.set(id, p); return; } if (!this.jinetes.delete(id)) return; const q = this.vivos.find((v) => v.q.id === id); if (q) { this.vuelve(q); q.para = 2; } }
  private readonly jinetes = new Map<string, { x: number; y: number; z: number; ry: number }>();
  /** COMPAÑIA_V1 - quien viene contigo: te sigue andando o corriendo y, si la dejas en un sitio, te espera. */
  private readonly conmigo = new Map<string, { modo: "sigue" | "quieta" | "vuelve"; atasco: number; /** Si viene con otro jugador de la sala, su id. */ dueno?: string }>();
  /** ACOMPANANTES_SALA_V1 - dónde está cada jugador de la sala que no eres tú. */
  private readonly otros = new Map<string, { x: number; y: number; z: number }>();
  /** Las paredes: el campus dice hasta dónde se puede pasar. */
  choca: ((x: number, z: number, y: number) => { x: number; z: number }) | null = null;
  /** `vuelve`: se queda donde está y, en cuanto te alejas un poco, se va a su sitio. */
  acompana(id: string, modo: "sigue" | "quieta" | "vuelve"): boolean { const q = this.vivos.find((v) => v.q.id === id); if (!q || q.q.fijo) return false; const ya = this.conmigo.get(id); if (ya?.modo !== modo || ya.dueno) this.conmigo.set(id, { modo, atasco: 0 }); q.sentado = false; return true; }
  viene(id: string) { const c = this.conmigo.get(id); return c && !c.dueno ? c.modo : null; }
  /** Los que vienen contigo de verdad; los de otro jugador no cuentan. */
  acompanantes(): { id: string; modo: "sigue" | "quieta" | "vuelve" }[] { return [...this.conmigo].filter(([, c]) => !c.dueno).map(([id, c]) => ({ id, modo: c.modo })); }
  /** Los acompañantes de otro jugador de la sala: siguen a ese jugador, no a ti. */
  acompanaDe(dueno: string, lista: readonly { id: string; modo: "sigue" | "quieta" | "vuelve" }[], x: number, y: number, z: number): void {
    if (!lista.length) { this.otros.delete(dueno); for (const [id, c] of [...this.conmigo]) if (c.dueno === dueno) this.conmigo.delete(id); return; }
    this.otros.set(dueno, { x, y, z });
    for (const [id, c] of [...this.conmigo]) if (c.dueno === dueno && !lista.some((a) => a.id === id)) this.conmigo.delete(id);
    for (const a of lista) {
      const q = this.vivos.find((v) => v.q.id === a.id); if (!q || q.q.fijo) continue;
      const ya = this.conmigo.get(a.id); if (ya && ya.dueno !== dueno) continue;
      if (!ya || ya.modo !== a.modo || ya.dueno !== dueno) {
        this.conmigo.set(a.id, { modo: a.modo, atasco: 0, dueno });
        // Si te unes a la sala con alguien esperando a su lado, aparece a su lado y no en su sitio de siempre.
        if (!ya && a.modo !== "sigue" && Math.hypot(q.x - x, q.z - z) > 45) { q.x = x + 1.9; q.z = z + 1.9; q.y = this.piso(q.x, q.z, y + 0.5); }
      }
      q.sentado = false;
    }
  }
  private contigo(q: Vivo, c: { modo: "sigue" | "quieta" | "vuelve"; atasco: number }, dt: number, x: number, y: number, z: number): number {
    let k = Math.hypot(x - q.x, z - q.z), anda = 0;
    // Has viajado de golpe, o hay algo en medio: aparece a tu espalda en vez de cruzar el mapa.
    if (c.modo === "sigue" && (k > 45 || c.atasco > 2.5)) { q.x = x + 1.9; q.z = z + 1.9; q.y = this.piso(q.x, q.z, y + 0.5); c.atasco = 0; k = Math.hypot(x - q.x, z - q.z); }
    if (c.modo === "sigue" && k > 2.7) {
      const v = Math.min(k - 2.4, (k > 9 ? 12.5 : k > 5 ? 6 : 3) * dt), nx = q.x + ((x - q.x) / k) * v, nz = q.z + ((z - q.z) / k) * v, p = this.choca?.(nx, nz, q.y) ?? { x: nx, z: nz }, ny = this.piso(p.x, p.z, q.y);
      if (ny < SECO || Math.abs(ny - q.y) > 1.3) c.atasco += dt; else { const hecho = Math.hypot(p.x - q.x, p.z - q.z); c.atasco = hecho < v * 0.3 ? c.atasco + dt : 0; q.x = p.x; q.z = p.z; q.y = ny; anda = k > 5 ? 1 : 0.62; }
    } else { c.atasco = 0; q.y = this.piso(q.x, q.z, q.y); }
    const a = (Math.atan2(x - q.x, z - q.z) * 180) / Math.PI, r = ((a - q.ry + 540) % 360) - 180; if (k < 60) q.ry += Math.max(-300 * dt, Math.min(300 * dt, r)); return anda;
  }
  gesto(id: string, g: string, s = 4, t = 0) { this.gestos.set(id, { g, hasta: t + s }); }
  donde() { return this.vivos.map((q) => ({ id: q.q.id, nombre: q.q.nombre, papel: q.q.papel, x: q.x, y: q.y, z: q.z, ry: q.ry, anda: q.anda ?? 0, visible: !!q.f, ropa: q.q.ropa })); }
  cerca(x: number, y: number, z: number, r = 2.6) { let m: Vivo | null = null, d = r; for (const q of this.vivos) { const k = Math.hypot(q.x - x, q.z - z); if (k < d && Math.abs(q.y - y) < 2) { d = k; m = q; } } return m ? { id: m.q.id, nombre: m.q.nombre } : null; }
  actualiza(dt: number, t: number, x: number, y: number, z: number) {
    const h = this.hora(), noche = h >= 22 || h < 7, R = this.alcance();
    if (this.agenda && (this.agendaAt < 0 || t - this.agendaAt > 2)) { this.agendaAt = t; this.vivos.forEach((q, i) => this.mueve(q, this.agenda!(q.q.id, i), x, z)); }
    for (const q of this.vivos) {
      const fijo = q.q.fijo; if (fijo && !this.puestos.has(q.q.id)) {
        [q.x, q.z] = q.q.ronda[0]! as [number, number]; q.y = nivel(q.x) + fijo.y; q.anda = 0; const d = Math.hypot(q.x - x, q.z - z); if (d > R + 12) { q.f?.destroy(); q.f = null; continue; } if (!q.f) { if (d > R) continue; q.f = haceFigura(this.app, this.pintor, q.q.traza); this.raiz.addChild(q.f.root); }
        const ge = this.gestos.get(q.q.id), habla = ge && ge.hasta > t; q.ry = fijo.ry; if (habla) q.ry = (Math.atan2(x - q.x, z - q.z) * 180) / Math.PI; q.f.root.setLocalPosition(q.x, q.y, q.z); q.f.root.setLocalEulerAngles(0, q.ry, 0); q.f.pose(habla ? t : this.golpe?.() ?? t * 1.1, 0, habla ? ge.g : fijo.gesto); continue;
      }
      const e = this.puestos.get(q.q.id); if (e) { if (!q.f) { q.f = haceFigura(this.app, this.pintor, q.q.traza); this.raiz.addChild(q.f.root); } q.f.root.setLocalPosition(e.x, e.y, e.z); q.f.root.setLocalEulerAngles(0, e.ry, 0); q.f.pose(t, e.anda, "Quieto"); continue; }
      const j = this.jinetes.get(q.q.id); if (j) { q.x = j.x; q.y = j.y; q.z = j.z; q.ry = j.ry; q.sentado = false; }
      const c = this.conmigo.get(q.q.id), ajeno = c?.dueno ? this.otros.get(c.dueno) : undefined;
      const tx = c?.dueno ? ajeno?.x : x, ty = c?.dueno ? ajeno?.y : y, tz = c?.dueno ? ajeno?.z : z;
      if (c && !j && tx !== undefined && ty !== undefined && tz !== undefined) {
        // La dejaste esperando y te has ido lejos: vuelve a su vida.
        if (c.modo !== "sigue" && Math.hypot(q.x - tx, q.z - tz) > (c.modo === "vuelve" ? 25 : 90)) { this.conmigo.delete(q.q.id); this.vuelve(q); }
        else { const anda = this.contigo(q, c, dt, tx, ty, tz), ge = this.gestos.get(q.q.id); if (!q.f) { q.f = haceFigura(this.app, this.pintor, q.q.traza); this.raiz.addChild(q.f.root); } q.f.root.setLocalPosition(q.x, q.y, q.z); q.f.root.setLocalEulerAngles(0, q.ry, 0); q.f.pose(t + q.q.alto0, anda, ge && ge.hasta > t && !anda ? ge.g : "Quieto"); q.anda = anda; continue; }
      }
      // De noche, cada cual en su despacho o en su casa; de día, en su sitio.
      const d = DESPACHOS.find((k) => k.id === q.q.id)!; const duerme = q.parada ? q.parada.dormir : noche, ronda = q.parada && !q.parada.dormir ? q.parada.ronda : q.ronda; if (!j && duerme !== q.sentado) { q.sentado = duerme; if (duerme && q.casa) Object.assign(q, q.casa.noche); else if (duerme) { const s = d.norte ? 1 : -1; q.x = d.x + s * 0.1; q.z = d.z - s * 3.1; q.y = nivel(0) + 7 + 0.52; q.ry = d.norte ? 0 : 180; } else this.vuelve(q); }
      const lejos = Math.hypot(q.x - x, q.z - z), alt = Math.abs(q.y - y); if (lejos > R + 12) { if (q.f) { q.f.destroy(); q.f = null; } } else if (lejos < R && !q.f) { q.f = haceFigura(this.app, this.pintor, q.q.traza); this.raiz.addChild(q.f.root); } if (!q.f && lejos > R * 1.5) continue;
      let anda = 0, g = q.sentado || j ? "Sentarse" : "Quieto"; const mira = lejos < 6.5 && alt < 2.5, ge = this.gestos.get(q.q.id);
      if (!q.sentado && !j) { if (mira) { const a = (Math.atan2(x - q.x, z - q.z) * 180) / Math.PI; let k = ((a - q.ry + 540) % 360) - 180; k = Math.max(-220 * dt, Math.min(220 * dt, k)); q.ry += k; q.para = Math.max(q.para, 1.2); g = lejos < 5.5 && (t + q.q.alto0) % 9 < 2.6 ? "Saludar" : "Quieto"; } else if (q.para > 0) { q.para -= dt; if (q.para > 1.5 && Math.sin(t * 0.31 + q.i * 2 + q.q.alto0) > 0.35) g = "Hablar"; } else { const n = ronda.length, [ox, oz] = ronda[q.i]!, k = Math.hypot(ox - q.x, oz - q.z); if (k < 0.15) { q.para = 3 + ((q.i * 37 + q.q.alto0 * 11) % 7); if (n > 2) q.i = (q.i + 1) % n; else q.i = 1 - q.i; } else { const v2 = Math.min(k, 1.25 * dt); q.x += ((ox - q.x) / k) * v2; q.z += ((oz - q.z) / k) * v2; const a = (Math.atan2(ox - q.x, oz - q.z) * 180) / Math.PI, r = ((a - q.ry + 540) % 360) - 180; q.ry += Math.max(-260 * dt, Math.min(260 * dt, r)); anda = 0.62; } } if (q.f) q.y = q.parada?.y ?? this.piso(q.x, q.z, q.y); }
      if (ge && ge.hasta > t) g = q.sentado || j ? "Hablar sentado" : ge.g; if (q.f) { q.f.root.setLocalPosition(q.x, q.y, q.z); q.f.root.setLocalEulerAngles(0, q.ry, 0); q.f.pose(t + q.q.alto0, anda, g); } q.anda = anda;
    }
  }
  destroy() { for (const q of this.vivos) q.f?.destroy(); }
}
