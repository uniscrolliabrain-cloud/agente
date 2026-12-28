// ESTUDIO_V1 - el visor 3D del Estudio: escenas y muñecos, con la cámara en el dedo.
import * as pc from "playcanvas";
import type { Escena, Movimiento, Parte, Personaje, Pieza3D, Vec } from "../../../../../../packages/domain/src/estudio/tipos";
import { baja } from "./api";

type Giro = [eje: "x" | "y" | "z", grados: number];
type Postura = Record<string, Giro[]>;
/** Movimientos nuestros, por cuentas. Ejes del mundo: x adelante y atrás, y torcer, z a los lados. */
export function postura(que: Movimiento, t: number): Postura {
  const s = Math.sin, abajo: Postura = { upperarm_l: [["z", -36]], upperarm_r: [["z", 36]] };
  if (que === "quieto") return { upperarm_l: [["z", -36 + s(t * 2)]], upperarm_r: [["z", 36 - s(t * 2)]], spine_03: [["x", s(t * 2) * 1.2]] };
  if (que === "sentado") return { ...abajo, thigh_l: [["x", -86]], thigh_r: [["x", -86]], calf_l: [["x", 86]], calf_r: [["x", 86]] };
  if (que === "saludar") return { upperarm_l: abajo.upperarm_l!, upperarm_r: [["z", -78]], lowerarm_r: [["z", s(t * 9) * 26 - 12]], Head: [["z", s(t * 3) * 5]] };
  if (que === "bailar") { const p = t * 7; return { upperarm_l: [["z", 40 + s(p) * 45]], upperarm_r: [["z", -40 + s(p) * 45]], spine_01: [["y", s(p) * 14], ["z", s(p) * 6]], Head: [["z", s(p) * -9]], thigh_l: [["x", Math.max(0, s(p)) * -34]], calf_l: [["x", Math.max(0, s(p)) * 48]], thigh_r: [["x", Math.max(0, -s(p)) * -34]], calf_r: [["x", Math.max(0, -s(p)) * 48]] }; }
  const corre = que === "correr", p = t * (corre ? 11 : 6.4), a = corre ? 46 : 27, dobla = corre ? 78 : 42, codo: Giro[] = corre ? [["x", -80]] : [["x", -14]];
  return { thigh_l: [["x", -s(p) * a]], thigh_r: [["x", s(p) * a]], calf_l: [["x", Math.max(0, Math.cos(p)) * dobla + 4]], calf_r: [["x", Math.max(0, -Math.cos(p)) * dobla + 4]], upperarm_l: [["z", -36], ["x", s(p) * a]], upperarm_r: [["z", 36], ["x", -s(p) * a]], lowerarm_l: codo, lowerarm_r: codo, spine_01: [["x", corre ? 12 : 3], ["y", s(p) * 5]] };
}
const EJE = { x: new pc.Vec3(1, 0, 0), y: new pc.Vec3(0, 1, 0), z: new pc.Vec3(0, 0, 1) };
const color = (h: string) => new pc.Color().fromString(h);
interface Puesta { cuerpo: pc.Entity; clave: string; dentro?: pc.Entity; huesos?: Map<string, { e: pc.Entity; local: pc.Quat; mundo: pc.Quat; pos: pc.Vec3 }>; clips?: string[] }

export class Visor {
  readonly app: pc.Application; private camara: pc.Entity; private piezas = new Map<string, Puesta>(); private luces: pc.Entity[] = []; private cargas = new Map<string, Promise<pc.Asset>>();
  private mira = new pc.Vec3(0, 0.8, 0); private giro = { yaw: 30, pitch: 14, lejos: 4 }; private mide: ResizeObserver; private roto = false; private reloj = 0; private vivo: Personaje | null = null;
  constructor(readonly tela: HTMLCanvasElement, private o: { camara?: (pos: Vec, mira: Vec) => void; pieza?: () => string | null; mueve?: (id: string, pos: Vec, fin: boolean) => void; falla?: () => void; clips?: (c: string[]) => void }) {
    this.app = new pc.Application(tela, { graphicsDeviceOptions: { antialias: true, alpha: false } }); this.app.setCanvasFillMode(pc.FILLMODE_NONE); this.app.setCanvasResolution(pc.RESOLUTION_FIXED, 2, 2);
    this.app.scene.ambientLight = new pc.Color(0.5, 0.48, 0.55); this.camara = new pc.Entity("camara"); this.camara.addComponent("camera", { clearColor: color("#eee9f5"), fov: 45, nearClip: 0.05, farClip: 500 }); this.app.root.addChild(this.camara);
    this.mide = new ResizeObserver(([x]) => { const r = Math.min(2, devicePixelRatio || 1), w = Math.round((x?.contentRect.width ?? 0) * r), h = Math.round((x?.contentRect.height ?? 0) * r); if (w > 1 && h > 1) this.app.setCanvasResolution(pc.RESOLUTION_FIXED, w, h); }); this.mide.observe(tela);
    this.app.on("update", (dt: number) => { this.reloj += dt; if (this.vivo) this.anima(); this.coloca(); }); this.app.start(); this.gestos();
  }
  cierra() { this.roto = true; this.mide.disconnect(); this.app.destroy(); }
  private coloca() { const { yaw, pitch, lejos } = this.giro, a = yaw * pc.math.DEG_TO_RAD, b = pitch * pc.math.DEG_TO_RAD, m = this.mira; this.camara.setPosition(m.x + Math.sin(a) * Math.cos(b) * lejos, m.y + Math.sin(b) * lejos, m.z + Math.cos(a) * Math.cos(b) * lejos); this.camara.lookAt(m); }
  private pon(pos: Vec, mira: Vec) { const [x, y, z] = [pos[0] - mira[0], pos[1] - mira[1], pos[2] - mira[2]], l = Math.max(0.2, Math.hypot(x, y, z)); this.mira.set(...mira); this.giro = { yaw: Math.atan2(x, z) * pc.math.RAD_TO_DEG, pitch: Math.asin(y / l) * pc.math.RAD_TO_DEG, lejos: l }; }
  private gestos() {
    const dedos = new Map<number, { x: number; y: number }>(), t = this.tela; let tocado = false, pellizco = 0, coge: { id: string; de: pc.Vec3; desde: pc.Vec3 } | null = null;
    const suelo = (ev: PointerEvent, alto: number) => { const r = t.getBoundingClientRect(), c = this.camara.camera!, a = c.screenToWorld(ev.clientX - r.x, ev.clientY - r.y, 0.1), b = c.screenToWorld(ev.clientX - r.x, ev.clientY - r.y, 100), k = (alto - a.y) / (b.y - a.y); return Number.isFinite(k) && k > 0 && k < 1 ? new pc.Vec3().lerp(a, b, k) : null; };
    t.addEventListener("pointerdown", (ev) => { t.setPointerCapture(ev.pointerId); dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); tocado = false; pellizco = 0; const id = this.o.pieza?.(), p = id ? this.piezas.get(id) : null, en = p ? suelo(ev, p.cuerpo.getPosition().y) : null; coge = id && p && en && dedos.size === 1 ? { id, de: en, desde: p.cuerpo.getPosition().clone() } : null; });
    t.addEventListener("pointermove", (ev) => {
      const d = dedos.get(ev.pointerId); if (!d) return; const dx = ev.clientX - d.x, dy = ev.clientY - d.y; d.x = ev.clientX; d.y = ev.clientY; if (dx || dy) tocado = true;
      if (coge && dedos.size === 1) { const en = suelo(ev, coge.desde.y); if (en) { const p = this.piezas.get(coge.id); p?.cuerpo.setPosition(coge.desde.x + en.x - coge.de.x, coge.desde.y, coge.desde.z + en.z - coge.de.z); } return; }
      if (dedos.size === 2) { const [a, b] = [...dedos.values()], l = Math.hypot(a!.x - b!.x, a!.y - b!.y); if (pellizco) this.giro.lejos = Math.max(0.4, Math.min(80, this.giro.lejos * pellizco / l)); pellizco = l; this.mira.y = Math.max(-5, Math.min(20, this.mira.y + dy * this.giro.lejos * 0.0012)); return; }
      this.giro.yaw -= dx * 0.4; this.giro.pitch = Math.max(-20, Math.min(88, this.giro.pitch + dy * 0.3));
    });
    const fin = (ev: PointerEvent) => { if (!dedos.delete(ev.pointerId) || dedos.size || !tocado) return; if (coge) { const p = this.piezas.get(coge.id)?.cuerpo.getPosition(); if (p) this.o.mueve?.(coge.id, [red(p.x), red(p.y), red(p.z)], true); coge = null; return; } const c = this.camara.getPosition(), m = this.mira; this.o.camara?.([red(c.x), red(c.y), red(c.z)], [red(m.x), red(m.y), red(m.z)]); };
    t.addEventListener("pointerup", fin); t.addEventListener("pointercancel", fin); t.addEventListener("wheel", (ev) => { ev.preventDefault(); this.giro.lejos = Math.max(0.4, Math.min(80, this.giro.lejos * (1 + ev.deltaY * 0.001))); }, { passive: false });
  }
  private modelo(id: string) { let v = this.cargas.get(id); if (!v) this.cargas.set(id, v = baja(id).then((b) => b.arrayBuffer()).then((contents) => new Promise<pc.Asset>((bien, mal) => { const a = new pc.Asset(id, "container", { url: `${id}.glb`, filename: "modelo.glb", contents } as never); a.once("load", () => bien(a)); a.once("error", mal); this.app.assets.add(a); this.app.assets.load(a); }))); return v; }
  private material(hex: string) { const m = new pc.StandardMaterial(); m.diffuse = color(hex); m.gloss = 0.35; m.update(); return m; }
  escena(d: Escena, mueveCamara: boolean) {
    this.camara.camera!.clearColor = color(d.fondo); this.camara.camera!.fov = d.camara.angulo; if (mueveCamara) this.pon(d.camara.pos, d.camara.mira);
    for (const l of this.luces) l.destroy(); this.luces = d.luces.map((l) => { const e = new pc.Entity("luz"); e.addComponent("light", l.tipo === "sol" ? { type: "directional", color: color(l.color), intensity: l.fuerza, castShadows: true, shadowDistance: 30, shadowResolution: 1024, shadowBias: 0.2, normalOffsetBias: 0.05 } : { type: "omni", color: color(l.color), intensity: l.fuerza * 1.5, range: 14 }); e.setPosition(...l.pos); if (l.tipo === "sol") { e.lookAt(0, 0, 0); e.rotateLocal(90, 0, 0); } this.app.root.addChild(e); return e; });
    for (const [id, p] of this.piezas) if (!d.piezas.some((x) => x.id === id)) { p.cuerpo.destroy(); this.piezas.delete(id); }
    for (const x of d.piezas) this.pieza(x);
  }
  private pieza(x: Pieza3D) {
    const clave = `${x.medio}/${x.forma}/${x.color}`; let p = this.piezas.get(x.id);
    if (p?.clave !== clave) {
      p?.cuerpo.destroy(); p = { cuerpo: new pc.Entity(x.id), clave }; this.piezas.set(x.id, p); this.app.root.addChild(p.cuerpo); const mio = p;
      if (x.forma) { const e = new pc.Entity(); e.addComponent("render", { type: ({ cubo: "box", esfera: "sphere", cilindro: "cylinder", suelo: "plane" } as const)[x.forma], material: this.material(x.color), castShadows: x.forma !== "suelo" }); p.cuerpo.addChild(e); }
      else if (x.medio) void this.modelo(x.medio).then((a) => { if (this.roto || this.piezas.get(x.id) !== mio) return; mio.cuerpo.addChild((a.resource as pc.ContainerResource).instantiateRenderEntity({ castShadows: true })); }, () => { if (!this.roto) this.o.falla?.(); });
    }
    p.cuerpo.setPosition(...x.pos); p.cuerpo.setEulerAngles(...x.giro); p.cuerpo.setLocalScale(...x.escala);
  }
  // ───────── muñecos ─────────
  async muneco(d: Personaje) {
    if (!this.luces.length) this.escena({ piezas: [{ id: "suelo", nombre: "", medio: null, forma: "suelo", color: "#d9d2e3", pos: [0, 0, 0], giro: [0, 0, 0], escala: [6, 1, 6] }], luces: [{ id: "s", tipo: "sol", pos: [2, 5, 4], color: "#ffffff", fuerza: 1.1 }], camara: { pos: [1.4, 1.5, 3.6], mira: [0, 0.9, 0], angulo: 40 }, fondo: "#eee9f5" }, true);
    let p = this.piezas.get("yo"); if (!d.medio) { p?.cuerpo.destroy(); this.piezas.delete("yo"); this.vivo = null; return; }
    if (p?.clave !== d.medio) {
      p?.cuerpo.destroy(); const nuevo: Puesta = p = { cuerpo: new pc.Entity("yo"), clave: d.medio }; this.piezas.set("yo", p); this.app.root.addChild(p.cuerpo); this.vivo = null;
      let a: pc.Asset; try { a = await this.modelo(d.medio); } catch { if (!this.roto) this.o.falla?.(); return; } if (this.roto || this.piezas.get("yo") !== nuevo) return;
      const r = a.resource as pc.ContainerResource & { animations?: pc.Asset[] }, e = r.instantiateRenderEntity({ castShadows: true }); p.dentro = e; p.cuerpo.addChild(e); e.syncHierarchy(); p.huesos = new Map();
      e.forEach((n) => { if (n instanceof pc.Entity && !p!.huesos!.has(n.name)) p!.huesos!.set(n.name, { e: n, local: n.getLocalRotation().clone(), mundo: n.getRotation().clone(), pos: n.getPosition().clone() }); });
      for (const c of e.findComponents("render") as pc.RenderComponent[]) for (const m of c.meshInstances) if (m.material) m.material = m.material.clone();
      const clips = (r.animations ?? []).map((x) => x.resource as pc.AnimTrack); p.clips = clips.map((c) => c.name); if (clips.length) { e.addComponent("anim", { activate: true, speed: 1 }); for (const c of clips) e.anim!.assignAnimation(c.name.replace(/\W/g, "_"), c); }
    }
    const listo = this.piezas.get("yo")!; if (!listo.dentro) return; this.o.clips?.(listo.clips ?? []); this.vivo = d;
    for (const c of listo.dentro.findComponents("render") as pc.RenderComponent[]) for (const m of c.meshInstances) { const v = m.material as pc.StandardMaterial, parte = v.name.replace(/\.\d+$/, "") as Parte, hex = d.colores[parte]; if (hex && v.diffuse) { v.diffuse = color(hex); v.update(); } }
    const an = listo.dentro.anim; if (an) { if (d.clip && listo.clips!.includes(d.clip)) { an.playing = true; an.baseLayer?.transition(d.clip.replace(/\W/g, "_"), 0.2); } else { an.playing = false; for (const h of listo.huesos!.values()) h.e.setLocalRotation(h.local); } }
  }
  get conHuesos() { return Boolean(this.piezas.get("yo")?.huesos?.has("upperarm_l")); }
  private anima() {
    const p = this.piezas.get("yo"), d = this.vivo; if (!p?.huesos || !d || !p.dentro) return; const h = p.huesos, m = new pc.Quat(), g = new pc.Quat(), inv = new pc.Quat(), pon = (n: string, k: number) => h.get(n)?.e.setLocalScale(k, k, k), { cabeza, brazos, piernas, tronco } = d.proporciones;
    pon("Head", cabeza); pon("spine_01", tronco); pon("neck_01", 1 / tronco); for (const l of "lr") { pon(`clavicle_${l}`, 1 / tronco); pon(`upperarm_${l}`, brazos); pon(`thigh_${l}`, piernas); }
    if (!d.clip) { const pose = postura(d.movimiento, this.reloj); for (const [n, x] of h) { const giros = pose[n]; if (!giros) { if (n in QUIETOS) x.e.setLocalRotation(x.local); continue; } m.set(0, 0, 0, 1); for (const [eje, grados] of giros) m.mul2(g.setFromAxisAngle(EJE[eje], grados), m); inv.copy(x.mundo).invert(); g.copy(x.local).mul(inv).mul(m).mul(x.mundo); x.e.setLocalRotation(g); } }
    // El pie más bajo pisa siempre el suelo.
    const pies = ["ball_l", "ball_r"].map((n) => h.get(n)).filter((x) => x !== undefined); if (pies.length) { p.dentro.setLocalPosition(0, 0, 0); const base = Math.min(...pies.map((x) => x.pos.y)); p.dentro.setLocalPosition(0, d.movimiento === "sentado" && !d.clip ? base - Math.min(...pies.map((x) => x.e.getPosition().y)) : base * piernas - Math.min(...pies.map((x) => x.e.getPosition().y)), 0); }
  }
}
const QUIETOS = Object.fromEntries(["upperarm_l", "upperarm_r", "lowerarm_l", "lowerarm_r", "thigh_l", "thigh_r", "calf_l", "calf_r", "spine_01", "spine_03", "Head"].map((n) => [n, 1]));
const red = (v: number) => Math.round(v * 1000) / 1000;
