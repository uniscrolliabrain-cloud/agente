// CAMPUS_V1 - el taller: con esto se levantan todas las zonas. Muros con arcos, suelos, escaleras, puertas,
// rótulos y copias de piezas. Junta la geometría por material: una zona entera son unas pocas llamadas de dibujo.
import type { Solido, Suelo } from "./solidos";

export type Material = "liso" | "piedra" | "madera" | "hierba" | "hoja" | "teja" | "tierra" | "cristal" | "luz" | "agua" | "letra";
/** "lejos" siempre está; "cerca" al acercarse; "dentro" son los muebles, al llegar al edificio. */
export type Capa = "lejos" | "cerca" | "dentro";
export type V3 = readonly [number, number, number];

const tonos = new Map<string, readonly [number, number, number]>();
export function rgb(hex: string): readonly [number, number, number] {
  let c = tonos.get(hex);
  if (!c) { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.pow(v / 255, 2.2); c = [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)]; tonos.set(hex, c); }
  return c;
}
export function mezcla(a: string, b: string, t: number): string {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = (s: number) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * t).toString(16).padStart(2, "0");
  return `#${f(16)}${f(8)}${f(0)}`;
}
/** Azar con semilla: el campus sale siempre igual. */
export function azar(semilla: number): () => number { let s = (semilla * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/** Los colores del campus: piedra clara, ciruela, morado y oro de la marca AgntiaPro. */
export const C = {
  blanco: "#f7f2ea", piedra: "#eadfce", arena: "#dcc9ab", losa: "#e6dccb", losa2: "#d3c4ae", oscuro: "#3a2b4a", ciruela: "#2a1638",
  violeta: "#7a3fd0", lila: "#b79be6", lavanda: "#e4d8f6", oro: "#d0a138", oroClaro: "#f0cf78", madera: "#b07d4f", roble: "#c99a68", nogal: "#7a5236",
  teja: "#6a5590", hierba: "#84b54d", hierba2: "#7caf49", seto: "#4f8a3c", agua: "#5fb3cc", cristal: "#bfe0ea", luz: "#ffe2a0", metal: "#6d6a78", tierra: "#b98f62", grafito: "#35313d",
} as const;

/** Cuántos metros cubre una repetición de cada textura. */
const TESELA: Record<Material, number> = { liso: 4, piedra: 3.4, madera: 3, hierba: 6, hoja: 2.6, teja: 3, tierra: 5, cristal: 4, luz: 4, agua: 9, letra: 1 };

export class Malla {
  pos: number[] = []; nor: number[] = []; col: number[] = []; uv: number[] = []; idx: number[] = [];
  vacia() { for (const l of [this.pos, this.nor, this.col, this.uv, this.idx]) l.length = 0; }
  constructor(readonly escala: number) {}
  get tris() { return this.idx.length / 3; }
  tri(a: V3, b: V3, c: V3, hex: string, k0 = 1, k1 = k0, k2 = k0, normales?: readonly [V3, V3, V3], uvs?: readonly (readonly [number, number])[], tonos3?: readonly [string, string, string]) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return; nx /= l; ny /= l; nz /= l;
    const liso = rgb(hex), base = this.pos.length / 3, e = 1 / this.escala, ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), ks = [k0, k1, k2]; let i = 0;
    for (const p of [a, b, c]) {
      const n = normales?.[i], k = ks[i]!, [r, g, bl] = tonos3 ? rgb(tonos3[i]!) : liso; this.pos.push(p[0], p[1], p[2]); if (n) this.nor.push(n[0], n[1], n[2]); else this.nor.push(nx, ny, nz); this.col.push(r * k, g * k, bl * k, 1);
      if (uvs) this.uv.push(uvs[i]![0], uvs[i]![1]); else if (ay >= ax && ay >= az) this.uv.push(p[0] * e, p[2] * e); else if (ax >= az) this.uv.push(p[2] * e, p[1] * e); else this.uv.push(p[0] * e, p[1] * e);
      i++;
    }
    this.idx.push(base, base + 1, base + 2);
  }
  /** Cuatro esquinas en orden antihorario vistas desde fuera. */
  cara(a: V3, b: V3, c: V3, d: V3, hex: string, k = 1, kArriba = k) { this.tri(a, b, c, hex, k, k, kArriba); this.tri(a, c, d, hex, k, kArriba, kArriba); }
}

export interface Puerta { x: number; y: number; z: number; ry: number; ancho: number; alto: number; color: string; abierta: number; solido: Solido }
export type TipoHueco = "pantalla" | "pizarra" | "puesto" | "sala" | "cartel" | "escenario" | "despacho" | "aula";
/** Un sitio con nombre fijo donde más adelante se pondrá contenido. */
export interface Hueco { id: string; nombre: string; tipo: TipoHueco; zona: string; x: number; y: number; z: number; ry: number; w: number; h: number }
export interface Asiento { x: number; y: number; z: number; ry: number }
export interface Letrero { texto: string; x: number; y: number; z: number; ry: number; alto: number; color: string; fondo?: string; ancho?: number }
export interface Farol { x: number; y: number; z: number; r: number }
export interface Vano { /** Centro, en metros desde el principio del muro. */ en: number; ancho: number; alto: number; base?: number; arco?: number; cristal?: boolean; puerta?: string; celosia?: string; marco?: string }
export interface Caja { ry?: number; solido?: boolean; k?: number; sinTapa?: boolean; sinFondo?: boolean; claro?: boolean }

export class Obra {
  readonly mallas = new Map<string, Malla>();
  readonly copias = new Map<string, number[]>();
  readonly solidos: Solido[] = []; readonly suelos: Suelo[] = []; readonly puertas: Puerta[] = []; readonly huecos: Hueco[] = [];
  readonly asientos: Asiento[] = []; readonly letreros: Letrero[] = []; readonly faroles: Farol[] = [];
  /** Con esto puesto, lo que se dibuja se enciende por la noche como un interior. */
  get interior() { return this._interior; }
  set interior(v: boolean) { this._interior = v; if (!v && this.capa === "dentro") this.mudo = true; }
  private ox = 0; private oy = 0; private oz = 0; private a = 0; private cs = 1; private sn = 0;
  constructor(readonly capa: Capa, readonly zona: string, readonly fino: boolean) { this.mudo = capa === "dentro"; }
  get lejos() { return this.capa === "lejos"; }
  get cerca() { this.mudo = this.capa === "dentro"; return this.capa === "cerca"; }
  /** La capa de muebles solo guarda lo que se dibuja después de preguntar `if (o.dentro)`; así no repite los muros de la capa «cerca». */
  get dentro() { if (this.capa !== "dentro") return false; this.mudo = false; return true; }
  private mudo: boolean; private readonly nada = new Malla(1); private _interior = false;
  get tris() { let n = 0; for (const m of this.mallas.values()) n += m.tris; return n; }

  // ───────── Colocar ─────────
  /** Hace algo con otro origen y giro (grados), encima de los que ya hubiera. */
  en(x: number, y: number, z: number, grados: number, f: () => void) {
    const s = [this.ox, this.oy, this.oz, this.a, this.cs, this.sn] as const, p = this.P(x, y, z);
    this.ox = p[0]; this.oy = p[1]; this.oz = p[2]; this.a += (grados * Math.PI) / 180; this.cs = Math.cos(this.a); this.sn = Math.sin(this.a);
    f(); [this.ox, this.oy, this.oz, this.a, this.cs, this.sn] = s;
  }
  P(x: number, y: number, z: number): V3 { return [this.ox + x * this.cs + z * this.sn, this.oy + y, this.oz - x * this.sn + z * this.cs]; }
  private D(v: V3): V3 { return [v[0] * this.cs + v[2] * this.sn, v[1], -v[0] * this.sn + v[2] * this.cs]; }
  malla(m: Material): Malla { if (this.mudo) { if (this.nada.idx.length > 9000) this.nada.vacia(); return this.nada; } const k = this.interior && m !== "luz" && m !== "cristal" && m !== "agua" ? `${m}:i` : m; let g = this.mallas.get(k); if (!g) { g = new Malla(TESELA[m]); this.mallas.set(k, g); } return g; }
  solido(x: number, y0: number, z: number, w: number, alto: number, d: number, ry = 0, claro = false): Solido {
    const p = this.P(x, y0, z), a = this.a + ry, s: Solido = { x: p[0], z: p[2], hw: w / 2, hd: d / 2, cos: Math.cos(a), sin: Math.sin(a), y0: p[1], y1: p[1] + alto, ...(claro ? { claro } : {}) };
    if (!this.lejos && !this.mudo) this.solidos.push(s); return s;
  }
  cilindro(x: number, y0: number, z: number, r: number, alto: number) { if (this.lejos) return; const p = this.P(x, y0, z); if (!this.mudo) this.solidos.push({ x: p[0], z: p[2], hw: r, hd: r, cos: 1, sin: 0, y0: p[1], y1: p[1] + alto, r, claro: true }); }
  /** Suelo que se pisa. Con `y1` distinto sube hacia +z. */
  suelo(x: number, z: number, w: number, d: number, y0: number, y1 = y0, ry = 0) { if (this.lejos) return; const p = this.P(x, 0, z), a = this.a + ry; if (!this.mudo) this.suelos.push({ x: p[0], z: p[2], hw: w / 2, hd: d / 2, cos: Math.cos(a), sin: Math.sin(a), y0: p[1] + y0, y1: p[1] + y1 }); }

  // ───────── Formas ─────────
  tri(m: Material, a: V3, b: V3, c: V3, hex: string, k = 1) { this.malla(m).tri(this.P(...a), this.P(...b), this.P(...c), hex, k); }
  cara(m: Material, a: V3, b: V3, c: V3, d: V3, hex: string, k = 1, k2 = k) { this.malla(m).cara(this.P(...a), this.P(...b), this.P(...c), this.P(...d), hex, k, k2); }
  /** Cara que se ve por los dos lados. */
  doble(m: Material, a: V3, b: V3, c: V3, d: V3, hex: string, k = 1) { this.cara(m, a, b, c, d, hex, k); this.cara(m, d, c, b, a, hex, k); }
  caja(m: Material, hex: string, x: number, y0: number, z: number, w: number, h: number, d: number, o: Caja = {}) {
    const hw = w / 2, hd = d / 2, y1 = y0 + h, ry = o.ry ?? 0, c = Math.cos(ry), s = Math.sin(ry), g = this.malla(m), k = o.k ?? 1;
    const q = (dx: number, y: number, dz: number) => this.P(x + dx * c + dz * s, y, z - dx * s + dz * c);
    const p = [q(-hw, y0, -hd), q(hw, y0, -hd), q(hw, y0, hd), q(-hw, y0, hd), q(-hw, y1, -hd), q(hw, y1, -hd), q(hw, y1, hd), q(-hw, y1, hd)] as const, b = h > 1.2 ? 0.86 : 0.93;
    g.cara(p[3], p[2], p[6], p[7], hex, k * b, k); g.cara(p[1], p[0], p[4], p[5], hex, k * b, k); g.cara(p[2], p[1], p[5], p[6], hex, k * b, k); g.cara(p[0], p[3], p[7], p[4], hex, k * b, k);
    if (!o.sinTapa) g.cara(p[7], p[6], p[5], p[4], hex, k * 1.04); if (!o.sinFondo) g.cara(p[0], p[1], p[2], p[3], hex, k * 0.78);
    if (o.solido) this.solido(x, y0, z, w, h, d, ry, o.claro);
  }
  /** Tronco de cono con caras suaves: columnas, jarrones, fuentes, copas. */
  torno(m: Material, hex: string, x: number, z: number, perfil: readonly (readonly [number, number])[], lados = 12, o: { hex2?: string; tapa?: boolean; k?: number; dentro?: boolean; giro?: number } = {}) {
    const g = this.malla(m), k = o.k ?? 1, n = perfil.length, y0 = perfil[0]![1], y1 = perfil[n - 1]![1];
    for (let j = 0; j < n - 1; j++) {
      const [r0, h0] = perfil[j]!, [r1, h1] = perfil[j + 1]!, dy = h1 - h0, dr = r1 - r0, l = Math.hypot(dy, dr) || 1, ny = -dr / l, nr = dy / l, t = (h0 - y0) / (y1 - y0 || 1), col = o.hex2 ? mezcla(hex, o.hex2, t) : hex, ka = k * (0.88 + 0.12 * t);
      for (let i = 0; i < lados; i++) {
        const a0 = (i / lados) * Math.PI * 2 + (o.giro ?? 0), a1 = ((i + 1) / lados) * Math.PI * 2 + (o.giro ?? 0), c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1), f = o.dentro ? -1 : 1;
        const A = this.P(x + c0 * r0, h0, z + s0 * r0), B = this.P(x + c1 * r0, h0, z + s1 * r0), D = this.P(x + c1 * r1, h1, z + s1 * r1), E = this.P(x + c0 * r1, h1, z + s0 * r1), n0 = this.D([c0 * nr * f, ny * f, s0 * nr * f]), n1 = this.D([c1 * nr * f, ny * f, s1 * nr * f]);
        if (o.dentro) { g.tri(A, B, D, col, ka, ka, ka, [n0, n1, n1]); g.tri(A, D, E, col, ka, ka, ka, [n0, n1, n0]); } else { g.tri(B, A, D, col, ka, ka, ka, [n1, n0, n1]); g.tri(A, E, D, col, ka, ka, ka, [n0, n0, n1]); }
      }
    }
    if (o.tapa !== false && perfil[n - 1]![0] > 0.01) this.disco(m, o.hex2 ?? hex, x, y1, z, perfil[n - 1]![0], lados, o.giro ?? 0);
  }
  disco(m: Material, hex: string, x: number, y: number, z: number, r: number, lados = 24, giro = 0, r0 = 0) {
    for (let i = 0; i < lados; i++) {
      const a = (i / lados) * Math.PI * 2 + giro, b = ((i + 1) / lados) * Math.PI * 2 + giro, A: V3 = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], B: V3 = [x + Math.cos(b) * r, y, z + Math.sin(b) * r];
      if (r0 > 0) this.cara(m, B, A, [x + Math.cos(a) * r0, y, z + Math.sin(a) * r0], [x + Math.cos(b) * r0, y, z + Math.sin(b) * r0], hex); else this.tri(m, B, A, [x, y, z], hex);
    }
  }
  /** Bola achatada con sombreado suave; `hex2` es el color de arriba. */
  bola(m: Material, hex: string, x: number, y: number, z: number, rx: number, ry = rx, rz = rx, o: { hex2?: string; lados?: number; pisos?: number; bulto?: number } = {}) {
    const g = this.malla(m), L = o.lados ?? 8, P = o.pisos ?? 5, bulto = o.bulto ?? 0;
    const v = (i: number, j: number) => { const t = (j / P) * Math.PI, a = ((i % L) / L) * Math.PI * 2 + (j % 2) * (Math.PI / L), st = Math.sin(t), w = 1 + bulto * Math.sin(a * 3 + j * 2.1 + x * 1.7) * st, n: V3 = [Math.cos(a) * st, Math.cos(t), Math.sin(a) * st]; return { p: this.P(x + n[0] * rx * w, y + n[1] * ry, z + n[2] * rz * w), n: this.D(n), k: 0.74 + 0.34 * ((n[1] + 1) / 2), t: (n[1] + 1) / 2 }; };
    for (let j = 0; j < P; j++) for (let i = 0; i < L; i++) {
      const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1), T = (q: number) => (o.hex2 ? mezcla(hex, o.hex2, Math.round(q * 20) / 20) : hex), ta = T(a.t), tc = T(c.t);
      if (j > 0) g.tri(a.p, b.p, c.p, hex, a.k, b.k, c.k, [a.n, b.n, c.n], undefined, [ta, ta, tc]); if (j < P - 1) g.tri(a.p, c.p, d.p, hex, a.k, c.k, d.k, [a.n, c.n, d.n], undefined, [ta, tc, tc]);
    }
  }
  /** Barra entre dos puntos. */
  barra(m: Material, hex: string, a: V3, b: V3, w: number, h = w) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, u: V3 = [dx / l, dy / l, dz / l]; let px = -u[2], pz = u[0]; const pl = Math.hypot(px, pz); if (pl < 1e-4) { px = 1; pz = 0; } else { px /= pl; pz /= pl; }
    const q: V3 = [u[1] * pz, u[2] * px - u[0] * pz, -u[1] * px], e = (p: V3, s: number, t: number): V3 => [p[0] + px * s * w / 2 + q[0] * t * h / 2, p[1] + q[1] * t * h / 2, p[2] + pz * s * w / 2 + q[2] * t * h / 2];
    const A = [e(a, 1, 1), e(a, -1, 1), e(a, -1, -1), e(a, 1, -1)] as const, B = [e(b, 1, 1), e(b, -1, 1), e(b, -1, -1), e(b, 1, -1)] as const;
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.doble(m, A[i]!, A[j]!, B[j]!, B[i]!, hex, 0.95); }
    this.doble(m, A[0], A[1], A[2], A[3], hex); this.doble(m, B[0], B[1], B[2], B[3], hex);
  }

  // ───────── Obra gruesa ─────────
  /** Suelo entre pisos, con agujeros para escaleras y patios. */
  losa(m: Material, hex: string, x0: number, z0: number, x1: number, z1: number, y: number, o: { huecos?: readonly (readonly [number, number, number, number])[]; grosor?: number; techo?: string; pisar?: boolean; canto?: string } = {}) {
    const H = o.huecos ?? [], gr = o.grosor ?? 0.35, xs = [...new Set([x0, x1, ...H.flatMap((h) => [h[0], h[2]])])].filter((v) => v >= x0 && v <= x1).sort((a, b) => a - b), zs = [...new Set([z0, z1, ...H.flatMap((h) => [h[1], h[3]])])].filter((v) => v >= z0 && v <= z1).sort((a, b) => a - b);
    for (let j = 0; j < zs.length - 1; j++) {
      let run: number | null = null;
      for (let i = 0; i < xs.length; i++) {
        const cx = i < xs.length - 1 ? (xs[i]! + xs[i + 1]!) / 2 : NaN, cz = (zs[j]! + zs[j + 1]!) / 2, lleno = i < xs.length - 1 && !H.some((h) => cx > h[0] && cx < h[2] && cz > h[1] && cz < h[3]);
        if (lleno && run === null) run = xs[i]!;
        if (!lleno && run !== null) {
          const a = run, b = xs[i]!, p = zs[j]!, q = zs[j + 1]!; run = null;
          this.cara(m, [a, y, q], [b, y, q], [b, y, p], [a, y, p], hex); if (gr > 0) this.cara("liso", [a, y - gr, p], [b, y - gr, p], [b, y - gr, q], [a, y - gr, q], o.techo ?? C.blanco, 0.92);
          if (o.pisar !== false) this.suelo((a + b) / 2, (p + q) / 2, b - a, q - p, y);
        }
      }
    }
    if (gr > 0) { const cc = o.canto ?? C.piedra, lado = (a: number, b: number, c: number, d: number) => this.cara("liso", [a, y - gr, b], [c, y - gr, d], [c, y, d], [a, y, b], cc, 0.95); lado(x0, z1, x1, z1); lado(x1, z0, x0, z0); lado(x1, z1, x1, z0); lado(x0, z0, x0, z1); for (const h of H) { lado(h[2], h[3], h[0], h[3]); lado(h[0], h[1], h[2], h[1]); lado(h[0], h[3], h[0], h[1]); lado(h[2], h[1], h[2], h[3]); } }
  }
  /** Curva de los arcos del campus: parábola esbelta, a medio camino entre un arco clásico y la A de AgntiaPro. */
  static arco(t: number): number { const u = Math.abs(t); return 1 - Math.pow(u, 1.9); }
  /** Muro recto con puertas, ventanas y arcos. `en` se mide desde (x0,z0). */
  muro(m: Material, hex: string, x0: number, z0: number, x1: number, z1: number, y: number, alto: number, vanos: readonly Vano[] = [], o: { grosor?: number; solido?: boolean; tapa?: boolean; zocalo?: string; cornisa?: string } = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), gr = o.grosor ?? 0.4, giro = (Math.atan2(-(z1 - z0), x1 - x0) * 180) / Math.PI, sol = o.solido !== false;
    this.en(x0, y, z0, giro, () => {
      const h = gr / 2; let u = 0; const lleno = (a: number, b: number, b0: number, b1: number, solido: boolean, claro = false) => {
        if (b - a < 0.005 || b1 - b0 < 0.005) return; const g = this.malla(m), k0 = 0.88 + 0.12 * (b0 / alto), k1 = 0.88 + 0.12 * (b1 / alto), p = (uu: number, yy: number, s: number) => this.P(uu, yy, s * h);
        g.cara(p(a, b0, 1), p(b, b0, 1), p(b, b1, 1), p(a, b1, 1), hex, k0, k1); g.cara(p(b, b0, -1), p(a, b0, -1), p(a, b1, -1), p(b, b1, -1), hex, k0, k1);
        if (solido && sol) this.solido((a + b) / 2, b0, 0, b - a, b1 - b0, gr, 0, claro);
      };
      const lado = (uu: number, b0: number, b1: number, s: number) => { const p = (yy: number, t: number) => this.P(uu, yy, t * h); if (s > 0) this.malla(m).cara(p(b0, 1), p(b0, -1), p(b1, -1), p(b1, 1), hex, 0.9); else this.malla(m).cara(p(b0, -1), p(b0, 1), p(b1, 1), p(b1, -1), hex, 0.9); };
      const plano = (a: number, b: number, yy: number, arriba: boolean, yb = yy) => { const p = (uu: number, v: number, t: number) => this.P(uu, v, t * h); if (arriba) this.malla(m).cara(p(a, yy, 1), p(b, yb, 1), p(b, yb, -1), p(a, yy, -1), hex, 1.04); else this.malla(m).cara(p(a, yy, -1), p(b, yb, -1), p(b, yb, 1), p(a, yy, 1), hex, 0.8); };
      for (const v of [...vanos].sort((p, q) => p.en - q.en)) {
        const a = v.en - v.ancho / 2, b = v.en + v.ancho / 2, base = v.base ?? 0, top = Math.min(alto, base + v.alto), arco = Math.min(v.arco ?? 0, v.alto);
        lleno(u, a, 0, alto, true); lado(a, base, top - arco, 1); lado(b, base, top - arco, -1);
        if (base > 0) { lleno(a, b, 0, base, true); plano(a, b, base, true); }
        if (arco > 0) {
          const n = this.lejos ? 6 : Math.max(6, Math.min(14, Math.round(v.ancho * 2.2))), Y = (i: number) => top - arco + arco * Obra.arco((i / n) * 2 - 1), g = this.malla(m);
          for (let i = 0; i < n; i++) {
            const ua = a + (v.ancho * i) / n, ub = a + (v.ancho * (i + 1)) / n, ya = Y(i), yb = Y(i + 1), p = (uu: number, yy: number, s: number) => this.P(uu, yy, s * h);
            g.cara(p(ua, ya, 1), p(ub, yb, 1), p(ub, alto, 1), p(ua, alto, 1), hex, 0.96); g.cara(p(ub, yb, -1), p(ua, ya, -1), p(ua, alto, -1), p(ub, alto, -1), hex, 0.96); plano(ua, ub, ya, false, yb);
            if (v.marco && !this.lejos) for (const s of [1, -1]) { const q = (uu: number, yy: number): V3 => [uu, yy, s * (h + 0.02)], e = 0.16; if (s > 0) this.cara("liso", q(ua, ya), q(ub, yb), q(ub, yb + e), q(ua, ya + e), v.marco); else this.cara("liso", q(ub, yb), q(ua, ya), q(ua, ya + e), q(ub, yb + e), v.marco); }
          }
          if (sol && alto > top) this.solido(v.en, top, 0, v.ancho, alto - top, gr);
        } else if (top < alto) { lleno(a, b, top, alto, true); plano(a, b, top, false); }
        if (v.cristal) {
          this.doble("cristal", [a, base, 0], [b, base, 0], [b, top, 0], [a, top, 0], C.cristal); if (sol) this.solido(v.en, base, 0, v.ancho, v.alto, 0.12, 0, true);
          if (!this.lejos) { const nm = Math.max(1, Math.round(v.ancho / 1.7)); for (let i = 1; i < nm; i++) { const uu = a + (v.ancho * i) / nm, t = (i / nm) * 2 - 1; this.caja("liso", C.grafito, uu, base, 0, 0.07, v.alto - arco + arco * Obra.arco(t), 0.09, { sinTapa: true, sinFondo: true }); } if (v.alto > 3) this.caja("liso", C.grafito, v.en, base + (v.alto - arco) * 0.72, 0, v.ancho, 0.07, 0.09); }
        }
        if (v.celosia) { this.celosia(a, base, b, top - arco * 0.3, v.celosia); if (sol) this.solido(v.en, base, 0, v.ancho, v.alto, 0.12, 0, true); }
        if (v.puerta) this.puerta(v.en, base, 0, v.ancho, v.alto - arco, v.puerta);
        u = b;
      }
      lleno(u, L, 0, alto, true); lado(0, 0, alto, -1); lado(L, 0, alto, 1); if (o.tapa !== false) plano(0, L, alto, true);
      if (o.zocalo && !this.lejos) { let q = 0; for (const v of [...vanos.filter((w) => !(w.base ?? 0))].sort((p, r) => p.en - r.en).concat([{ en: L, ancho: 0, alto: 0 }])) { const b = v.en - v.ancho / 2; if (b - q > 0.05) this.caja("piedra", o.zocalo, (q + b) / 2, 0, 0, b - q, 0.7, gr + 0.12, { sinFondo: true }); q = v.en + v.ancho / 2; } }
      if (o.cornisa) { this.caja("liso", o.cornisa, L / 2, alto - 0.02, 0, L + 0.5, 0.34, gr + 0.7); if (!this.lejos) this.caja("liso", C.oro, L / 2, alto - 0.16, 0, L + 0.3, 0.12, gr + 0.34); }
    });
  }
  /** Celosía de triángulos: el dibujo sale de la A de la marca. En el plano z=0 del muro. */
  celosia(a: number, y0: number, b: number, y1: number, hex: string, paso = 0.9) {
    const nx = Math.max(1, Math.round((b - a) / paso)), ny = Math.max(1, Math.round((y1 - y0) / (paso * 0.95))), dx = (b - a) / nx, dy = (y1 - y0) / ny, w = 0.07;
    const f = (p: readonly [number, number], q: readonly [number, number]) => { const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), ox = (-ey / l) * w / 2, oy = (ex / l) * w / 2; this.doble("liso", [p[0] - ox, p[1] - oy, 0], [q[0] - ox, q[1] - oy, 0], [q[0] + ox, q[1] + oy, 0], [p[0] + ox, p[1] + oy, 0], hex); };
    if (this.lejos) { this.doble("liso", [a, y0, 0], [b, y0, 0], [b, y1, 0], [a, y1, 0], hex, 0.8); return; }
    for (let j = 0; j < ny; j++) { const yy = y0 + j * dy; f([a, yy], [b, yy]); for (let i = 0; i < nx; i++) { const u = a + i * dx; f([u, yy], [u + dx / 2, yy + dy]); f([u + dx / 2, yy + dy], [u + dx, yy]); f([u + dx * 0.25, yy + dy * 0.5], [u + dx * 0.5, yy + dy * 0.34]); f([u + dx * 0.5, yy + dy * 0.34], [u + dx * 0.75, yy + dy * 0.5]); } } f([a, y1], [b, y1]);
  }
  /** Puerta de dos hojas que se abre sola al acercarse. */
  puerta(x: number, y: number, z: number, ancho: number, alto: number, color: string) {
    if (this.lejos) { this.caja("liso", color, x, y, z, ancho, alto, 0.12); return; } if (!this.cerca) return;
    const p = this.P(x, y, z), s = this.solido(x, y, z, ancho, alto, 0.14), d: Puerta = { x: p[0], y: p[1], z: p[2], ry: this.a, ancho, alto, color, abierta: 0, solido: s }; s.puerta = d; if (!this.mudo) this.puertas.push(d);
  }
  /** Escalera que sube hacia +z desde (x,z). Se pisa como una rampa suave. */
  escalera(m: Material, hex: string, x: number, z: number, ancho: number, largo: number, y0: number, y1: number, o: { baranda?: boolean; maciza?: boolean; borde?: string; ry?: number } = {}) {
    this.en(x, y0, z, o.ry ?? 0, () => {
      const alto = y1 - y0, n = Math.max(1, Math.round(alto / (this.lejos ? 0.6 : 0.17))), dz = largo / n, dy = alto / n, hw = ancho / 2;
      for (let i = 0; i < n; i++) { const y = dy * (i + 1), z0 = dz * i, z1 = z0 + dz; this.cara(m, [-hw, y, z1], [hw, y, z1], [hw, y, z0], [-hw, y, z0], hex, 1.02); this.cara(m, [hw, y - dy, z0], [-hw, y - dy, z0], [-hw, y, z0], [hw, y, z0], hex, 0.8); if (o.borde && !this.lejos) this.cara("liso", [hw, y - 0.05, z0 - 0.015], [-hw, y - 0.05, z0 - 0.015], [-hw, y, z0 - 0.015], [hw, y, z0 - 0.015], o.borde); }
      const gr = o.maciza ? 0 : 0.45, b = (zz: number) => (o.maciza ? 0 : Math.max(0, (alto * zz) / largo - gr));
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z0 = dz * i, z1 = z0 + dz, y = dy * (i + 1), A: V3 = [s * hw, b(z0), z0], B: V3 = [s * hw, b(z1), z1], D: V3 = [s * hw, y, z1], E: V3 = [s * hw, y, z0]; if (s > 0) this.cara("liso", B, A, E, D, C.piedra, 0.92); else this.cara("liso", A, B, D, E, C.piedra, 0.92); }
      if (!o.maciza) this.cara("liso", [-hw, 0, 0], [hw, 0, 0], [hw, alto - gr, largo], [-hw, alto - gr, largo], C.blanco, 0.8);
      this.suelo(0, largo / 2, ancho, largo + 0.04, 0, alto);
      for (let zz = 0; zz < largo; zz += 1) { const h = (alto * zz) / largo - 0.12; if (h > 0.3 && (o.maciza || h < 2.5)) this.solido(0, 0, zz + 0.5, ancho, h, 1); }
      if (o.baranda !== false && !this.lejos) for (const s of [-1, 1]) this.baranda(s * (hw - 0.08), 0, s * (hw - 0.08), largo, 0, alto);
    });
  }
  /** Rampa ancha que sube hacia +z. */
  rampa(m: Material, hex: string, x: number, z: number, ancho: number, largo: number, y0: number, y1: number, ry = 0, baranda = true) {
    this.en(x, y0, z, ry, () => { const h = y1 - y0, w = ancho / 2; this.cara(m, [-w, h, largo], [w, h, largo], [w, 0, 0], [-w, 0, 0], hex); this.cara("liso", [-w, -0.35, 0], [w, -0.35, 0], [w, h - 0.35, largo], [-w, h - 0.35, largo], C.blanco, 0.8); for (const s of [-1, 1]) this.doble("liso", [s * w, -0.35, 0], [s * w, h - 0.35, largo], [s * w, h, largo], [s * w, 0, 0], C.piedra, 0.92);
      this.suelo(0, largo / 2, ancho, largo + 0.04, 0, h); for (let zz = 0; zz < largo; zz += 1) { const q = (h * zz) / largo - 0.4; if (q > 0.3 && q < 2.4) this.solido(0, 0, zz + 0.5, ancho, q, 1); } if (baranda && !this.lejos) for (const s of [-1, 1]) this.baranda(s * (w - 0.08), 0, s * (w - 0.08), largo, 0, h); });
  }
  /** Barandilla de cristal con pasamanos dorado; sigue la pendiente. */
  baranda(x0: number, z0: number, x1: number, z1: number, y0: number, y1 = y0, o: { hex?: string; alto?: number } = {}) {
    if (this.lejos) return; const L = Math.hypot(x1 - x0, z1 - z0), h = o.alto ?? 1.02, n = Math.max(1, Math.round(L / 2.4)), ry = Math.atan2(-(z1 - z0), x1 - x0);
    this.doble("cristal", [x0, y0 + 0.08, z0], [x1, y1 + 0.08, z1], [x1, y1 + h - 0.06, z1], [x0, y0 + h - 0.06, z0], C.lavanda); this.barra("liso", o.hex ?? C.oro, [x0, y0 + h, z0], [x1, y1 + h, z1], 0.09, 0.06);
    for (let i = 0; i <= n; i++) { const t = i / n; this.caja("liso", C.grafito, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 0.05, h, 0.05, { sinTapa: true, sinFondo: true }); }
    const trozos = y0 === y1 ? 1 : Math.ceil(L); for (let i = 0; i < trozos; i++) { const a = i / trozos, b = (i + 1) / trozos, t = (a + b) / 2, ya = y0 + (y1 - y0) * Math.min(a, b); this.solido(x0 + (x1 - x0) * t, ya, z0 + (z1 - z0) * t, L / trozos, h + Math.abs(y1 - y0) / trozos, 0.1, ry, true); }
  }
  /** Tejado a cuatro aguas con alero. */
  tejado(hex: string, x0: number, z0: number, x1: number, z1: number, y: number, alto: number, alero = 0.8, cumbre?: number) {
    x0 -= alero; z0 -= alero; x1 += alero; z1 += alero; const w = x1 - x0, d = z1 - z0, largoX = w >= d, r = cumbre ?? Math.min(w, d) / 2, m = (z0 + z1) / 2, c = (x0 + x1) / 2, a: V3 = largoX ? [x0 + r, y + alto, m] : [c, y + alto, z0 + r], b: V3 = largoX ? [x1 - r, y + alto, m] : [c, y + alto, z1 - r];
    const A: V3 = [x0, y, z0], B: V3 = [x1, y, z0], D: V3 = [x1, y, z1], E: V3 = [x0, y, z1];
    if (largoX) { this.cara("teja", E, D, b, a, hex); this.cara("teja", B, A, a, b, hex, 0.96); this.tri("teja", A, E, a, hex, 0.93); this.tri("teja", D, B, b, hex, 0.98); } else { this.cara("teja", D, B, a, b, hex); this.cara("teja", A, E, b, a, hex, 0.96); this.tri("teja", B, A, a, hex, 0.93); this.tri("teja", E, D, b, hex, 0.98); }
    this.cara("liso", A, B, D, E, C.blanco, 0.85); for (const [p, q] of [[E, D], [D, B], [B, A], [A, E]] as const) this.cara("liso", [p[0], y - 0.28, p[2]], [q[0], y - 0.28, q[2]], q, p, C.blanco);
    if (!this.lejos) { this.barra("liso", C.oro, a, b, 0.22); for (const [p, q] of largoX ? [[A, a], [E, a], [B, b], [D, b]] as const : [[A, a], [B, a], [D, b], [E, b]] as const) this.barra("liso", C.oro, p, q, 0.14); }
    this.suelo(c, m, w, d, y);
  }
  /** Copia de una pieza repetida (las dibuja la tarjeta de una vez). */
  copia(pieza: string, x: number, y: number, z: number, grados = 0, s = 1, sy = s, sz = s, solido?: { w: number; h: number; d: number } | number) {
    if (this.mudo) return;
    const p = this.P(x, y, z); let l = this.copias.get(this.interior ? `${pieza}:i` : pieza); if (!l) { l = []; this.copias.set(this.interior ? `${pieza}:i` : pieza, l); } l.push(p[0], p[1], p[2], this.a + (grados * Math.PI) / 180, s, sy, sz);
    if (typeof solido === "number") this.cilindro(x, y, z, solido, 3); else if (solido) this.solido(x, y, z, solido.w, solido.h, solido.d, (grados * Math.PI) / 180, solido.h < 1.3);
  }
  /** Rótulo con letras. `ry` en grados: hacia dónde mira. */
  letrero(texto: string, x: number, y: number, z: number, grados: number, alto = 0.5, color: string = C.ciruela, fondo?: string) { const p = this.P(x, y, z); if (!this.mudo) this.letreros.push({ texto, x: p[0], y: p[1], z: p[2], ry: this.a + (grados * Math.PI) / 180, alto, color, ...(fondo ? { fondo } : {}) }); }
  /** Pantalla, pizarra o cartel con su nombre fijo. Mira hacia `ry`. Se queda preparada, sin contenido. */
  hueco(tipo: TipoHueco, id: string, nombre: string, x: number, y: number, z: number, grados: number, w = 0, h = 0) {
    if (!this.cerca) return;
    const p = this.P(x, y, z), ry = this.a + (grados * Math.PI) / 180; if (!this.lejos) this.huecos.push({ id: `${this.zona}/${id}`, nombre, tipo, zona: this.zona, x: p[0], y: p[1], z: p[2], ry, w, h }); if (!w || !h) return;
    this.en(x, y, z, grados, () => {
      const pizarra = tipo === "pizarra"; this.caja("liso", pizarra ? C.roble : C.grafito, 0, -h / 2 - 0.08, -0.05, w + 0.16, h + 0.16, 0.08);
      this.cara("liso", [-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], pizarra ? "#fbfaf7" : "#3b2560", 1, pizarra ? 1 : 1.9);
      if (!pizarra && !this.lejos) { const s = Math.min(w, h) * 0.2, q = (a: number, b: number): V3 => [a * s, b * s, 0.012]; for (const f of [1, -1]) { this.doble("luz", q(0, 1), q(f * 0.72, -0.85), q(f * 0.98, -0.85), q(0, 1.5), C.oroClaro); } }
    });
  }
  asiento(x: number, y: number, z: number, grados: number) { if (this.lejos) return; const p = this.P(x, y, z); if (!this.mudo) this.asientos.push({ x: p[0], y: p[1], z: p[2], ry: this.a + (grados * Math.PI) / 180 }); }
  farol(x: number, y: number, z: number, r = 5) { if (this.lejos) return; const p = this.P(x, y, z); if (!this.mudo) this.faroles.push({ x: p[0], y: p[1], z: p[2], r }); }
}
