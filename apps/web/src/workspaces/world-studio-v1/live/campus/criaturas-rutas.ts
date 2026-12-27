// CAMPUS_V1 - por dónde pueden ir solas las criaturas de tierra: caminos y césped libre, sin pisar edificios ni patios.
import { CAMINOS, LIMITE, ZONAS } from "./plano";

const P = 8, W = Math.floor((LIMITE.x1 - LIMITE.x0) / P), H = Math.floor((LIMITE.z1 - LIMITE.z0) / P), SUYAS = new Set(["dinosaurios", "dragones", "safari", "aves"]);
export const cx = (i: number) => LIMITE.x0 + (i + 0.5) * P, cz = (j: number) => LIMITE.z0 + (j + 0.5) * P;
export const enCamino = (x: number, z: number, m = 0) => CAMINOS.some((c) => (c.x0 === c.x1 ? Math.abs(x - c.x0) <= c.ancho / 2 + m && z >= Math.min(c.z0, c.z1) - m && z <= Math.max(c.z0, c.z1) + m : Math.abs(z - c.z0) <= c.ancho / 2 + m && x >= Math.min(c.x0, c.x1) - m && x <= Math.max(c.x0, c.x1) + m));
export class Rutas {
  private readonly coste = new Float32Array(W * H);
  constructor(arboles: readonly (readonly [number, number])[]) {
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = cx(i), z = cz(j), q = ZONAS.find((s) => Math.abs(x - s.x) < s.w / 2 + 3 && Math.abs(z - s.z) < s.d / 2 + 3); this.coste[j * W + i] = enCamino(x, z, 1.5) ? 1 : q && !SUYAS.has(q.id) ? 0 : 2.2; }
    for (const [x, z] of arboles) { const i = Math.floor((x - LIMITE.x0) / P), j = Math.floor((z - LIMITE.z0) / P); if (i >= 0 && j >= 0 && i < W && j < H && this.coste[j * W + i]! > 1) this.coste[j * W + i] = 9; }
  }
  private casilla(x: number, z: number) {
    const i0 = Math.min(W - 1, Math.max(0, Math.floor((x - LIMITE.x0) / P))), j0 = Math.min(H - 1, Math.max(0, Math.floor((z - LIMITE.z0) / P))); let m = -1, d = 1e9;
    for (let r = 0; r < 14 && m < 0; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= W || j >= H || !this.coste[j * W + i]) continue; const k = Math.hypot(cx(i) - x, cz(j) - z); if (k < d) { d = k; m = j * W + i; } }
    return m;
  }
  libre(x: number, z: number) { const i = Math.floor((x - LIMITE.x0) / P), j = Math.floor((z - LIMITE.z0) / P); return i < 0 || j < 0 || i >= W || j >= H || this.coste[j * W + i]! > 0; }
  /** Puntos por los que pasar para ir de un sitio a otro. Vacío si no se puede. */
  busca(x0: number, z0: number, x1: number, z1: number): [number, number][] {
    const a = this.casilla(x0, z0), b = this.casilla(x1, z1); if (a < 0 || b < 0) return [];
    const g = new Float32Array(W * H).fill(1e9), de = new Int32Array(W * H).fill(-1), abierta = [a], en = new Uint8Array(W * H), h = (k: number) => Math.hypot((k % W) - (b % W), Math.floor(k / W) - Math.floor(b / W)); g[a] = 0; en[a] = 1;
    while (abierta.length) {
      let m = 0; for (let i = 1; i < abierta.length; i++) if (g[abierta[i]!]! + h(abierta[i]!) < g[abierta[m]!]! + h(abierta[m]!)) m = i; const k = abierta.splice(m, 1)[0]!; en[k] = 0; if (k === b) break; const i = k % W, j = (k - i) / W;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) { const x = i + u, y = j + v; if (x < 0 || y < 0 || x >= W || y >= H) continue; const n = y * W + x, c = this.coste[n]!; if (!c || (u && v && (!this.coste[j * W + x] || !this.coste[y * W + i]))) continue; const t = g[k]! + c * (u && v ? 1.414 : 1); if (t < g[n]! - 1e-4) { g[n] = t; de[n] = k; if (!en[n]) { en[n] = 1; abierta.push(n); } } }
    }
    if (de[b] === -1 && a !== b) return []; const l: [number, number][] = []; for (let k = b; k !== -1; k = de[k]!) l.push([cx(k % W), cz(Math.floor(k / W))]);
    l.reverse(); return l.filter((p, i) => i === 0 || i === l.length - 1 || (l[i + 1]![0] - p[0]) * (p[1] - l[i - 1]![1]) !== (l[i + 1]![1] - p[1]) * (p[0] - l[i - 1]![0]));
  }
}
