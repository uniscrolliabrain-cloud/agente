// CAMPUS_V1 - la hora del día: sol, luz de relleno, niebla y cielo. De 0 a 24. El lago queda al este: el sol sale por él.
import * as pc from "playcanvas";

interface Tono { h: number; alto: string; bajo: string; sol: string; fuerza: number; amb: string; relleno: number }
const T: readonly Tono[] = [
  { h: 0, alto: "#0b1030", bajo: "#27305e", sol: "#9fb4ff", fuerza: 0.42, amb: "#39426e", relleno: 0.16 },
  { h: 5.4, alto: "#1a2050", bajo: "#6a5788", sol: "#a9b4ee", fuerza: 0.34, amb: "#4a4a74", relleno: 0.18 },
  { h: 7, alto: "#5a8fd0", bajo: "#ffd0a6", sol: "#ffc890", fuerza: 1.25, amb: "#8287a2", relleno: 0.3 },
  { h: 10, alto: "#3f8fe0", bajo: "#c6e6f8", sol: "#fff0d8", fuerza: 1.6, amb: "#8b99ad", relleno: 0.34 },
  { h: 15, alto: "#3f8fe0", bajo: "#cfe9f8", sol: "#fff1da", fuerza: 1.65, amb: "#8b99ad", relleno: 0.34 },
  { h: 18, alto: "#5b8ed0", bajo: "#ffd9a8", sol: "#ffcf92", fuerza: 1.55, amb: "#908ba0", relleno: 0.3 },
  { h: 18.8, alto: "#4f6fd0", bajo: "#ffa35c", sol: "#ffb066", fuerza: 1.6, amb: "#8a80a6", relleno: 0.28 },
  { h: 19.6, alto: "#4a45b0", bajo: "#ff7f55", sol: "#ff8f50", fuerza: 1.45, amb: "#80709e", relleno: 0.26 },
  { h: 20.8, alto: "#232a66", bajo: "#c0708a", sol: "#c98a9a", fuerza: 0.5, amb: "#565484", relleno: 0.2 },
  { h: 22, alto: "#0d1236", bajo: "#2c3566", sol: "#9fb4ff", fuerza: 0.42, amb: "#3b4472", relleno: 0.16 },
  { h: 24, alto: "#0b1030", bajo: "#27305e", sol: "#9fb4ff", fuerza: 0.42, amb: "#39426e", relleno: 0.16 },
];
const col = (h: string) => { const n = parseInt(h.slice(1), 16); return new pc.Color((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
const mix = (a: string, b: string, t: number) => new pc.Color().lerp(col(a), col(b), t);
const mancha = (dev: pc.GraphicsDevice, pinta: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = c.height = 128; pinta(c.getContext("2d")!); const t = new pc.Texture(dev, { width: 128, height: 128, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE }); t.setSource(c); return t; };

export class Cielo {
  hora = 11; noche = 0;
  private readonly cupula: pc.Entity; private readonly malla: pc.Mesh; private readonly mat: pc.StandardMaterial; private readonly dirs: number[] = [];
  private readonly nubes = new pc.Entity("nubes"); private readonly matNube: pc.StandardMaterial; private readonly sol: pc.Entity; private readonly matSol: pc.StandardMaterial; private readonly estrellas: pc.Entity; private readonly matEst: pc.StandardMaterial;
  readonly halo: pc.Texture;
  constructor(private readonly app: pc.AppBase, private readonly ojo: pc.Entity, private readonly luz: pc.Entity) {
    const d = app.graphicsDevice, plano = (m: pc.StandardMaterial) => { m.useLighting = false; m.useFog = false; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; };
    this.halo = mancha(d, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.22, "rgba(255,255,255,.5)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    this.mat = new pc.StandardMaterial(); plano(this.mat); this.mat.diffuse.set(0, 0, 0); this.mat.emissiveVertexColor = true; this.mat.emissive.set(1, 1, 1); this.mat.vertexColorGamma = true; this.mat.update();
    const pos: number[] = [], idx: number[] = [], P = 14, L = 24; for (let j = 0; j <= P; j++) for (let i = 0; i <= L; i++) { const t = -0.35 + (j / P) * (Math.PI / 2 + 0.35), a = (i / L) * Math.PI * 2; const v = [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]; this.dirs.push(...v); pos.push(v[0]! * 2300, v[1]! * 2300, v[2]! * 2300); }
    for (let j = 0; j < P; j++) for (let i = 0; i < L; i++) { const k = j * (L + 1) + i; idx.push(k, k + 1, k + L + 2, k, k + L + 2, k + L + 1); }
    this.malla = new pc.Mesh(d); this.malla.setPositions(pos); this.malla.setColors32(new Array((pos.length / 3) * 4).fill(255) as number[]); this.malla.setIndices(idx); this.malla.update(); const mi = new pc.MeshInstance(this.malla, this.mat); mi.cull = false;
    const e = this.cupula = new pc.Entity("cielo"); e.addComponent("render", { castShadows: false, receiveShadows: false, layers: [pc.LAYERID_SKYBOX], meshInstances: [mi] }); mi.cull = false; app.root.addChild(e);
    const sprite = (t: pc.Texture) => { const m = new pc.StandardMaterial(); plano(m); m.diffuse.set(0, 0, 0); m.emissive.set(1, 1, 1); m.emissiveMap = t; m.opacityMap = t; m.opacityMapChannel = "a"; m.blendType = pc.BLEND_NORMAL; return m; };
    const nube = mancha(d, (g) => { for (const [x, y, r] of [[64, 74, 30], [38, 80, 22], [90, 80, 24], [52, 60, 20], [78, 58, 21], [20, 86, 13], [109, 86, 13]] as const) { const q = g.createRadialGradient(x, y - 3, r * 0.25, x, y, r); q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(0.7, "rgba(255,255,255,.6)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });
    this.matNube = sprite(nube); this.matNube.opacity = 0.8; this.matNube.update(); const pon = (padre: pc.Entity, m: pc.StandardMaterial, az: number, el: number, w: number, h: number, D = 2050) => { const q = new pc.Entity(); q.addComponent("render", { type: "plane", material: m, castShadows: false, receiveShadows: false, layers: [pc.LAYERID_SKYBOX] }); q.setLocalPosition(Math.cos(el) * Math.cos(az) * D, Math.sin(el) * D, Math.cos(el) * Math.sin(az) * D); q.setLocalScale(w, 1, h); padre.addChild(q); q.lookAt(q.getPosition().clone().mulScalar(2)); q.rotateLocal(90, 0, 0); return q; };
    for (let i = 0; i < 17; i++) { const s = 380 + ((i * 197) % 420); pon(this.nubes, this.matNube, i * 2.4, 0.1 + ((i * 37) % 29) / 75, s, s * 0.42); } app.root.addChild(this.nubes);
    this.matSol = sprite(this.halo); this.matSol.blendType = pc.BLEND_ADDITIVEALPHA; this.matSol.update(); this.sol = pon(app.root as pc.Entity, this.matSol, 0, 0, 620, 620, 2100);
    this.matEst = sprite(this.halo); this.matEst.blendType = pc.BLEND_ADDITIVEALPHA; this.matEst.update(); this.estrellas = new pc.Entity("estrellas"); const sp: number[] = [], suv: number[] = [], si: number[] = []; for (let i = 0; i < 260; i++) { const a = i * 2.39996, el = Math.asin(((i * 0.6180339) % 1) * 0.95 + 0.05), c = [Math.cos(el) * Math.cos(a), Math.sin(el), Math.cos(el) * Math.sin(a)], u = [-Math.sin(a), 0, Math.cos(a)], v = [-Math.sin(el) * Math.cos(a), Math.cos(el), -Math.sin(el) * Math.sin(a)], r = 5 + ((i * 7) % 11); const k = sp.length / 3; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { for (let x = 0; x < 3; x++) sp.push(c[x]! * 2150 + (u[x]! * p + v[x]! * q) * r); suv.push((p + 1) / 2, (q + 1) / 2); } si.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const em = new pc.Mesh(d); em.setPositions(sp); em.setUvs(0, suv); em.setIndices(si); em.update(); const emi = new pc.MeshInstance(em, this.matEst); this.estrellas.addComponent("render", { castShadows: false, layers: [pc.LAYERID_SKYBOX], meshInstances: [emi] }); emi.cull = false; app.root.addChild(this.estrellas);
  }
  /** Bajo el horizonte va el cielo del revés: es lo que se ve reflejado en los estanques. */
  poner(h: number) {
    this.hora = h = ((h % 24) + 24) % 24; let i = 0; while (i < T.length - 2 && T[i + 1]!.h <= h) i++; const a = T[i]!, b = T[i + 1]!, t = (h - a.h) / (b.h - a.h), n = (x: number, y: number) => x + (y - x) * t, L = this.luz.light!;
    const deNoche = h < 5.9 || h > 20.6; this.noche = h < 5 || h > 21 ? 1 : h < 7 ? (7 - h) / 2 : h > 18.9 ? Math.min(1, (h - 18.9) / 1.6) : 0;
    const dia = Math.min(1, Math.max(0, (h - 5.9) / 14.7)), az = deNoche ? 0.8 : Math.PI * (0.03 + dia * 0.94), el = deNoche ? 0.95 : Math.max(0.13, Math.sin(dia * Math.PI) * 1.02), hacia = new pc.Vec3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    this.luz.setRotation(new pc.Quat().setFromDirections(pc.Vec3.UP, hacia)); L.color = mix(a.sol, b.sol, t); L.intensity = n(a.fuerza, b.fuerza);
    const amb = mix(a.amb, b.amb, t); this.app.scene.ambientLight = amb; const alto = mix(a.alto, b.alto, t), bajo = mix(a.bajo, b.bajo, t); this.app.scene.fog.color = new pc.Color().lerp(bajo, alto, 0.22); const espejo = new pc.Color().lerp(bajo, alto, 0.72); this.ojo.camera!.clearColor = espejo.lerp(espejo, col("#b06ad0"), Math.max(0, 1 - Math.abs(h - 19.1) / 1.5) * 0.3);
    const rel = this.ojo.findByName("relleno") as pc.Entity | null; if (rel?.light) rel.light.intensity = n(a.relleno, b.relleno);
    const c: number[] = [], s = new pc.Color(), solc = col("#ffe0b0"), rosa = col("#f58aa8"), tarde = Math.max(0, 1 - Math.abs(h - 19.1) / 1.5, 1 - Math.abs(h - 6.6) / 1), cerca = Math.max(0, 1 - Math.abs(el) * 1.6); for (let k = 0; k < this.dirs.length; k += 3) { const y = Math.abs(this.dirs[k + 1]!), f = Math.pow(y, 0.55), g = Math.max(0, this.dirs[k]! * hacia.x + this.dirs[k + 1]! * hacia.y + this.dirs[k + 2]! * hacia.z); s.lerp(bajo, alto, f); if (tarde) s.lerp(s, rosa, 4 * f * (1 - f) * 0.3 * tarde); if (!deNoche) s.lerp(s, solc, Math.pow(g, 5) * (0.18 + cerca * 0.45)); c.push(Math.round(s.r * 255), Math.round(s.g * 255), Math.round(s.b * 255), 255); }
    this.malla.setColors32(c); this.malla.update(); this.sol.setLocalPosition(hacia.x * 2100, hacia.y * 2100, hacia.z * 2100); this.sol.setLocalScale(deNoche ? 210 : 620, 1, deNoche ? 210 : 620); this.dirSol.copy(hacia); this.matSol.emissive = deNoche ? new pc.Color(0.8, 0.86, 1) : mix(a.sol, b.sol, t); this.matSol.update();
    this.matNube.emissive = new pc.Color().lerp(bajo, new pc.Color(1, 1, 1), 0.55 * (1 - this.noche)); this.matNube.opacity = 0.82 - this.noche * 0.55; this.matNube.update(); this.estrellas.enabled = this.noche > 0.35; this.matEst.opacity = Math.max(0, (this.noche - 0.35) / 0.65); this.matEst.update();
  }
  private readonly dirSol = new pc.Vec3(0, 1, 0);
  seguir(t: number) { const p = this.ojo.getPosition(); this.cupula.setPosition(p); this.nubes.setPosition(p); this.nubes.setEulerAngles(0, t * 0.12, 0); this.estrellas.setPosition(p); const s = this.dirSol; this.sol.setPosition(p.x + s.x * 2100, p.y + s.y * 2100, p.z + s.z * 2100); this.sol.lookAt(p.x + s.x * 4200, p.y + s.y * 4200, p.z + s.z * 4200); this.sol.rotateLocal(90, 0, 0); }
  destroy() { this.cupula.destroy(); this.malla.destroy(); this.nubes.destroy(); this.sol.destroy(); this.estrellas.destroy(); for (const m of [this.mat, this.matNube, this.matSol, this.matEst]) m.destroy(); }
}
