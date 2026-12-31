// CAMPUS_V1 - paredes que no se atraviesan y suelos que se pisan. Sin motor: se puede probar andando por dentro.
/** Caja girada, de `y0` a `y1`. `r` hace un cilindro en vez de caja. */
export interface Solido { x: number; z: number; hw: number; hd: number; cos: number; sin: number; y0: number; y1: number; r?: number; /** Puerta: solo estorba cerrada. */ puerta?: { abierta: number }; /** La cámara la atraviesa. */ claro?: boolean }
/** Suelo plano o rampa: sube de `y0` (z negativa) a `y1` (z positiva) en su propio eje. */
export interface Suelo { x: number; z: number; hw: number; hd: number; cos: number; sin: number; y0: number; y1: number }
export type Grupo = string;
const PASO = 8;
interface Celda { s: { g: Grupo; v: Solido }[]; p: { g: Grupo; v: Suelo }[] }

export class Indice {
  private readonly celdas = new Map<number, Celda>();
  private readonly grupos = new Map<Grupo, number[]>();
  private static clave(i: number, j: number) { return (i + 512) * 2048 + (j + 512); }
  private celda(k: number): Celda { let q = this.celdas.get(k); if (!q) { q = { s: [], p: [] }; this.celdas.set(k, q); } return q; }
  private cubre(b: { x: number; z: number; hw: number; hd: number; cos: number; sin: number; r?: number }, margen: number, f: (k: number) => void) {
    const ex = (b as Solido).r ?? Math.abs(b.hw * b.cos) + Math.abs(b.hd * b.sin), ez = (b as Solido).r ?? Math.abs(b.hw * b.sin) + Math.abs(b.hd * b.cos);
    for (let i = Math.floor((b.x - ex - margen) / PASO); i <= Math.floor((b.x + ex + margen) / PASO); i++) for (let j = Math.floor((b.z - ez - margen) / PASO); j <= Math.floor((b.z + ez + margen) / PASO); j++) f(Indice.clave(i, j));
  }
  poner(g: Grupo, solidos: readonly Solido[], suelos: readonly Suelo[]) {
    const ks = new Set<number>(this.grupos.get(g));
    for (const v of solidos) this.cubre(v, 0.6, (k) => { this.celda(k).s.push({ g, v }); ks.add(k); });
    for (const v of suelos) this.cubre(v, 0.1, (k) => { this.celda(k).p.push({ g, v }); ks.add(k); });
    this.grupos.set(g, [...ks]);
  }
  quitar(g: Grupo) {
    for (const k of this.grupos.get(g) ?? []) { const q = this.celdas.get(k); if (!q) continue; q.s = q.s.filter((e) => e.g !== g); q.p = q.p.filter((e) => e.g !== g); if (!q.s.length && !q.p.length) this.celdas.delete(k); }
    this.grupos.delete(g);
  }
  private en(x: number, z: number) { return this.celdas.get(Indice.clave(Math.floor(x / PASO), Math.floor(z / PASO))); }
  /** Altura que se pisa: el suelo más alto al que se llega con un paso normal. */
  suelo(x: number, z: number, y: number, base: number): number {
    let mejor = base; const q = this.en(x, z); if (!q) return mejor;
    for (const { v } of q.p) {
      const dx = x - v.x, dz = z - v.z, lx = dx * v.cos - dz * v.sin, lz = dx * v.sin + dz * v.cos;
      if (Math.abs(lx) > v.hw + 0.02 || Math.abs(lz) > v.hd + 0.02) continue;
      const h = v.y0 + ((v.y1 - v.y0) * (lz + v.hd)) / (2 * v.hd);
      if (h <= y + 0.62 && h > mejor) mejor = h;
    }
    return mejor;
  }
  /** Techo más bajo por encima de la cabeza (para la cámara y los saltos). */
  techo(x: number, z: number, y: number): number {
    let mejor = Infinity; const q = this.en(x, z); if (!q) return mejor;
    for (const { v } of q.p) { const dx = x - v.x, dz = z - v.z, lx = dx * v.cos - dz * v.sin, lz = dx * v.sin + dz * v.cos; if (Math.abs(lx) > v.hw || Math.abs(lz) > v.hd) continue; const h = v.y0 + ((v.y1 - v.y0) * (lz + v.hd)) / (2 * v.hd); if (h > y + 1.2 && h < mejor) mejor = h; }
    return mejor;
  }
  /** Saca un círculo de radio `r` de todo lo sólido. */
  empuja(x: number, z: number, y: number, r: number): { x: number; z: number; tocado: boolean } {
    let tocado = false;
    for (let vuelta = 0; vuelta < 3; vuelta++) {
      const q = this.en(x, z); if (!q) break; let movido = false;
      for (const { v } of q.s) {
        if (y + 0.45 >= v.y1 || y + 1.65 <= v.y0 || (v.puerta && v.puerta.abierta > 0.35)) continue;
        const dx = x - v.x, dz = z - v.z;
        if (v.r !== undefined) { const d = Math.hypot(dx, dz), m = v.r + r; if (d < m) { const k = d > 1e-4 ? m / d : 0; x = k ? v.x + dx * k : v.x + m; z = k ? v.z + dz * k : v.z; movido = true; } continue; }
        const lx = dx * v.cos - dz * v.sin, lz = dx * v.sin + dz * v.cos, cx = Math.min(v.hw, Math.max(-v.hw, lx)), cz = Math.min(v.hd, Math.max(-v.hd, lz)), ex = lx - cx, ez = lz - cz, d = Math.hypot(ex, ez);
        if (d >= r - 1e-6) continue;
        let nx: number, nz: number;
        if (d > 1e-5) { nx = cx + (ex / d) * r; nz = cz + (ez / d) * r; } else if (v.hw - Math.abs(lx) < v.hd - Math.abs(lz)) { nx = (lx < 0 ? -1 : 1) * (v.hw + r); nz = lz; } else { nx = lx; nz = (lz < 0 ? -1 : 1) * (v.hd + r); }
        x = v.x + nx * v.cos + nz * v.sin; z = v.z - nx * v.sin + nz * v.cos; movido = true;
      }
      if (!movido) break; tocado = true;
    }
    return { x, z, tocado };
  }
  /** ¿Hay pared en este punto exacto? */
  lleno(x: number, y: number, z: number, m = 0.12): boolean {
    const q = this.en(x, z); if (!q) return false;
    for (const { v } of q.s) {
      if (v.claro || y > v.y1 + m || y < v.y0 - m || (v.puerta && v.puerta.abierta > 0.35)) continue;
      const dx = x - v.x, dz = z - v.z; if (v.r !== undefined) { if (Math.hypot(dx, dz) < v.r + m) return true; continue; }
      if (Math.abs(dx * v.cos - dz * v.sin) < v.hw + m && Math.abs(dx * v.sin + dz * v.cos) < v.hd + m) return true;
    }
    for (const { v } of q.p) { const dx = x - v.x, dz = z - v.z, lx = dx * v.cos - dz * v.sin, lz = dx * v.sin + dz * v.cos; if (Math.abs(lx) < v.hw && Math.abs(lz) < v.hd) { const h = v.y0 + ((v.y1 - v.y0) * (lz + v.hd)) / (2 * v.hd); if (y < h + 0.15 && y > h - 0.45) return true; } }
    return false;
  }
  /** Hasta dónde puede alejarse la cámara desde la cabeza sin meterse en una pared. */
  vista(a: readonly [number, number, number], b: readonly [number, number, number]): number {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], largo = Math.hypot(dx, dy, dz), n = Math.max(1, Math.ceil(largo / 0.22));
    for (let i = 1; i <= n; i++) { const t = i / n; if (this.lleno(a[0] + dx * t, a[1] + dy * t, a[2] + dz * t)) return Math.max(0, (i - 1.4) / n) * largo; }
    return largo;
  }
}
