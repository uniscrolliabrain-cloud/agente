// CAMPUS_V1 - el pintor: convierte lo que levanta el taller en mallas ligeras de PlayCanvas y guarda materiales y piezas.
import * as pc from "playcanvas";
import tHierba from "./datos/hierba.webp?url";
import tHoja from "./datos/hoja.webp?url";
import tMadera from "./datos/madera.webp?url";
import tPiedra from "./datos/piedra.webp?url";
import binUrl from "./datos/piezas.bin?url";
import INDICE from "./datos/piezas.json";
import tTeja from "./datos/teja.webp?url";
import tTierra from "./datos/tierra.webp?url";
import { ARBOLES } from "./bosque";
import { DE_LEJOS, hacePieza, PIEZAS, SIN_SOMBRA } from "./piezas";
import { Obra, type Malla } from "./taller";

const media = new Uint16Array(1), f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
/** Número de 32 bits a 16: para que las coordenadas de textura ocupen la mitad. */
function half(v: number): number { f32[0] = v; const x = u32[0]!, s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = (x >>> 13) & 1023; media[0] = e <= 0 ? s : e >= 31 ? s | 0x7bff : s | (e << 10) | m; return media[0]!; }
const FUERA = 24;

/** Cosas pequeñas que a distancia ni se dibujan. */
const MENUDO = /^(plato|guiso|olla|teclado|portatil|libros|plantita|cafetera|cajon|zanahoria|nabo|papelera|nenufar|lena|campana)/;
interface Reparto { datos: Float32Array; n: number; menudo: boolean; capas: { buf: Float32Array; vb: pc.VertexBuffer; mis: pc.MeshInstance[]; tris: number; cuantos: number }[] }
/** Lo levantado: `reparte` pone con detalle lo cercano, en sencillo lo lejano y quita lo que no se ve. */
export interface Hecho { e: pc.Entity; suelta: () => void; tris: number; dibujos: number; reparte: (x: number, y: number, z: number, cerca: number, lejos: number, ya?: boolean) => void }
export interface Ficha { m: string; malla: pc.Mesh }
/** Los paquetes traen los colores muy pálidos: se avivan los que tienen color y los blancos se dejan. */
const aviva = (B: Uint8Array, i: number) => { const M = Math.max(B[i]!, B[i + 1]!, B[i + 2]!), m = Math.min(B[i]!, B[i + 1]!, B[i + 2]!), s = (M - m) / (M || 1); if (s < 0.06 || s > 0.55) return; const e = Math.min(1.95, 1 + s * 3); for (let k = 0; k < 3; k++) B[i + k] = Math.round(Math.pow(B[i + k]! / 255, e) * 255); };
export class Pintor {
  readonly mats = new Map<string, pc.StandardMaterial>();
  private readonly texturas: pc.Texture[] = [];
  private readonly piezas = new Map<string, Ficha[]>();
  private bin: ArrayBuffer | null = null;
  private readonly formato: pc.VertexFormat;
  private readonly esperando: (() => void)[] = [];
  noche = 0;
  constructor(readonly app: pc.AppBase, readonly conTexturas: boolean, /** Nácar solo usa los cuerpos: no baja los muebles. */ conMuebles = true) {
    const d = app.graphicsDevice;
    this.formato = new pc.VertexFormat(d, [
      { semantic: pc.SEMANTIC_POSITION, components: 3, type: pc.TYPE_FLOAT32 }, { semantic: pc.SEMANTIC_NORMAL, components: 4, type: pc.TYPE_INT8, normalize: true },
      { semantic: pc.SEMANTIC_COLOR, components: 4, type: pc.TYPE_UINT8, normalize: true }, { semantic: pc.SEMANTIC_TEXCOORD0, components: 2, type: pc.TYPE_FLOAT16 },
    ]);
    for (const [m, url] of Object.entries({ piedra: tPiedra, madera: tMadera, hierba: tHierba, hoja: tHoja, teja: tTeja, tierra: tTierra })) if (conTexturas) this.textura(m, url);
    if (conMuebles) void fetch(binUrl).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { if (!b) return; this.bin = b; for (const f of this.esperando.splice(0)) f(); }).catch(() => { /* sin muebles, el campus sigue en pie */ });
  }
  get listo() { return this.bin !== null; }
  alListo(f: () => void) { if (this.bin) f(); else this.esperando.push(f); }
  private textura(m: string, url: string) {
    const t = new pc.Texture(this.app.graphicsDevice, { name: `campus-${m}`, width: 4, height: 4, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_REPEAT, anisotropy: 4 }); this.texturas.push(t);
    const img = new Image(); img.onload = () => { if (this.muerto) return; t.setSource(img); for (const k of [m, `${m}:i`]) { const q = this.material(k); q.diffuseMap = t; q.update(); } }; img.src = url;
  }
  private muerto = false;
  material(k: string): pc.StandardMaterial {
    const ya = this.mats.get(k); if (ya) return ya; const q = new pc.StandardMaterial(), base = k.split(":")[0]!; q.name = `campus-${k}`; this.mats.set(k, q);
    q.diffuseVertexColor = true; q.vertexColorGamma = true; q.gloss = 0.1; q.specular.set(0, 0, 0);
    if (base === "cristal") { q.opacity = 0.26; q.blendType = pc.BLEND_NORMAL; q.depthWrite = false; q.specular.set(0.35, 0.35, 0.35); q.gloss = 0.85; q.emissiveVertexColor = true; q.emissive.set(0.2, 0.16, 0.1); q.emissiveIntensity = 0; }
    if (base === "agua") { q.opacity = 0.5; q.blendType = pc.BLEND_NORMAL; q.depthWrite = false; q.specular.set(0.7, 0.7, 0.7); q.gloss = 0.93; }
    if (base === "luz") { q.emissiveVertexColor = true; q.emissive.set(1, 1, 1); q.emissiveIntensity = 0.25; }
    if (["liso", "piedra", "hoja", "hierba", "teja", "madera"].includes(k)) { q.emissiveVertexColor = true; q.emissive.set(1, 0.8, 0.62); q.emissiveIntensity = 0; }
    if (k.endsWith(":i")) { q.emissiveVertexColor = true; q.emissive.set(1, 0.84, 0.64); q.emissiveIntensity = 0.24; }
    q.update(); return q;
  }
  /** De día 0, de noche 1: enciende faroles, interiores y ventanas. */
  ponNoche(n: number) {
    if (Math.abs(n - this.noche) < 0.004) return; this.noche = n;
    for (const [k, q] of this.mats) { if (k === "luz") q.emissiveIntensity = 0.25 + n * 1.5; else if (k === "cristal") q.emissiveIntensity = n * 2.2; else if (k.endsWith(":i")) q.emissiveIntensity = 0.24 + n * (k.startsWith("madera") ? 0.2 : 0.62); else if (k === "liso" || k === "piedra") q.emissiveIntensity = n * 0.15; else if (["hoja", "hierba", "teja", "madera"].includes(k)) q.emissiveIntensity = n * 0.06; else continue; q.update(); }
  }
  /** Malla de 24 bytes por vértice, sin repetir los iguales. */
  malla(g: Malla): pc.Mesh {
    const d = this.app.graphicsDevice, n = g.pos.length / 3, buf = new ArrayBuffer(n * FUERA), F = new Float32Array(buf), I = new Int8Array(buf), B = new Uint8Array(buf), H = new Uint16Array(buf), U = new Uint32Array(buf), idx = new Uint32Array(g.idx.length), visto = new Map<number, number[]>();
    let v = 0; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], nuevo = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const o = v * 6; for (let k = 0; k < 3; k++) { const p = g.pos[i * 3 + k]!; F[o + k] = p; if (p < lo[k]!) lo[k] = p; if (p > hi[k]!) hi[k] = p; I[o * 4 + 12 + k] = Math.round(g.nor[i * 3 + k]! * 127); B[o * 4 + 16 + k] = Math.min(255, Math.round(Math.pow(g.col[i * 4 + k]!, 1 / 2.2) * 255)); }
      I[o * 4 + 15] = 0; B[o * 4 + 19] = 255; H[o * 2 + 10] = half(g.uv[i * 2]!); H[o * 2 + 11] = half(g.uv[i * 2 + 1]!);
      let h = 0; for (let k = 0; k < 6; k++) h = (Math.imul(h, 31) + U[o + k]!) | 0; const l = visto.get(h); let igual = -1;
      if (l) for (const q of l) { let s = true; for (let k = 0; k < 6; k++) if (U[q * 6 + k] !== U[o + k]) { s = false; break; } if (s) { igual = q; break; } }
      if (igual >= 0) nuevo[i] = igual; else { nuevo[i] = v; if (l) l.push(v); else visto.set(h, [v]); v++; }
    }
    for (let i = 0; i < idx.length; i++) idx[i] = nuevo[g.idx[i]!]!; return this.arma(buf.slice(0, v * FUERA), v, idx, lo, hi, d);
  }
  private arma(buf: ArrayBuffer, v: number, idx: Uint32Array, lo: number[], hi: number[], d: pc.GraphicsDevice): pc.Mesh {
    const m = new pc.Mesh(d); m.vertexBuffer = new pc.VertexBuffer(d, this.formato, v, { data: buf }); const corto = v < 65535, i = corto ? new Uint16Array(idx) : idx;
    m.indexBuffer[0] = new pc.IndexBuffer(d, corto ? pc.INDEXFORMAT_UINT16 : pc.INDEXFORMAT_UINT32, i.length, pc.BUFFER_STATIC, i.buffer as ArrayBuffer);
    m.primitive[0] = { type: pc.PRIMITIVE_TRIANGLES, base: 0, baseVertex: 0, count: i.length, indexed: true } as pc.Mesh["primitive"][0]; m.aabb = new pc.BoundingBox(new pc.Vec3((lo[0]! + hi[0]!) / 2, (lo[1]! + hi[1]!) / 2, (lo[2]! + hi[2]!) / 2), new pc.Vec3((hi[0]! - lo[0]!) / 2, (hi[1]! - lo[1]!) / 2, (hi[2]! - lo[2]!) / 2)); return m;
  }
  /** Una pieza repetida, ya hecha malla. Se comparte: no se destruye al soltar una zona. */
  pieza(nombre: string, nivel: number): Ficha[] {
    const k = `${nombre}|${nivel}`, ya = this.piezas.get(k); if (ya) return ya; let r: Ficha[] = [];
    if (PIEZAS[nombre]) { const o = new Obra("cerca", "pieza", true); hacePieza(nombre, o, nivel); r = [...o.mallas].map(([m, g]) => ({ m, malla: this.malla(g) })); }
    else {
      const e = (INDICE as unknown as Record<string, number[]>)[nombre]; if (!e) throw new Error(`Falta la pieza ${nombre}`); if (!this.bin) return [];
      const [a, n, b, c] = e as [number, number, number, number], S = new DataView(this.bin), buf = new ArrayBuffer(n * FUERA), F = new Float32Array(buf), I = new Int8Array(buf), B = new Uint8Array(buf), lo = [9, 9, 9], hi = [-9, -9, -9];
      for (let i = 0; i < n; i++) { const p = a + i * 12, o = i * 6; for (let q = 0; q < 3; q++) { const v = S.getInt16(p + q * 2, true) / 1000; F[o + q] = v; lo[q] = Math.min(lo[q]!, v); hi[q] = Math.max(hi[q]!, v); I[o * 4 + 12 + q] = S.getInt8(p + 6 + q); B[o * 4 + 16 + q] = S.getUint8(p + 9 + q); } B[o * 4 + 19] = 255; aviva(B, o * 4 + 16); }
      if (nivel === 0) { const med = [0, 0, 0]; for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) med[q]! += (B[i * 24 + 16 + q]! / 255) / n; const hex = "#" + med.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join(""), o = new Obra("cerca", "s", true), w = hi[0]! - lo[0]!, h = hi[1]! - lo[1]!, d = hi[2]! - lo[2]!, cx = (lo[0]! + hi[0]!) / 2, cz = (lo[2]! + hi[2]!) / 2, y = lo[1]!; if (/^(silla|butaca|sill|sofa)/.test(nombre)) { o.caja("liso", hex, cx, y + h * 0.42, cz, w * 0.86, h * 0.1, d * 0.8); o.caja("liso", hex, cx, y + h * 0.5, lo[2]! + d * 0.12, w * 0.86, h * 0.5, d * 0.1); o.caja("liso", hex, cx, y, cz, w * 0.3, h * 0.42, d * 0.3, { sinTapa: true, sinFondo: true }); } else if (/^(mesa|taburete)/.test(nombre)) { o.caja("liso", hex, cx, y + h * 0.9, cz, w, h * 0.1, d); o.caja("liso", hex, cx, y, cz, w * 0.6, h * 0.9, d * 0.12, { sinTapa: true, sinFondo: true }); } else if (/^(flor|mata|cesped|hojas|trigo|maiz)/.test(nombre)) o.torno("liso", hex, cx, cz, [[w * 0.32, y], [w * 0.2, y + h * 0.8], [0, y + h]], 4, { tapa: false }); else o.caja("liso", hex, cx, y, cz, w * 0.84, h * 0.94, d * 0.84); r = [...o.mallas].map(([m, g]) => ({ m, malla: this.malla(g) })); for (const f of r) f.malla.incRefCount(); this.piezas.set(k, r); return r; }
      const idx = new Uint32Array(c); for (let i = 0; i < c; i++) idx[i] = S.getUint16(b + i * 2, true); r = [{ m: "liso", malla: this.arma(buf, n, idx, lo, hi, this.app.graphicsDevice) }];
    }
    for (const f of r) f.malla.incRefCount(); this.piezas.set(k, r); return r;
  }
  /** Todo lo de una obra, en una entidad. Devuelve también lo que hay que soltar después. */
  entidad(o: Obra, nombre: string, conArboles = false): Hecho {
    const e = new pc.Entity(nombre, this.app as pc.Application), mis: { mi: pc.MeshInstance; sombra: boolean; caja: pc.BoundingBox | undefined }[] = [], extra: pc.VertexBuffer[] = [], fina = !o.lejos; let tris = 0;
    const pon = (mi: pc.MeshInstance, sombra: boolean, caja?: pc.BoundingBox) => { mis.push({ mi, sombra, caja }); };
    for (const [k, g] of o.mallas) { if (!g.idx.length) continue; const base = k.split(":")[0]!; pon(new pc.MeshInstance(this.malla(g), this.material(k)), !o.lejos && base !== "cristal" && base !== "agua" && base !== "luz"); tris += g.tris; }
    const m4 = new pc.Mat4(), q = new pc.Quat(), p = new pc.Vec3(), s = new pc.Vec3(), dev = this.app.graphicsDevice;
    const repartos: Reparto[] = [];
    for (const [clave, l] of o.copias) {
      const [n, i] = clave.split(":") as [string, string?]; if (!fina && !DE_LEJOS.has(n)) continue; if (!conArboles && !i && ARBOLES.has(n)) continue; const c = l.length / 7, dos = fina && c > 5, niveles = !fina ? [0] : dos ? [2, 0] : [2]; if (!this.pieza(n, niveles[0]!).length) continue;
      const data = new Float32Array(c * 16), caja = new pc.BoundingBox(), una = new pc.BoundingBox(), t = new pc.BoundingBox(); this.pieza(n, niveles[0]!).forEach((f, j) => (j ? una.add(f.malla.aabb) : una.copy(f.malla.aabb)));
      for (let j = 0; j < c; j++) { p.set(l[j * 7]!, l[j * 7 + 1]!, l[j * 7 + 2]!); q.setFromEulerAngles(0, (l[j * 7 + 3]! * 180) / Math.PI, 0); s.set(l[j * 7 + 4]!, l[j * 7 + 5]!, l[j * 7 + 6]!); m4.setTRS(p, q, s); data.set(m4.data, j * 16); t.setFromTransformedAabb(una, m4); if (j) caja.add(t); else caja.copy(t); }
      const rep: Reparto = { datos: data, n: c, menudo: MENUDO.test(n), capas: [] };
      for (const nivel of niveles) {
        const buf = dos ? new Float32Array(c * 16) : data, vb = new pc.VertexBuffer(dev, pc.VertexFormat.getDefaultInstancingFormat(dev), c, { usage: dos ? pc.BUFFER_DYNAMIC : pc.BUFFER_STATIC, data: buf.buffer as ArrayBuffer }), mias: pc.MeshInstance[] = []; let tt = 0; extra.push(vb);
        for (const f of this.pieza(n, nivel)) { const mi = new pc.MeshInstance(f.malla, this.material(i && f.m !== "luz" && f.m !== "agua" && f.m !== "cristal" ? `${f.m}:i` : f.m)); mi.setInstancing(vb, true); pon(mi, fina && nivel === 2 && f.m !== "luz" && f.m !== "agua" && !SIN_SOMBRA.has(n), caja); mias.push(mi); tt += f.malla.primitive[0]!.count / 3; }
        if (dos) rep.capas.push({ buf, vb, mis: mias, tris: tt, cuantos: 0 }); else tris += tt * c;
      }
      if (dos) repartos.push(rep);
    }
    const fijos = tris, r = { x: 1e9, z: 1e9, y: 1e9 }, res = { e, tris, dibujos: mis.length, suelta: () => { e.destroy(); for (const v of extra) v.destroy(); }, reparte: (x: number, y: number, z: number, cerca: number, lejos: number, ya = false) => {
      if (!repartos.length || (!ya && Math.hypot(x - r.x, z - r.z) < 2.5 && Math.abs(y - r.y) < 2)) return; r.x = x; r.y = y; r.z = z; let tr = fijos, di = mis.length;
      for (const g of repartos) { const [a, b] = g.capas as [Reparto["capas"][0], Reparto["capas"][0]]; a.cuantos = b.cuantos = 0; for (let j = 0; j < g.n; j++) { const o2 = j * 16, dx = g.datos[o2 + 12]! - x, dy = (g.datos[o2 + 13]! - y) * 2.2, dz = g.datos[o2 + 14]! - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), k = d < cerca ? a : g.menudo || d > lejos ? null : b; if (k) k.buf.set(g.datos.subarray(o2, o2 + 16), k.cuantos++ * 16); } for (const k of g.capas) { if (k.cuantos) k.vb.setData(k.buf.buffer as ArrayBuffer); else di -= k.mis.length; for (const m of k.mis) { m.visible = k.cuantos > 0; m.instancingCount = k.cuantos; } tr += k.tris * k.cuantos; } }
      res.tris = tr; res.dibujos = di; } };
    // Dos grupos: lo que da sombra y lo que no. La caja se pone al final porque el componente la borra.
    for (const sombra of [true, false]) { const g = mis.filter((m) => m.sombra === sombra); if (!g.length) continue; const h = new pc.Entity(sombra ? "con-sombra" : "sin-sombra", this.app as pc.Application); h.addComponent("render", { castShadows: sombra, receiveShadows: true, meshInstances: g.map((m) => m.mi) }); e.addChild(h); for (const m of g) if (m.caja) m.mi.setCustomAabb(m.caja); }
    res.reparte(0, 0, 0, 0, 0, true); return res;
  }
  /** Copia en espejo bajo el agua: con esto los estanques reflejan sin dibujar la escena dos veces. */
  espejo(e: pc.Entity, y: number): pc.Entity {
    const r = new pc.Entity("reflejo", this.app as pc.Application);
    for (const h of e.children as pc.Entity[]) for (const m of h.render?.meshInstances ?? []) {
      const mi = new pc.MeshInstance(m.mesh!, m.material!), vb = (m as unknown as { instancingData?: { vertexBuffer: pc.VertexBuffer } }).instancingData?.vertexBuffer; if (vb) mi.setInstancing(vb, true);
      const g = new pc.Entity("r", this.app as pc.Application); g.addComponent("render", { castShadows: false, receiveShadows: false, meshInstances: [mi] }); if (vb) mi.setCustomAabb((m as unknown as { _customAabb: pc.BoundingBox })._customAabb); r.addChild(g);
    }
    r.setLocalScale(1, -1, 1); r.setLocalPosition(0, 2 * y, 0); return r;
  }
  destroy() { this.muerto = true; for (const l of this.piezas.values()) for (const f of l) { f.malla.decRefCount(); f.malla.destroy(); } this.piezas.clear(); for (const m of this.mats.values()) m.destroy(); for (const t of this.texturas) t.destroy(); }
}
