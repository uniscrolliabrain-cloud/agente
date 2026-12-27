// CAMPUS_V1 - todos los árboles del campus juntos: de cerca con todas sus hojas, a media distancia con las justas y de lejos, una copa.
import * as pc from "playcanvas";
import type { Pintor } from "./pintor";

export { ARBOLES } from "./bosque-datos";
type Nivel = 0 | 1 | 2; // 2 = de cerca, 1 = media distancia, 0 = lejos
interface Grupo { datos: Float32Array; n: number; xz: Float32Array; capas: { nivel: Nivel; vb: pc.VertexBuffer; buf: Float32Array; mis: pc.MeshInstance[]; tris: number; cuantos: number }[] }
export class Bosque {
  readonly e: pc.Entity; private readonly grupos: Grupo[] = []; private ux = 1e9; private uz = 1e9; tris = 0;
  constructor(private readonly app: pc.AppBase, pintor: Pintor, copias: ReadonlyMap<string, readonly number[]>) {
    this.e = new pc.Entity("bosque", app as pc.Application); const con: pc.MeshInstance[] = [], sin: pc.MeshInstance[] = [], todo = new pc.BoundingBox(new pc.Vec3(0, 10, 40), new pc.Vec3(420, 40, 360)), q = new pc.Quat(), p = new pc.Vec3(), s = new pc.Vec3(), m4 = new pc.Mat4(), d = app.graphicsDevice;
    for (const [nombre, l] of copias) {
      const n = l.length / 7, datos = new Float32Array(n * 16), xz = new Float32Array(n * 2); for (let j = 0; j < n; j++) { p.set(l[j * 7]!, l[j * 7 + 1]!, l[j * 7 + 2]!); q.setFromEulerAngles(0, (l[j * 7 + 3]! * 180) / Math.PI, 0); s.set(l[j * 7 + 4]!, l[j * 7 + 5]!, l[j * 7 + 6]!); m4.setTRS(p, q, s); datos.set(m4.data, j * 16); xz[j * 2] = p.x; xz[j * 2 + 1] = p.z; }
      this.grupos.push({ datos, n, xz, capas: ([2, 1, 0] as const).map((nivel) => { const buf = new Float32Array(n * 16), vb = new pc.VertexBuffer(d, pc.VertexFormat.getDefaultInstancingFormat(d), n, { usage: pc.BUFFER_DYNAMIC, data: buf.buffer as ArrayBuffer }); let tris = 0; const mis = pintor.pieza(nombre, nivel).map((f) => { const mi = new pc.MeshInstance(f.malla, pintor.material(f.m)); mi.setInstancing(vb, true); tris += f.malla.primitive[0]!.count / 3; (nivel ? con : sin).push(mi); return mi; }); return { nivel, vb, buf, mis, tris, cuantos: 0 }; }) });
    }
    for (const [l, sombra] of [[con, true], [sin, false]] as const) { if (!l.length) continue; const h = new pc.Entity(sombra ? "con-sombra" : "sin-sombra", app as pc.Application); h.addComponent("render", { castShadows: sombra, receiveShadows: true, meshInstances: [...l] }); for (const m of l) m.setCustomAabb(todo); this.e.addChild(h); }
  }
  /** Reparte los árboles por distancia. Solo trabaja si te has movido. */
  mira(x: number, z: number, cerca: number, medio: number, ya = false) {
    if (!ya && Math.hypot(x - this.ux, z - this.uz) < 4) return; this.ux = x; this.uz = z; this.tris = 0;
    for (const g of this.grupos) { for (const c of g.capas) c.cuantos = 0; for (let j = 0; j < g.n; j++) { const d = Math.hypot(g.xz[j * 2]! - x, g.xz[j * 2 + 1]! - z), c = g.capas[d < cerca ? 0 : d < medio ? 1 : 2]!; c.buf.set(g.datos.subarray(j * 16, j * 16 + 16), c.cuantos++ * 16); } for (const c of g.capas) { if (c.cuantos) c.vb.setData(c.buf.buffer as ArrayBuffer); for (const m of c.mis) { m.visible = c.cuantos > 0; m.instancingCount = c.cuantos; } this.tris += c.tris * c.cuantos; } }
  }
  get dibujos() { return this.grupos.reduce((a, g) => a + g.capas.reduce((b, c) => b + (c.cuantos ? c.mis.length : 0), 0), 0); }
  destroy() { this.e.destroy(); for (const g of this.grupos) for (const c of g.capas) c.vb.destroy(); void this.app; }
}
