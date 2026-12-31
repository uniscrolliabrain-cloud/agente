// El visor de Render 3D: enseña la escena mientras se edita, se gira con el dedo y se elige o arrastra un objeto tocándolo.
//
// AGNTIA_RENDER_V1 - es una vista rápida con colores; los materiales con relieve los pone Blender al hacer la pieza.
import * as pc from "playcanvas";
import type { Escena3D, Objeto3D } from "@agente/domain/render";

const color = (h: string) => new pc.Color().fromString(h);
const LUZ: Record<Escena3D["ambiente"]["luz"], [number, string, number, number]> = { dia: [1.5, "#fff1da", 48, 0.5], atardecer: [1.4, "#ffa25e", 16, 0.32], noche: [0.45, "#9fb8ff", 48, 0.16], estudio: [1.1, "#ffffff", 58, 0.62] };
const TIPO: Partial<Record<Objeto3D["forma"], "box" | "sphere" | "cylinder" | "cone" | "plane">> = { caja: "box", esfera: "sphere", cilindro: "cylinder", cono: "cone", plano: "plane" };
const redondea = (v: number) => Math.round(v * 20) / 20;
interface Puesto { e: pc.Entity; clave: string; dato: Objeto3D; mat: pc.StandardMaterial }

export class Visor3D {
  private app: pc.Application; private camara: pc.Entity; private sol: pc.Entity; private puestos = new Map<string, Puesto>(); private mide: ResizeObserver;
  private mira = new pc.Vec3(0, 0.5, 0); private giro = { yaw: 30, pitch: 24, lejos: 6 }; private elegido: string | null = null; private roca: pc.Mesh | null = null; private rosca: pc.Mesh | null = null;
  constructor(private tela: HTMLCanvasElement, private o: { elige: (id: string | null) => void; mueve: (id: string, pos: Objeto3D["pos"]) => void }) {
    const app = this.app = new pc.Application(tela, { graphicsDeviceOptions: { antialias: true, alpha: false } }); app.setCanvasFillMode(pc.FILLMODE_NONE); app.setCanvasResolution(pc.RESOLUTION_FIXED, 2, 2); app.autoRender = false;
    // Las piezas se crean después del motor gráfico: antes no sabrían a cuál pertenecen.
    this.camara = new pc.Entity("camara", app); this.sol = new pc.Entity("sol", app);
    this.camara.addComponent("camera", { fov: 40, nearClip: 0.02, farClip: 3000 }); app.root.addChild(this.camara);
    this.sol.addComponent("light", { type: "directional", castShadows: true, shadowDistance: 60, shadowResolution: 2048, shadowBias: 0.2, normalOffsetBias: 0.05 }); app.root.addChild(this.sol);
    this.mide = new ResizeObserver(([x]) => { const r = Math.min(2, devicePixelRatio || 1), w = Math.round((x?.contentRect.width ?? 0) * r), h = Math.round((x?.contentRect.height ?? 0) * r); if (w > 1 && h > 1) { app.setCanvasResolution(pc.RESOLUTION_FIXED, w, h); this.pinta(); } }); this.mide.observe(tela);
    app.start(); this.gestos(); this.coloca();
  }
  cierra() { this.mide.disconnect(); this.app.destroy(); }
  /** Solo se dibuja cuando algo cambia: quieto no gasta batería. */
  private pinta() { this.app.renderNextFrame = true; }
  private coloca() { const { yaw, pitch, lejos } = this.giro, a = yaw * pc.math.DEG_TO_RAD, b = pitch * pc.math.DEG_TO_RAD, m = this.mira; this.camara.setPosition(m.x + Math.sin(a) * Math.cos(b) * lejos, m.y + Math.sin(b) * lejos, m.z + Math.cos(a) * Math.cos(b) * lejos); this.camara.lookAt(m); this.pinta(); }
  get camaraAhora() { return { giro: Math.round(((this.giro.yaw % 360) + 360) % 360), alto: Math.round(Math.max(-10, Math.min(89, this.giro.pitch))) }; }
  private caja() { const t = new pc.BoundingBox(); let hay = false; for (const { e } of this.puestos.values()) for (const mi of e.render?.meshInstances ?? []) { if (hay) t.add(mi.aabb); else { t.copy(mi.aabb); hay = true; } } return hay ? t : null; }
  encuadra(giro?: number, alto?: number) { const c = this.caja(); if (giro !== undefined) this.giro.yaw = giro; if (alto !== undefined) this.giro.pitch = alto; if (c) { this.mira.copy(c.center); const w = this.tela.clientWidth / Math.max(1, this.tela.clientHeight); this.giro.lejos = Math.max(0.6, c.halfExtents.length() / Math.sin(20 * pc.math.DEG_TO_RAD) / Math.min(1, w) * 1.12); } this.coloca(); }
  private malla(forma: Objeto3D["forma"]): pc.Mesh {
    const d = this.app.graphicsDevice;
    if (forma === "rosca") return this.rosca ??= pc.Mesh.fromGeometry(d, new pc.TorusGeometry({ tubeRadius: 0.125, ringRadius: 0.375, segments: 40, sides: 16 }));
    if (this.roca) return this.roca;
    // Una bola con cortes planos: cada cara con su normal, como la piedra que hará Blender.
    const g = new pc.SphereGeometry({ radius: 0.5, latitudeBands: 9, longitudeBands: 11 }), v = g.positions!, ix = g.indices!, cortes = [[0.6, 0.5, 0.62], [-0.8, 0.3, 0.5], [0.2, -0.9, 0.38], [-0.3, 0.9, 0.3], [0.1, 0.2, -0.97], [0.9, -0.2, -0.38], [-0.5, -0.3, -0.8]] as const, p: number[] = [];
    for (const i of ix) { let q = [v[i * 3]!, v[i * 3 + 1]!, v[i * 3 + 2]!]; for (const [k, c] of cortes.entries()) { const f = q[0]! * c[0] + q[1]! * c[1] + q[2]! * c[2] - (0.34 + (k % 3) * 0.045); if (f > 0) q = q.map((w, j) => w - c[j]! * f * 0.85); } p.push(...q); }
    const ii = p.map((_, i) => i).slice(0, p.length / 3), m = new pc.Mesh(d); m.setPositions(p); m.setNormals(pc.calculateNormals(p, ii)); m.setIndices(ii); m.update(); return this.roca = m;
  }
  private letrero(o: Objeto3D): pc.Texture {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d")!; x.font = "700 190px Figtree, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText(o.texto ?? o.nombre, 512, 136, 1000);
    const t = new pc.Texture(this.app.graphicsDevice, { width: 1024, height: 256, mipmaps: true }); t.setSource(c); return t;
  }
  private hace(o: Objeto3D): Puesto {
    const e = new pc.Entity(o.id, this.app), mat = new pc.StandardMaterial(), tipo = TIPO[o.forma];
    if (tipo) e.addComponent("render", { type: tipo, material: mat, castShadows: tipo !== "plane" });
    else if (o.forma === "texto") { const t = this.letrero(o); mat.opacityMap = t; mat.opacityMapChannel = "a"; mat.alphaTest = 0.4; mat.cull = pc.CULLFACE_NONE; const h = new pc.Entity("letras", this.app); h.addComponent("render", { type: "plane", material: mat, castShadows: false }); h.setLocalEulerAngles(90, 0, 0); e.addChild(h); e.addComponent("render", { meshInstances: [] }); e.render!.meshInstances = h.render!.meshInstances; }
    else e.addComponent("render", { meshInstances: [new pc.MeshInstance(this.malla(o.forma), mat)], castShadows: true });
    this.app.root.addChild(e); return { e, clave: `${o.forma}/${o.forma === "texto" ? o.texto ?? o.nombre : ""}`, dato: o, mat };
  }
  private viste(p: Puesto) { const o = p.dato, m = p.mat, yo = o.id === this.elegido; m.diffuse = color(o.color); m.useMetalness = true; m.metalness = o.metal * 0.6; m.gloss = 1 - o.rugoso; m.emissive = yo ? color("#8d4fe6") : color(o.color); m.emissiveIntensity = yo ? 0.35 : Math.min(1, o.luz); m.update(); }
  escena(s: Escena3D) {
    const [fuerza, tono, alto, cielo] = LUZ[s.ambiente.luz], f = color(s.ambiente.fondo); this.camara.camera!.clearColor = f; this.app.scene.ambientLight = new pc.Color(f.r * cielo, f.g * cielo, f.b * cielo); this.sol.light!.color = color(tono); this.sol.light!.intensity = fuerza; this.sol.setEulerAngles(90 - alto, 35, 0);
    for (const [id, p] of this.puestos) if (!s.objetos.some((o) => o.id === id)) { p.e.destroy(); this.puestos.delete(id); }
    for (const o of s.objetos) {
      let p = this.puestos.get(o.id); if (p && p.clave !== `${o.forma}/${o.forma === "texto" ? o.texto ?? o.nombre : ""}`) { p.e.destroy(); p = undefined; }
      if (!p) this.puestos.set(o.id, p = this.hace(o)); p.dato = o; p.e.setPosition(...o.pos); p.e.setEulerAngles(...o.giro); p.e.setLocalScale(...o.medida); this.viste(p);
    }
    this.pinta();
  }
  elige(id: string | null) { if (id === this.elegido) return; const antes = this.elegido; this.elegido = id; for (const x of [antes, id]) { const p = x && this.puestos.get(x); if (p) this.viste(p); } this.pinta(); }
  private rayo(ev: PointerEvent) { const r = this.tela.getBoundingClientRect(), c = this.camara.camera!, x = ev.clientX - r.x, y = ev.clientY - r.y, a = c.screenToWorld(x, y, c.nearClip), b = c.screenToWorld(x, y, c.farClip); return new pc.Ray(a, b.sub(a).normalize()); }
  private toca(ev: PointerEvent): string | null {
    const ray = this.rayo(ev); let mejor: string | null = null, cerca = Infinity; const punto = new pc.Vec3();
    for (const [id, { e, dato }] of this.puestos) { const caja = new pc.OrientedBox(e.getWorldTransform().clone().mul(new pc.Mat4().setTranslate(0, 0, 0)), new pc.Vec3(0.5, dato.forma === "plano" ? 0.01 : 0.5, 0.5)); if (caja.intersectsRay(ray, punto)) { const d = punto.distance(ray.origin); if (d < cerca) { cerca = d; mejor = id; } } }
    return mejor;
  }
  private suelo(ev: PointerEvent, y: number) { const r = this.rayo(ev), k = (y - r.origin.y) / r.direction.y; return Number.isFinite(k) && k > 0 && k < 2000 ? r.origin.clone().add(r.direction.clone().mulScalar(k)) : null; }
  private gestos() {
    const t = this.tela, dedos = new Map<number, { x: number; y: number }>(); let andado = 0, pellizco = 0, coge: { id: string; de: pc.Vec3; pos: pc.Vec3 } | null = null;
    t.addEventListener("pointerdown", (ev) => {
      t.setPointerCapture(ev.pointerId); dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); pellizco = 0; if (dedos.size > 1) { if (coge) { this.puestos.get(coge.id)?.e.setPosition(coge.pos); coge = null; } return; } andado = 0;
      // Se arrastra solo lo que ya está elegido: girar la vista no mueve nada sin querer.
      const p = this.elegido ? this.puestos.get(this.elegido) : undefined; if (p && this.toca(ev) === this.elegido) { const pos = p.e.getPosition().clone(), de = this.suelo(ev, pos.y); if (de) coge = { id: this.elegido!, de, pos }; }
    });
    t.addEventListener("pointermove", (ev) => {
      const d = dedos.get(ev.pointerId); if (!d) return; const dx = ev.clientX - d.x, dy = ev.clientY - d.y; d.x = ev.clientX; d.y = ev.clientY; andado += Math.abs(dx) + Math.abs(dy);
      if (coge) { if (andado < 8) return; const en = this.suelo(ev, coge.pos.y); if (en) { this.puestos.get(coge.id)?.e.setPosition(redondea(coge.pos.x + en.x - coge.de.x), coge.pos.y, redondea(coge.pos.z + en.z - coge.de.z)); this.pinta(); } return; }
      if (dedos.size === 2) { const [a, b] = [...dedos.values()], l = Math.hypot(a!.x - b!.x, a!.y - b!.y); if (pellizco) this.giro.lejos = Math.max(0.3, Math.min(1500, this.giro.lejos * pellizco / l)); pellizco = l; this.mira.add(this.camara.up.clone().mulScalar(dy * this.giro.lejos * 0.0008)).sub(this.camara.right.clone().mulScalar(dx * this.giro.lejos * 0.0008)); this.coloca(); return; }
      this.giro.yaw -= dx * 0.4; this.giro.pitch = Math.max(-10, Math.min(88, this.giro.pitch + dy * 0.3)); this.coloca();
    });
    const fin = (ev: PointerEvent) => {
      if (!dedos.delete(ev.pointerId) || dedos.size) return; const c = coge; coge = null;
      if (c && andado >= 8) { const p = this.puestos.get(c.id)?.e.getPosition(); if (p) this.o.mueve(c.id, [redondea(p.x), p.y, redondea(p.z)]); return; }
      if (andado < 8 && ev.type === "pointerup") this.o.elige(this.toca(ev));
    };
    t.addEventListener("pointerup", fin); t.addEventListener("pointercancel", fin); t.addEventListener("wheel", (ev) => { ev.preventDefault(); this.giro.lejos = Math.max(0.3, Math.min(1500, this.giro.lejos * (1 + ev.deltaY * 0.001))); this.coloca(); }, { passive: false });
  }
}
