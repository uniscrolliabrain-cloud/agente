// CAMPUS_V1 - las criaturas: van a su aire, las montas tú o las lleva un agente. Un solo mando a la vez y siempre mandas tú.
import { txt } from "../../../../i18n";
import * as pc from "playcanvas";
import { CRIATURAS, PORTES, type Dato, type Porte } from "./criaturas-datos";
import { FORMAS } from "./criaturas-formas";
import { Rutas } from "./criaturas-rutas";
import type { Pintor } from "./pintor";
import { LIMITE, nivel, zona, ZONAS } from "./plano";
import { Obra, type V3 } from "./taller";

const rad = Math.PI / 180, lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), giro = (a: number, b: number) => ((a - b + 540) % 360 + 360) % 360 - 180, AGUA = 0;
/** Lo que la criatura necesita saber del mundo. Todo en coordenadas del campus. */
export interface Mundo { alto(x: number, z: number): number; piso(x: number, z: number, y: number): number; empuja(x: number, z: number, y: number, r: number): { x: number; z: number; tocado: boolean }; orilla: number }
export type Accion = "montar" | "ir" | "pasear" | "seguir" | "gesto" | "bajar";
export interface Orden { accion: Accion; criatura?: string; /** Una zona del campus, por su nombre fijo. */ sitio?: string; x?: number; z?: number }
export interface Respuesta { ok: boolean; texto: string }
interface Plan { ruta: [number, number][]; alto: number; posar: boolean; fin?: () => void }
interface Cria {
  d: Dato; p: Porte; k: number; casa: { x: number; z: number; w: number; d: number }; x: number; y: number; z: number; ry: number; v: number; vy: number; vuela: boolean; hondo: number; /** Sube sola a flote después de un salto. */ flote: boolean;
  /** Quién la lleva: tú («yo»), un agente por su nombre fijo, o nadie. */ jinete: string | null; modo: "suelta" | "vuelve" | "orden" | "sigue" | "acude"; plan: Plan | null; para: number; ordenAt: number; quieta: number; gesto: number; anda: number; ala: number; pasoT: number; inc: number; lado: number; f: number;
  fina: { e: pc.Entity; h: Map<string, pc.Entity>; fx: pc.Entity | null } | null; tosca: pc.Entity | null;
}
const FX: Partial<Record<string, "fuego" | "agua">> = { dragon: "fuego", elefante: "agua", ballena: "agua", koi: "agua", manta: "agua" };

export class Criaturas {
  readonly todas: Cria[]; private readonly mallas = new Map<string, { malla: pc.Mesh; m: "liso" | "luz" }[]>(); private rutas: Rutas | null = null; private mundo: Mundo | null = null; private t = 0; private yo = { x: 0, y: 0, z: 0 }; private sube = 0; private aterriza = false; private aviso = "";
  /** Altura de cada edificio: ni se entra volando ni se atraviesa. */
  private cajas: { x0: number; x1: number; z0: number; z1: number; y: number }[] = [];
  constructor(private readonly app: pc.AppBase, private readonly pintor: Pintor, private readonly raiz: pc.Entity, private readonly sienta: (quien: string, p: { x: number; y: number; z: number; ry: number } | null) => void) {
    this.todas = CRIATURAS.map((d, i) => { const [x, z, w, dd] = d.casa, k = d.talla ?? 1, u = ((i * 0.618) % 1) * 2 - 1, v = ((i * 0.382 + 0.2) % 1) * 2 - 1; return { d, p: PORTES[d.forma], k, casa: { x, z, w, d: dd }, x: x + u * w * 0.7, y: nivel(x), z: z + v * dd * 0.7, ry: i * 67, v: 0, vy: 0, vuela: false, hondo: 0, flote: false, jinete: null, modo: "suelta", plan: null, para: 1 + (i % 5) * 2, ordenAt: 0, quieta: 0, gesto: 0, anda: 0, ala: 0, pasoT: i, inc: 0, lado: 0, f: i * 1.7, fina: null, tosca: null }; });
  }
  /** Se llama una vez, cuando ya se sabe cómo es el terreno y dónde están los edificios y los árboles. */
  conecta(m: Mundo, techos: ReadonlyMap<string, number>, arboles: readonly (readonly [number, number])[]) {
    this.mundo = m; this.rutas = new Rutas(arboles); this.arboles = arboles;
    for (const q of ZONAS) if (q.tipo === "edificio") this.cajas.push({ x0: q.x - q.w / 2 - 1, x1: q.x + q.w / 2 + 1, z0: q.z - q.d / 2 - 1, z1: q.z + q.d / 2 + 1, y: (techos.get(q.id) ?? 30) + 0.5 });
    // El agua cambia con cada mundo: se busca el sitio hondo más cercano al mirador, con sitio para nadar alrededor.
    let mejor: [number, number] | null = null, d = 1e9; const hondo = (x: number, z: number) => m.alto(x, z) < -6; for (let x = 340; x < 700; x += 12) for (let z = -230; z < 260; z += 12) { const k = Math.hypot(x - 338, z); if (k < d && hondo(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].every((i) => hondo(x + Math.cos(i * 0.785) * 58, z + Math.sin(i * 0.785) * 58))) { d = k; mejor = [x, z]; } }
    for (const [i, c] of this.todas.filter((q) => q.p.medio === "agua").entries()) { const [x, z] = mejor ?? [480, -60]; c.casa = { x, z, w: 52, d: 52 }; const a = i * 1.26; c.x = x + Math.cos(a) * 30; c.z = z + Math.sin(a) * 30; c.y = this.flota(c); }
    for (const c of this.todas) if (c.p.medio !== "agua") { [c.x, c.z] = this.punto(c); c.y = m.piso(c.x, c.z, nivel(c.x)); if (c.d.ronda) this.ronda(c); }
  }
  private arboles: readonly (readonly [number, number])[] = [];
  private flota(c: Cria) { return AGUA - ({ ballena: 0.2, tiburon: 0.15, koi: 0.1, manta: -0.05 } as Record<string, number>)[c.d.forma]! * c.k; }

  // ───────── Quién la lleva ─────────
  get montada(): Cria | null { return this.todas.find((c) => c.jinete === "yo") ?? null; }
  get textoAviso() { return this.aviso; }
  /** La que tienes al lado, para el botón único. */
  cerca(x: number, y: number, z: number): Cria | null { let m: Cria | null = null, d = 1e9; for (const c of this.todas) { const k = Math.hypot(c.x - x, c.z - z) - c.p.radio * c.k; if (k < 4.6 && k < d && Math.abs(c.y - y) < 5 && c.jinete !== "yo") { d = k; m = c; } } return m; }
  montar(id: string): boolean { const c = this.una(id); if (!c || this.montada) return false; if (c.jinete) this.libera(c); c.jinete = "yo"; c.modo = "orden"; c.plan = null; c.v = 0; this.aterriza = false; this.aviso = ""; this.yo = { ...this.yo, x: c.x, z: c.z }; return true; }
  /** Bajarse. Si está en el aire, primero busca suelo; si no hay sitio, lo dice y sigue. */
  bajar(ya = false): { x: number; y: number; z: number; ry: number } | null {
    const c = this.montada; if (!c) return null; if (c.vuela && !ya) { this.aterriza = true; this.aviso = txt("Bajando a tierra…"); return null; }
    const r = c.p.radio * c.k + 1.1, m = this.mundo!; let s: [number, number] = [c.x, c.z]; for (const a of [90, -90, 180, 0]) { const x = c.x + Math.sin((c.ry + a) * rad) * r, z = c.z + Math.cos((c.ry + a) * rad) * r; if (!this.caja(x, z) && !m.empuja(x, z, c.y, 0.34).tocado) { s = [x, z]; break; } }
    c.jinete = null; c.modo = "suelta"; c.para = 25; c.plan = null; c.v = 0; this.sube = 0; this.aterriza = false; this.aviso = ""; return { x: s[0], y: c.p.medio === "agua" ? AGUA - 0.5 : m.piso(s[0], s[1], c.y + 0.5), z: s[1], ry: c.ry };
  }
  /** Soltarla de golpe: al irse a otro sitio con el mapa. */
  suelta() { const c = this.montada; if (!c) return; c.jinete = null; c.modo = "suelta"; c.para = 4; c.plan = null; if (c.vuela) this.aCasa(c); this.aterriza = false; this.aviso = ""; this.sube = 0; }
  /** Subir (1), bajar (−1) o nada (0), con los botones de al lado. En tierra, subir es saltar. */
  ponAltura(k: number) { this.sube = k; if (k > 0) { this.aterriza = false; this.aviso = ""; } }
  hazGesto(c: Cria | null = this.montada) { if (c && c.gesto <= 0) { c.gesto = 1.9; if (Math.hypot(c.x - this.yo.x, c.z - this.yo.z) < 40) this.alSonar?.(c.d.forma); } }
  /** Suena su voz cuando está cerca. Lo pone el motor. */
  alSonar: ((forma: string) => void) | null = null;
  /** Dónde va sentado quien la lleva. */
  silla(id: string) { const c = this.una(id); return c ? this.asiento(c) : null; }
  private una(id: string) { return this.todas.find((c) => c.d.id === id); }
  private libera(c: Cria) { if (c.jinete && c.jinete !== "yo") this.sienta(c.jinete, null); c.jinete = null; c.modo = "suelta"; c.plan = null; }

  // ───────── Órdenes: de un agente o de tu silbido ─────────
  /** Lo que un agente puede pedir. No llama a ninguna IA: el día que se conecten las mentes, esto es lo que usarán. */
  agente(quien: string, o: Orden): Respuesta {
    const no = (texto: string) => ({ ok: false, texto }), si = (texto: string) => ({ ok: true, texto }); let c = this.todas.find((q) => q.jinete === quien);
    if (o.accion === "montar") { const n = o.criatura ? this.una(o.criatura) : undefined; if (!n) return no(txt("Esa criatura no existe")); if (n.jinete === "yo") return no(txt("{nombre} la lleva una persona", { nombre: n.d.nombre })); if (n.jinete && n.jinete !== quien) return no(txt("{nombre} ya tiene jinete", { nombre: n.d.nombre })); if (c && c !== n) this.libera(c); n.jinete = quien; n.modo = "orden"; n.plan = null; n.ordenAt = this.t; return si(txt("Montado en {nombre}", { nombre: n.d.nombre })); }
    if (!c) return no(txt("Primero hay que montar una criatura")); c.ordenAt = this.t;
    if (o.accion === "bajar") { this.libera(c); this.aCasa(c); return si(txt("{nombre} vuelve a casa", { nombre: c.d.nombre })); }
    if (o.accion === "gesto") { this.hazGesto(c); return si(c.p.gesto); }
    if (o.accion === "seguir") { c.modo = "sigue"; c.plan = null; return si(txt("Siguiendo a la persona")); }
    if (o.accion === "pasear") { this.paseo(c); return c.plan ? si(txt("De paseo")) : no(txt("No hay camino")); }
    let x = o.x, z = o.z; if (o.sitio) { if (!ZONAS.some((q) => q.id === o.sitio)) return no(txt("Ese sitio no existe")); const l = zona(o.sitio).llegada; x = l.x; z = l.z; } if (x === undefined || z === undefined || !Number.isFinite(x) || !Number.isFinite(z)) return no(txt("Falta decir a dónde"));
    x = lim(x, LIMITE.x0 + 6, c.p.medio === "agua" ? 900 : LIMITE.x1 - 6); z = lim(z, LIMITE.z0 + 6, LIMITE.z1 - 6); return this.ve(c, x, z, "orden") ? si(txt("De camino con {nombre}", { nombre: c.d.nombre })) : no(c.p.medio === "agua" ? txt("Ahí no hay agua bastante") : txt("No hay camino hasta ahí"));
  }
  /** Silbarle: viene hasta ti por tierra o por aire. */
  llamar(id: string): Respuesta { const c = this.una(id); if (!c) return { ok: false, texto: txt("No existe") }; if (c.jinete === "yo") return { ok: false, texto: txt("Ya la llevas") }; if (c.p.medio === "agua") return { ok: false, texto: txt("{nombre} no sale del lago: ve tú con «Ir»", { nombre: c.d.nombre }) }; if (this.caja(this.yo.x, this.yo.z)) return { ok: false, texto: txt("Sal del edificio para llamarla") }; if (!this.enCampus(this.yo.x, this.yo.z) && c.p.medio === "tierra") return { ok: false, texto: txt("Estás demasiado lejos del campus") }; this.libera(c);
    if (c.p.medio === "tierra") { const r = this.rutas!.busca(c.x, c.z, this.yo.x, this.yo.z); if (!r.length) return { ok: false, texto: txt("No encuentra camino hasta ti") }; while (r.length > 2 && Math.hypot(r[1]![0] - this.yo.x, r[1]![1] - this.yo.z) > 70 && Math.hypot(r[0]![0] - this.yo.x, r[0]![1] - this.yo.z) > 70) r.shift(); if (Math.hypot(c.x - this.yo.x, c.z - this.yo.z) > 110) { [c.x, c.z] = r[0]!; c.y = this.mundo!.piso(c.x, c.z, nivel(c.x)); } c.plan = { ruta: r, alto: 0, posar: true }; } else {
      // Si está muy lejos, se acerca de golpe (nadie la ve) y el último tramo lo hace volando.
      const dx = c.x - this.yo.x, dz = c.z - this.yo.z, d = Math.hypot(dx, dz); if (d > 110) { c.x = this.yo.x + (dx / d) * 100; c.z = this.yo.z + (dz / d) * 100; c.y = Math.max(this.fondo(c), this.yo.y) + 30; c.vuela = true; }
      const s = c.p.radio * c.k + 1.6; this.ve(c, this.yo.x + s, this.yo.z, "acude");
    } c.modo = "acude"; return { ok: true, texto: `${c.d.nombre} viene hacia ti` }; }
  /** Vas tú a verla: te espera quieta. Si estaba volando, ya se ha posado en su terreno. */
  espera(id: string): { x: number; z: number; radio: number } | null {
    const c = this.una(id); if (!c) return null; const radio = c.p.radio * c.k; if (c.jinete) return { x: c.x, z: c.z, radio };
    if (c.vuela) { [c.x, c.z] = this.punto(c); c.y = this.mundo?.piso(c.x, c.z, nivel(c.x)) ?? c.y; c.vuela = false; c.vy = 0; }
    c.plan = null; c.modo = "suelta"; c.para = 40; c.v = 0; return { x: c.x, z: c.z, radio };
  }
  /** Un gesto suyo, o que se vuelva a su terreno. Dice si puede. */
  gestoDe(id: string) { const c = this.una(id); if (c) this.hazGesto(c); }
  aSuSitio(id: string): boolean { const c = this.una(id); if (!c || c.jinete) return false; this.aCasa(c); return true; }
  private enCampus(x: number, z: number) { return x > LIMITE.x0 && x < LIMITE.x1 && z > LIMITE.z0 && z < LIMITE.z1; }
  private ve(c: Cria, x: number, z: number, modo: Cria["modo"]): boolean {
    if (c.p.medio === "agua") { if (this.mundo!.alto(x, z) > -c.p.vado * c.k) { let ok = false; for (let r = 10; r < 260 && !ok; r += 10) for (let i = 0; i < 16; i++) { const px = x + Math.cos(i * 0.3927) * r, pz = z + Math.sin(i * 0.3927) * r; if (this.mundo!.alto(px, pz) < -c.p.vado * c.k - 1) { x = px; z = pz; ok = true; break; } } if (!ok) return false; } c.plan = { ruta: [[x, z]], alto: 0, posar: true }; }
    else if (c.p.medio === "aire") { if (this.caja(x, z)) { const q = this.cajas.find((k) => x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1)!; z = z > (q.z0 + q.z1) / 2 ? q.z1 + 7 : q.z0 - 7; } c.plan = { ruta: [[x, z]], alto: 34, posar: true }; }
    else { const r = this.rutas!.busca(c.x, c.z, x, z); if (!r.length) return false; c.plan = { ruta: r, alto: 0, posar: true }; }
    c.modo = modo; return true;
  }
  private aCasa(c: Cria) { const [x, z] = this.punto(c); if (this.ve(c, x, z, "vuelve")) return; [c.x, c.z] = [x, z]; c.modo = "suelta"; }
  private paseo(c: Cria) { c.modo = "orden"; if (c.p.medio === "aire") { c.plan = this.vueltas(c, 170, 44, -40, 0, 2); return; } if (c.p.medio === "agua") { const { x, z } = c.casa; c.plan = { ruta: Array.from({ length: 9 }, (_, i): [number, number] => [x + Math.cos(i * 0.8) * 44, z + Math.sin(i * 0.8) * 44]), alto: 0, posar: true }; return; } const l: [number, number][] = []; let a: [number, number] = [c.x, c.z]; for (const [x, z] of [[-206, -74], [-54, -74], [150, -74], [290, 0], [150, 74], [-54, 74], [-206, 74]] as const) { l.push(...this.rutas!.busca(a[0], a[1], x, z)); a = [x, z]; } c.plan = l.length ? { ruta: l, alto: 0, posar: true } : null; }
  private vueltas(c: Cria, r: number, alto: number, x: number, z: number, n: number): Plan { const a0 = Math.atan2(c.z - z, c.x - x); return { ruta: Array.from({ length: 12 * n }, (_, i): [number, number] => { const a = a0 + ((i + 1) * Math.PI) / 6; return [x + Math.cos(a) * r, z + Math.sin(a) * r * 0.85]; }), alto, posar: false }; }
  private ronda(c: Cria) { const r = c.d.ronda!; c.vuela = true; c.plan = this.vueltas(c, r.r, r.alto, r.x, r.z, 3); c.plan.fin = () => this.aCasa(c); c.modo = "suelta"; if (c.y < r.alto * 0.4 && Math.hypot(c.x - this.yo.x, c.z - this.yo.z) > 220) c.y = nivel(c.x) + r.alto; }
  /** Un punto de su terreno sin árboles en medio. */
  private punto(c: Cria): [number, number] { const q = c.casa; for (let i = 0; i < 24; i++) { const x = q.x + (Math.random() * 2 - 1) * q.w, z = q.z + (Math.random() * 2 - 1) * q.d; if (this.arboles.every(([a, b]) => Math.hypot(a - x, b - z) > c.p.radio * c.k + 1.6) && this.todas.every((o) => o === c || o.vuela || Math.hypot(o.x - x, o.z - z) > (o.p.radio + c.p.radio) * 1.5)) return [x, z]; } return [q.x, q.z]; }

  // ───────── Moverse ─────────
  private caja(x: number, z: number, y = -1e9) { let t = 0; for (const q of this.cajas) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && y < q.y) t = Math.max(t, q.y); return t; }
  /** Avanza lo que toca sin meterse en edificios, en tierra ni en agua que la cubra. Devuelve si ha podido. */
  private avanza(c: Cria, dt: number, choca: boolean): boolean {
    const m = this.mundo!, a = c.ry * rad, dx = Math.sin(a) * c.v * dt, dz = Math.cos(a) * c.v * dt, r = c.p.radio * c.k; let libre = true;
    const vale = (x: number, z: number) => { const h = m.alto(x, z), q = this.caja(x, z), dentro = this.caja(c.x, c.z); if (c.p.medio === "agua") return h < -c.p.vado * c.k || h < m.alto(c.x, c.z); if (q && !dentro && c.y < q - 0.2) return false; return c.vuela || h > -c.p.vado * c.k - 0.2 || h > m.alto(c.x, c.z); };
    if (vale(c.x + dx, c.z + dz)) { c.x += dx; c.z += dz; } else if (vale(c.x + dx, c.z)) { c.x += dx; libre = false; } else if (vale(c.x, c.z + dz)) { c.z += dz; libre = false; } else { c.v *= 0.4; libre = false; }
    if (choca) { const e = m.empuja(c.x, c.z, c.y, Math.min(r, 2.2)); if (e.tocado && vale(e.x, e.z)) { c.x = e.x; c.z = e.z; libre = false; } }
    c.x = lim(c.x, -1230, 2690); c.z = lim(c.z, -2330, 1590); return libre;
  }
  /** Suelo que tiene debajo: tierra, agua o tejado. */
  private fondo(c: Cria) { const m = this.mundo!; if (c.p.medio === "agua") return this.flota(c); const q = this.caja(c.x, c.z); return q ? Math.max(q, 0) : Math.max(m.piso(c.x, c.z, c.y), c.p.medio === "aire" ? AGUA - 0.4 : -99); }
  private vertical(c: Cria, dt: number, k: number) {
    const f = this.fondo(c); c.vy = c.vy ?? 0;
    if (c.p.medio === "aire") { if (k > 0) c.vuela = true; if (c.vuela) { c.vy += (k * (k > 0 ? 10 : 11) - c.vy) * Math.min(1, dt * 3); c.y = Math.min(150, c.y + c.vy * dt); if (c.y <= f) { c.y = f; c.vy = Math.max(0, c.vy); if (!this.caja(c.x, c.z) && this.mundo!.alto(c.x, c.z) > -0.3 && k <= 0) c.vuela = false; } } else c.y += (f - c.y) * Math.min(1, dt * 12); }
    else if (c.p.medio === "tierra") { if (k > 0 && c.y <= f + 0.05) c.vy = c.d.forma === "braquiosaurio" ? 5 : 9.5; c.vy -= 23 * dt; c.y += c.vy * dt; if (c.y <= f || (c.vy <= 0 && c.y < f + 0.5)) { c.y += (f - c.y) * Math.min(1, dt * 14); if (c.y < f) c.y = Math.max(c.y, f - 0.25); c.vy = 0; } }
    else { const max = Math.min(3.4, Math.max(0, -this.mundo!.alto(c.x, c.z) - 2 * c.k)); if (c.y > f + 0.05 || c.vy > 0.01) { c.vy -= 15 * dt; c.y += c.vy * dt; if (c.y <= f && c.vy < 0) { c.hondo = Math.min(max, 1.4); c.flote = true; c.vy = 0; } } else { if (k > 0 && c.hondo < 0.3) { c.vy = 10.5; c.y = f + 0.1; c.hondo = 0; } else { if (k || c.hondo <= 0) c.flote = false; c.hondo = lim(c.hondo - (c.flote ? 0.5 : k) * 3.2 * dt, 0, max); } c.y = f - c.hondo + Math.sin(this.t * 1.1 + c.f) * 0.09; } }
  }
  /** Tú al mando: palanca hacia donde quieres ir, según la cámara. Devuelve dónde vas sentado. */
  lleva(dt: number, jx: number, jy: number, prisa: boolean, camYaw: number) {
    const c = this.montada!, n = Math.min(1, Math.hypot(jx, jy)); let k = this.sube, quiere = 0;
    if (n > 0.08) { const y = camYaw * rad, ux = jx / Math.hypot(jx, jy), uy = jy / Math.hypot(jx, jy), a = Math.atan2(ux * Math.cos(y) + uy * Math.sin(y), -ux * Math.sin(y) + uy * Math.cos(y)) / rad, g = giro(a, c.ry), v = lim(g, -c.p.giro * dt, c.p.giro * dt); c.ry += v; c.lado += (lim(g, -40, 40) - c.lado) * Math.min(1, dt * 3); quiere = n * Math.max(0.3, Math.cos(g * rad)) * (c.p.medio === "aire" && !c.vuela ? 4.2 : c.p.vel) * (prisa ? 1.35 : 1); } else c.lado *= 1 - Math.min(1, dt * 3);
    if (this.aterriza) { k = -1; if (this.caja(c.x, c.z) || this.mundo!.alto(c.x, c.z) < -0.3) { quiere = Math.max(quiere, 10); k = c.y > this.fondo(c) + 4 ? -1 : 0; this.aviso = this.caja(c.x, c.z) ? txt("Aquí no: busco un sitio fuera del tejado") : txt("Aquí no: vuela hacia tierra"); } else if (!c.vuela) this.aviso = ""; }
    c.v += (quiere - c.v) * Math.min(1, dt * (quiere > c.v ? 1.6 : 2.6)); this.avanza(c, dt, true); this.vertical(c, dt, k); return this.asiento(c);
  }
  /** Ya se puede bajar: ha tocado suelo después de pedirlo. */
  get tocoSuelo() { const c = this.montada; return !!c && this.aterriza && !c.vuela; }
  asiento(c: Cria) { const [ax, ay, az] = c.p.asiento, a = c.ry * rad, i = c.inc * rad, y = ay * Math.cos(i) - az * Math.sin(i), z = az * Math.cos(i) + ay * Math.sin(i); return { x: c.x + (ax * Math.cos(a) + z * Math.sin(a)) * c.k, y: c.y + y * c.k + this.bote(c), z: c.z + (z * Math.cos(a) - ax * Math.sin(a)) * c.k, ry: c.ry }; }
  private bote(c: Cria) { return c.p.medio === "tierra" ? Math.abs(Math.sin(c.pasoT)) * 0.09 * c.k * Math.min(1, c.anda) * (c.v > c.p.vel * 0.5 ? 1.6 : 1) : c.vuela ? Math.sin(c.pasoT - 0.6) * 0.16 * c.ala : 0; }
  private sola(c: Cria, dt: number) {
    const pl = c.plan, yo = Math.hypot(c.x - this.yo.x, c.z - this.yo.z); let k = 0, quiere = 0, meta: [number, number] | null = null; const casa = c.modo === "suelta";
    if (c.jinete && this.t - c.ordenAt > 240) { this.libera(c); this.aCasa(c); return; }
    if (c.modo === "sigue") { if (yo > 9 + c.p.radio) { if (c.p.medio === "tierra") { if (c.plan === null || this.t - c.quieta > 1.5) { c.quieta = this.t; const r = this.rutas!.busca(c.x, c.z, this.yo.x, this.yo.z); c.plan = r.length > 1 ? { ruta: r.slice(1), alto: 0, posar: false } : null; } meta = c.plan?.ruta[0] ?? null; } else meta = [this.yo.x, this.yo.z]; } }
    else if (pl) meta = pl.ruta[0] ?? null;
    if (meta) {
      const dx = meta[0] - c.x, dz = meta[1] - c.z, d = Math.hypot(dx, dz), g = giro(Math.atan2(dx, dz) / rad, c.ry), ultimo = !pl || pl.ruta.length === 1; c.ry += lim(g, -c.p.giro * dt, c.p.giro * dt); c.lado += (lim(g, -35, 35) - c.lado) * Math.min(1, dt * 2);
      const ritmo = casa && c.p.medio === "tierra" ? 0.17 : casa && c.p.medio === "agua" ? 0.3 : c.p.medio === "aire" ? 0.62 : 0.72; quiere = c.p.vel * ritmo * Math.max(c.p.medio === "tierra" ? 0.05 : 0.45, Math.cos(g * rad)); if (ultimo && pl?.posar) quiere = Math.min(quiere, Math.max(1.2, d * 0.75)); if (c.modo === "sigue") quiere = Math.min(quiere * 1.3, Math.max(0, (yo - 7) * 1.2));
      if (c.p.medio === "aire") { const h = Math.max(pl ? pl.alto + nivel(c.x) : this.yo.y + 5, this.caja(c.x + Math.sin(c.ry * rad) * 24, c.z + Math.cos(c.ry * rad) * 24) + 5), abajo = ultimo && pl?.posar && d < 60; if (!c.vuela && (d > 8 || !abajo)) k = 1; else if (abajo) k = d < 3 ? -0.5 : lim((this.fondo(c) + d * 0.55 - c.y) * 0.35, -1, 1); else k = lim((h - c.y) * 0.25, -1, 1); }
      if (d < (pl && !ultimo ? (c.p.medio === "aire" ? 26 : 3.6) : c.p.medio === "aire" ? 2.4 : 1.6)) { if (c.p.medio === "aire" && ultimo && pl?.posar && c.vuela) { quiere = 0; k = -0.5; } else if (pl) { pl.ruta.shift(); if (!pl.ruta.length) { c.plan = null; if (pl.fin) pl.fin(); else if (c.modo === "vuelve") { c.modo = "suelta"; c.para = 6; } else if (c.modo === "acude") { c.modo = "suelta"; c.para = 45; } } } }
      if (c.modo === "acude" && yo < c.p.radio + 4.5 && !c.vuela) { c.plan = null; c.modo = "suelta"; c.para = 45; }
    } else if (c.vuela) k = -0.5;
    else if (casa && !c.jinete) { // A su aire: descansa, pasea por su terreno y, si no hay nadie cerca, echa a volar.
      c.para -= dt; if (c.para <= 0) { c.para = 4 + Math.random() * 9; const q = c.casa, lejosDeCasa = Math.abs(c.x - q.x) > q.w + 12 || Math.abs(c.z - q.z) > q.d + 12; if (lejosDeCasa && yo > 14) this.aCasa(c); else if (yo < c.p.radio + 7) { if (Math.random() < 0.4) this.hazGesto(c); } else if (c.p.medio === "aire" && yo > 45 && Math.random() < 0.3) { if (c.d.ronda) this.ronda(c); else { c.plan = this.vueltas(c, 90, 30, q.x * 0.6, q.z * 0.6, 1); c.plan.fin = () => this.aCasa(c); } } else { const p = this.punto(c); if (c.p.medio === "agua") { p[0] = lim(p[0], q.x - q.w, q.x + q.w); if (Math.random() < 0.35) { c.vy = c.d.forma === "ballena" ? 8 : 9.5; c.y = this.flota(c) + 0.1; } } if (Math.random() < 0.18) this.hazGesto(c); if (c.p.medio !== "aire" || Math.hypot(p[0] - c.x, p[1] - c.z) < 30) c.plan = { ruta: [p], alto: 0, posar: true }; if (c.p.medio === "aire" && c.plan) { c.para = 6; c.plan = null; } } }
    }
    if (!meta) c.lado *= 1 - Math.min(1, dt * 2); c.v += (quiere - c.v) * Math.min(1, dt * 1.8); if (c.v > 0.02 || c.vuela) { const l = this.avanza(c, dt, false); if (!l && casa) { c.plan = null; c.para = 1; } } this.vertical(c, dt, k);
  }

  // ───────── Dibujo ─────────
  private mallasDe(k: string, haz: (o: Obra) => void, lejos: boolean) { let r = this.mallas.get(k); if (!r) { const o = new Obra(lejos ? "lejos" : "cerca", "criatura", true); haz(o); r = (["liso", "luz"] as const).flatMap((m) => (o.mallas.get(m)?.idx.length ? [{ malla: this.pintor.malla(o.malla(m)), m }] : [])); for (const f of r) f.malla.incRefCount(); this.mallas.set(k, r); } return r; }
  private pieza(k: string, haz: (o: Obra) => void, lejos: boolean, p: V3, padre: pc.Entity, sombra: boolean) { const e = new pc.Entity(k, this.app as pc.Application), l = this.mallasDe(k, haz, lejos); if (l.length) e.addComponent("render", { castShadows: sombra, meshInstances: l.map((f) => new pc.MeshInstance(f.malla, this.pintor.material(f.m))) }); e.setLocalPosition(...p); padre.addChild(e); return e; }
  private huesos(c: Cria) { return FORMAS[c.d.forma](c.d.color, c.d.color2); }
  private haceFina(c: Cria) {
    const e = new pc.Entity(c.d.nombre, this.app as pc.Application), h = new Map<string, pc.Entity>(); for (const b of this.huesos(c)) h.set(b.n, this.pieza(`${c.d.id}|${b.n}`, b.f, false, b.p, b.de ? h.get(b.de)! : e, !/^(boca|aleta|trompa1|cola2)/.test(b.n)));
    const fx = FX[c.d.forma]; let f: pc.Entity | null = null; if (fx) { const padre = fx === "fuego" ? h.get("cabeza")! : h.get(c.d.forma === "elefante" ? "trompa1" : "cuerpo")!; f = this.pieza(`fx|${fx}`, (o) => { if (fx === "fuego") for (let i = 0; i < 54; i++) { const t = i / 54, a = i * 2.4, r = t * 1.5 * (0.5 + (i % 3) * 0.25); o.bola("luz", ["#fff1a8", "#ffc04a", "#ff8a2a", "#ff5a1f"][Math.min(3, Math.floor(t * 4))]!, Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, 0.4 + t * 6, 0.14 + t * 0.34, 0.14 + t * 0.34, 0.3 + t * 0.5, { lados: 8, pisos: 5 }); } else for (let i = 0; i < 34; i++) { const t = (i % 17) / 17, a = i * 2.4, r = 0.12 + t * t * 1.5; o.bola("liso", i % 3 ? "#d8f1fb" : "#9fd8ee", Math.cos(a) * r, Math.sin(t * Math.PI * 0.62) * 4.2, Math.sin(a) * r, 0.13 + t * 0.12, 0.2 + t * 0.12, 0.13 + t * 0.12, { lados: 6, pisos: 4 }); } }, false, fx === "fuego" ? [0, 0, 1.6] : c.d.forma === "elefante" ? [0, -1.1, 0.35] : c.d.forma === "ballena" ? [0, 1.45, 3.1] : [0, 0.8, 1.6], padre, false); f.enabled = false; }
    e.setLocalScale(c.k, c.k, c.k); this.raiz.addChild(e); c.fina = { e, h, fx: f };
  }
  /** De lejos, la criatura entera en una sola pieza ligera. */
  private haceTosca(c: Cria) { const e = this.pieza(`${c.d.id}|lejos`, (o) => { const l = this.huesos(c), en = new Map<string, V3>(); for (const b of l) { const q = b.de ? en.get(b.de)! : ([0, 0, 0] as V3), p: V3 = [q[0] + b.p[0], q[1] + b.p[1], q[2] + b.p[2]]; en.set(b.n, p); o.en(p[0], p[1], p[2], 0, () => b.f(o)); } }, true, [0, 0, 0], this.raiz, false); e.setLocalScale(c.k, c.k, c.k); c.tosca = e; }
  private anima(c: Cria, dt: number) {
    const v = c.v, p = c.p, aire = p.medio === "aire", agua = p.medio === "agua", galope = !aire && !agua && v > p.vel * 0.5; c.anda += (Math.min(1, v / (p.vel * (aire ? 0.14 : 0.3))) - c.anda) * Math.min(1, dt * 6); c.ala += ((c.vuela ? 1 : 0) - c.ala) * Math.min(1, dt * 3.2); c.gesto = Math.max(0, c.gesto - dt);
    const planea = c.vuela && c.vy < -1.5 && c.v > 6 ? 0.25 : c.vuela && c.v > 12 && Math.sin(this.t * 0.45 + c.f) > 0.35 && c.vy < 1 ? 0.22 : 1; c.pasoT += dt * (c.vuela ? 5.4 * (c.d.forma === "dragon" ? 0.82 : 1) * (0.6 + 0.4 * planea) + Math.max(0, c.vy) * 0.25 : agua ? 1.6 + v * 0.42 : (v * Math.PI) / (p.paso * c.k * (galope ? 1.5 : 0.85)) * 1.1);
    const e = c.fina?.e ?? c.tosca; if (!e) return; const cab = agua ? (c.y > this.flota(c) + 0.15 ? lim(-c.vy * 5, -48, 48) : c.v > 1 && this.sube < 0 && c.jinete === "yo" && c.hondo < 3 ? 12 : 0) : c.vuela ? lim(-c.vy * 2.4 + (v < 5 ? -14 : 0), -26, 24) : galope ? Math.sin(c.pasoT) * 2.4 : 0; c.inc += (cab - c.inc) * Math.min(1, dt * 4);
    e.setLocalPosition(c.x, c.y + this.bote(c), c.z); e.setLocalEulerAngles(c.inc, c.ry, aire && c.vuela ? -c.lado * 0.75 : agua ? -c.lado * 0.4 : 0); if (!c.fina) return;
    const { h, fx } = c.fina, G = (n: string, x: number, y = 0, z = 0) => h.get(n)?.setLocalEulerAngles(x, y, z), t = this.t + c.f, s = c.pasoT, g = c.gesto > 0 ? Math.min(1, c.gesto * 3, (1.9 - c.gesto) * 4) : 0, cuad = h.has("pata2");
    for (const l of [1, -1]) if (h.has(`ala${l}`)) { if (agua) { G(`ala${l}`, 0, 0, l * Math.sin(s * 0.8) * 20); G(`punta${l}`, 0, 0, l * Math.sin(s * 0.8 - 0.9) * 26); } else { const A = Math.sin(s) * 34 * planea + 8, B = Math.sin(s - 1) * 28 * planea - 4, d = c.d.forma === "dragon" || c.d.forma === "pteranodon", a0 = d ? 58 : -58, b0 = d ? -128 : 0, w = c.ala; G(`ala${l}`, d ? 0 : (1 - w) * 6, (1 - w) * l * (d ? 24 : 56), l * (A * w + a0 * (1 - w) * (d ? 1 : 0.62))); G(`punta${l}`, 0, (1 - w) * l * (d ? 0 : 34), l * (B * w + b0 * (1 - w))); } }
    const amp = (galope ? 40 : 26) * Math.min(1, c.anda) * (c.d.forma === "braquiosaurio" || c.d.forma === "elefante" ? 0.72 : 1); for (let i = 0; i < 4; i++) { const f = cuad ? (galope ? [0, 0.7, Math.PI, Math.PI + 0.7][i]! : [0, Math.PI, Math.PI * 1.5, Math.PI / 2][i]!) : i * Math.PI; G(`pata${i}`, c.vuela ? (cuad && i < 2 ? 48 : 62) * c.ala : Math.sin(s + f) * amp, 0, 0); }
    const mece = agua ? 24 : 7 + 5 * c.anda; for (let i = 0; i < 3; i++) { const o = Math.sin((agua ? s * 1.2 : t * 1.3 + s * 0.4) - i * 0.8) * mece * (0.7 + i * 0.3); if (c.d.forma === "ballena") G(`cola${i}`, o * 0.8, 0, 0); else G(`cola${i}`, c.vuela ? 6 : 0, o, 0); }
    const mira = Math.sin(t * 0.55) * (agua ? 0 : 14) * (1 - c.anda * 0.7), saluda = c.d.forma === "braquiosaurio" ? Math.sin(g * Math.PI * 2) * 16 : 0; G("cuello", (c.vuela ? 34 : Math.sin(t * 0.8) * 3) - g * 8, mira * 0.6, saluda); G("cuello2", Math.sin(t * 0.7) * 5, mira * 0.5, saluda); G("cabeza", (c.vuela && h.has("cuello") ? -26 : Math.sin(t * 0.9) * 3) - g * (c.d.forma === "dragon" ? 4 : 14), mira, 0); G("boca", g * (c.d.forma === "ballena" ? 0 : 27) + (c.d.forma === "tiburon" ? 4 : 0), 0, 0);
    for (const l of [1, -1]) { G(`aleta${l}`, 0, Math.sin(s * 0.7) * 10, l * (Math.sin(s * 0.7 + 1) * 14 - 6)); G(`oreja${l}`, 0, l * (Math.sin(t * 1.6) * 12 - 8 - g * 26), 0); } G("trompa0", -g * 95 + Math.sin(t * 0.9) * 7, Math.sin(t * 0.6) * 8, 0); G("trompa1", -g * 60 + Math.sin(t * 1.1 + 1) * 10, 0, 0);
    if (fx) { const on = g > 0.35; if (fx.enabled !== on) fx.enabled = on; if (on) { const q = 0.75 + Math.sin(this.t * 31) * 0.08 + g * 0.25, m = FX[c.d.forma] === "fuego"; fx.setLocalScale(q, m ? q : q * (0.85 + Math.sin(this.t * 23) * 0.1), q); fx.setLocalEulerAngles(0, 0, this.t * 260 * (m ? 1 : 0)); if (!m && c.d.forma === "elefante") fx.setLocalEulerAngles(150, 0, 0); } }
  }
  /** Para el Rodaje: dónde está cada una y cómo es, dicho para un generador. */
  escena() { return this.todas.map((c) => ({ id: c.d.id, nombre: c.d.nombre, aspecto: txt("{tolowercase} de fantasía, {pie}", { tolowercase: c.d.clase.toLowerCase(), pie: c.p.medio === "aire" ? "con alas" : c.p.medio === "agua" ? "en el agua" : "a cuatro patas o en pie" }), x: c.x, y: c.y, z: c.z, ry: c.ry, anda: Math.min(1, c.v / c.p.vel), vuela: c.vuela, mia: c.jinete === "yo" })); }
  private readonly tomas = new Map<string, { antes: Pick<Cria, "x" | "y" | "z" | "ry" | "v" | "vuela">; p: { x: number; y: number; z: number; ry: number; anda: number; vuela: boolean } }>();
  /** Repetir una toma: la criatura va donde la toma dice y luego vuelve a donde estaba. Dice si `yo` va encima. */
  pon(id: string, p: { x: number; y: number; z: number; ry: number; anda: number; vuela: boolean } | null, yo?: { x: number; y: number; z: number }): boolean {
    if (!p) { for (const [k, q] of this.tomas) if (!id || id === k) { const c = this.una(k); if (c) Object.assign(c, q.antes); this.tomas.delete(k); } return false; }
    const c = this.una(id); if (!c) return false; const q = this.tomas.get(id); this.tomas.set(id, { antes: q?.antes ?? { x: c.x, y: c.y, z: c.z, ry: c.ry, v: c.v, vuela: c.vuela }, p });
    Object.assign(c, { x: p.x, y: p.y, z: p.z, ry: p.ry, v: p.anda * c.p.vel, vuela: p.vuela }); const s = this.asiento(c); return !!yo && Math.hypot(s.x - yo.x, s.y - yo.y, s.z - yo.z) < 1.2 * c.k;
  }
  actualiza(dt: number, t: number, x: number, y: number, z: number, cerca: number, lejos: number) {
    this.t = t; this.yo = { x, y, z }; if (!this.mundo) return; let hecha = false;
    for (const c of this.todas) {
      if (c.jinete !== "yo" && !this.tomas.has(c.d.id)) this.sola(c, dt); const d = Math.hypot(c.x - x, c.z - z), fina = c.fina ? d < cerca * 1.12 : d < cerca, ve = d < lejos;
      if (fina && !c.fina && (!hecha || c.jinete === "yo")) { hecha = true; this.haceFina(c); } if (!fina && c.fina) { c.fina.e.destroy(); c.fina = null; } if (!c.fina && ve && !c.tosca && !hecha) { hecha = true; this.haceTosca(c); } if (c.tosca) c.tosca.enabled = ve && !c.fina;
      if (c.fina || (c.tosca && ve)) this.anima(c, dt); if (c.jinete && c.jinete !== "yo") this.sienta(c.jinete, this.asiento(c));
    }
  }
  /** Para el panel y para los agentes: qué criaturas hay, dónde están y quién las lleva. */
  lista() { return this.todas.map((c) => ({ id: c.d.id, nombre: c.d.nombre, clase: c.d.clase, medio: c.p.medio, x: c.x, y: c.y, z: c.z, jinete: c.jinete, vuela: c.vuela, modo: c.modo, gesto: c.p.gesto, alto: c.p.asiento[1] * c.k + 1.4 })); }
  get cuentas() { let d = 0, t = 0; for (const c of this.todas) for (const e of c.fina ? c.fina.h.keys() : c.tosca?.enabled ? ["lejos"] : []) for (const f of this.mallas.get(`${c.d.id}|${e}`) ?? []) { d++; t += f.malla.primitive[0]!.count / 3; } return { dibujos: d, triangulos: t }; }
  destroy() { for (const c of this.todas) { c.fina?.e.destroy(); c.tosca?.destroy(); } for (const l of this.mallas.values()) for (const f of l) { f.malla.decRefCount(); f.malla.destroy(); } }
}
/** Las herramientas con las que un agente llevará criaturas, en el formato de siempre (nombre, descripción y esquema). Apagadas hasta que se conecten. */
export const HERRAMIENTAS_CRIATURAS = [{ name: "campus_criatura", description: "Montar y llevar una criatura del campus. La persona siempre tiene preferencia.", inputSchema: { type: "object", additionalProperties: false, required: ["accion"], properties: { accion: { type: "string", enum: ["montar", "ir", "pasear", "seguir", "gesto", "bajar"] }, criatura: { type: "string", enum: CRIATURAS.map((c) => c.id) }, sitio: { type: "string", enum: ZONAS.map((q) => q.id) }, x: { type: "number" }, z: { type: "number" } } } }] as const;
/** Las criaturas con el mismo hueco de mente que personas y animales: vacío y apagado. */
export const mentesCriaturas = () => CRIATURAS.map((c) => ({ id: `campus-${c.id}`, name: c.nombre, role: c.clase, brain: { kind: "script" as const, routine: "", personality: "", story: "", goals: "", prompt: "", knowledge: "", memory: false, model: "" }, mcp: { server: "campus-agntiapro", capabilities: [] as string[] } }));
