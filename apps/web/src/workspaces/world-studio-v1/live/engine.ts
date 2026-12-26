// MUNDO_3D_V1 - el motor: pinta el mundo guardado con PlayCanvas y convierte dedos en cambios del documento.
import * as pc from "playcanvas";
import { MeshoptDecoder } from "meshoptimizer/decoder";
import type { CameraState, SceneSettings, StudioMode, ToolId } from "../contracts";
import { partOf, readFile } from "./catalog";
import { cellAt, GROUND, GROUND_CELL, GROUND_N, heightAt, inside, PERSON, type WorldPiece, type WorldStore, WORLD_SIZE } from "./doc";
import { type Doll, dollKey, makeDoll } from "./doll";
import { applyLook, groundColor } from "./looks";

const half = WORLD_SIZE / 2, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), rad = Math.PI / 180;
export interface View { mode: StudioMode; tool: ToolId | null; selected: string | null; settings: SceneSettings; camera: CameraState }
export interface Hooks { select(id: string | null): void; camera(next: CameraState): void; frame(): void; said(id: string, text: string): void; problem(text: string): void; drive(on: boolean): void }
interface Model { asset: pc.Asset; size: pc.Vec3; center: pc.Vec3; floor: number; clips: { idle?: pc.AnimTrack } }
interface Shown {
  piece: WorldPiece; entity: pc.Entity; body: pc.Entity | null; doll?: Doll; size: pc.Vec3; center: pc.Vec3; lookKey: string; own: pc.Material[]; asset: string;
  /** Solo mientras se juega: dónde está de verdad y qué quiere hacer. Al volver a construir se olvida. */
  live: { x: number; z: number; ry: number; tx: number; tz: number; wait: number; walk: number; hello: number };
}
let decoder: Promise<unknown> | null = null;

export class Engine {
  readonly app: pc.Application; private readonly eye: pc.Entity; private readonly sun: pc.Entity;
  private readonly shown = new Map<string, Shown>(); private readonly models = new Map<string, Promise<Model>>();
  private readonly ring: pc.Entity; private ground: pc.Entity | null = null; private groundMesh: pc.Mesh | null = null; private groundFor: unknown = null; private readonly sea: pc.Entity;
  private readonly ghost: pc.StandardMaterial; private readonly farMaterial = new pc.StandardMaterial();
  private view: View; private yaw = 35; private pitch = 38; private target = new pc.Vec3(); private distance = 46; private aim = { x: 0, z: 0, distance: 46, pitch: 38 };
  private hero: { id: string | null; y: number; vy: number; used: number; car: string | null; speed: number; mine?: Shown } = { id: null, y: 0, vy: 0, used: 0, car: null, speed: 0 };
  private time = 0; private wake = 3; private dead = false; private readonly unsubscribe: () => void; private readonly resize: ResizeObserver;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly store: WorldStore, view: View, private readonly hooks: Hooks) {
    this.view = view;
    this.app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, powerPreference: "high-performance" } });
    const { app } = this;
    // Las entidades necesitan la aplicación ya creada.
    this.eye = new pc.Entity("camara", app); this.sun = new pc.Entity("sol", app); this.ring = new pc.Entity("marca", app); this.sea = new pc.Entity("lejos", app);
    app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.75 : 2);
    app.setCanvasFillMode(pc.FILLMODE_NONE); app.setCanvasResolution(pc.RESOLUTION_AUTO);
    this.eye.addComponent("camera", { fov: 42, nearClip: 0.3, farClip: 320, clearColor: new pc.Color(0.62, 0.82, 0.96) }); app.root.addChild(this.eye);
    this.sun.addComponent("light", { type: "directional", castShadows: true, shadowDistance: 75, shadowResolution: 1536, shadowBias: 0.25, normalOffsetBias: 0.08, shadowType: pc.SHADOW_PCF3_32F, intensity: 1.4 }); app.root.addChild(this.sun);
    // Una luz suave desde la cámara: las caras nunca quedan a oscuras.
    const soft = new pc.Entity("relleno", app); soft.addComponent("light", { type: "directional", castShadows: false, intensity: 0.45 }); soft.setLocalEulerAngles(80, 0, 0); this.eye.addChild(soft);
    this.ghost = new pc.StandardMaterial(); this.ghost.diffuse.set(1, 1, 1); this.ghost.opacity = 0.35; this.ghost.blendType = pc.BLEND_NORMAL; this.ghost.update();
    const violet = new pc.StandardMaterial(); violet.useLighting = false; violet.useFog = false; violet.diffuse.set(0, 0, 0); violet.emissive.fromString("#7a3fd0"); violet.opacity = 0.6; violet.blendType = pc.BLEND_NORMAL; violet.depthWrite = false; violet.update();
    this.ring.addComponent("render", { type: "cylinder", material: violet, castShadows: false }); this.ring.enabled = false; app.root.addChild(this.ring);
    this.sea.addComponent("render", { type: "plane", material: this.farMaterial, castShadows: false }); this.sea.setLocalScale(700, 1, 700); this.sea.setPosition(0, -0.36, 0); app.root.addChild(this.sea);
    app.autoRender = false; app.on("update", this.update, this); app.start();
    this.resize = new ResizeObserver(() => { const { clientWidth: w, clientHeight: h } = canvas.parentElement!; if (w && h) { app.resizeCanvas(w, h); this.poke(); } }); this.resize.observe(canvas.parentElement!);
    this.unsubscribe = store.subscribe(() => this.sync()); this.sync(); this.look(view, true);
  }
  /** Solo se pinta cuando algo cambia: el móvil no se calienta mientras se piensa. */
  poke() { this.wake = 3; }
  destroy() { this.dead = true; this.unsubscribe(); this.resize.disconnect(); for (const s of this.shown.values()) this.drop(s); this.app.destroy(); }

  // ───────── Lo que manda la pantalla ─────────
  look(view: View, now = false) {
    const before = this.view; this.view = view;
    if (view.mode !== before.mode) view.mode === "jugador" ? this.play() : this.build();
    const c = view.camera;
    if (view.mode === "editor" && (now || c !== before.camera || view.mode !== before.mode)) {
      if (!this.sent || c.x !== this.sent.x || c.y !== this.sent.y || c.zoom !== this.sent.zoom || c.view !== this.sent.view) {
        this.aim.x = clamp((c.x - 0.5) * WORLD_SIZE, -half, half); this.aim.z = clamp((c.y - 0.5) * WORLD_SIZE, -half, half); this.aim.distance = 62 / c.zoom;
        if (now || c.view !== before.camera.view) this.aim.pitch = c.view === "superior" ? 88 : c.view === "perspectiva" ? 52 : c.view === "libre" ? 20 : 38;
      }
      if (now) { this.target.set(this.aim.x, 0, this.aim.z); this.distance = this.aim.distance; this.pitch = this.aim.pitch; }
    }
    this.light(view.settings); this.poke();
  }
  private sent: CameraState | null = null;
  private tell() { const next = { ...this.view.camera, x: this.aim.x / WORLD_SIZE + 0.5, y: this.aim.z / WORLD_SIZE + 0.5, zoom: 62 / this.aim.distance }; this.sent = next; this.hooks.camera(next); }
  private light(s: SceneSettings) {
    const h = s.hour, day = clamp(Math.sin(((h - 5.5) / 15) * Math.PI), 0, 1), low = clamp(1 - day * 1.7, 0, 1), night = h < 6 || h >= 21 ? 1 : 0, gloom = s.weather === "Sol" ? 1 : s.weather === "Niebla" ? 0.72 : 0.6, k = 0.45 + s.light / 127;
    const light = this.sun.light!; light.intensity = (night ? 0.3 : 0.3 + day * 0.7) * gloom * k; light.color = night ? new pc.Color(0.6, 0.7, 1) : new pc.Color(1, 1 - low * 0.28, 0.95 - low * 0.5);
    this.sun.setEulerAngles(night ? 40 : 60 - day * 28, ((h - 12) / 12) * 100 + 70, 0);
    const sky = night ? new pc.Color(0.07, 0.09, 0.2) : new pc.Color(0.58 + low * 0.38, 0.8 - low * 0.22, 0.97 - low * 0.42); if (gloom < 1) sky.lerp(sky, new pc.Color(0.74, 0.78, 0.83), night ? 0.2 : 0.75);
    this.eye.camera!.clearColor = sky; const ambient = (night ? 0.3 : 0.46 + day * 0.16) * k; this.app.scene.ambientLight = new pc.Color(ambient * (night ? 0.75 : 1), ambient * (night ? 0.85 : 1), ambient * 1.12);
    const fog = this.app.scene.fog; fog.type = pc.FOG_LINEAR; fog.color.copy(sky); fog.start = s.weather === "Niebla" ? 12 : 90; fog.end = s.weather === "Niebla" ? 75 : 230;
  }

  // ───────── Del documento a la escena ─────────
  private sync() {
    const { doc } = this.store;
    if (this.groundFor !== doc.ground) { this.groundFor = doc.ground; this.makeGround(); for (const s of this.shown.values()) this.put(s); }
    const seen = new Set<string>();
    for (const piece of doc.pieces) { seen.add(piece.id); this.show(piece); }
    for (const [id, s] of this.shown) if (!seen.has(id)) { this.drop(s); this.shown.delete(id); }
    this.poke();
  }
  private drop(s: Shown) { s.doll?.destroy(); s.entity.destroy(); for (const m of s.own) m.destroy(); }
  private show(piece: WorldPiece) {
    let s = this.shown.get(piece.id);
    if (s?.piece === piece) return;
    const doll = piece.asset === PERSON;
    if (s && (s.asset !== piece.asset || (doll && s.doll?.key !== dollKey(piece.who!)))) { this.drop(s); this.shown.delete(piece.id); s = undefined; }
    if (!s) {
      const entity = new pc.Entity(piece.id); this.app.root.addChild(entity);
      s = { piece, entity, body: null, size: new pc.Vec3(1, 1, 1), center: new pc.Vec3(0, 0.5, 0), lookKey: "", own: [], asset: piece.asset, live: { x: piece.x, z: piece.z, ry: piece.ry, tx: piece.x, tz: piece.z, wait: 0, walk: 0, hello: 0 } };
      this.shown.set(piece.id, s);
      if (doll && piece.who) { s.doll = makeDoll(this.app, piece.who); entity.addChild(s.doll.root); s.body = s.doll.root; s.size.set(0.9, 1.85, 0.6); s.center.set(0, 0.92, 0); s.doll.pose(0, 0, piece.who.animation, false); }
      else void this.fill(s);
    }
    s.piece = piece; this.put(s); this.dress(s);
  }
  private async fill(s: Shown) {
    const box = new pc.Entity(); box.addComponent("render", { type: "box", material: this.ghost, castShadows: false }); box.setLocalScale(2, 2, 2); box.setLocalPosition(0, 1, 0); s.entity.addChild(box);
    try {
      const model = await this.model(s.asset); if (this.dead || this.shown.get(s.piece.id) !== s) return;
      // El modelo trae su propia posición (viene comprimido): se mueve lo de fuera.
      const inner = (model.asset.resource as pc.ContainerResource).instantiateRenderEntity({ castShadows: true }), body = new pc.Entity("modelo"); body.addChild(inner); box.destroy(); s.entity.addChild(body); s.body = body; s.size.copy(model.size); s.center.copy(model.center);
      // Las calles van a ras de suelo; lo demás, apoyado.
      const road = partOf(s.asset)?.category === "Terrenos" && model.size.y < 1.2; body.setLocalPosition(0, road ? 0.07 - (model.floor + model.size.y) : -model.floor, 0); s.center.y = road ? 0 : model.size.y / 2;
      if (model.clips.idle) { inner.addComponent("anim", { activate: true }); inner.anim!.assignAnimation("Quieto", model.clips.idle); }
      s.lookKey = ""; this.put(s); this.dress(s); this.poke();
    } catch (error) { if (!this.dead) { this.hooks.problem(`${s.piece.name}: ${error instanceof Error ? error.message : "no se ha podido cargar"}`); this.poke(); } }
  }
  private model(id: string): Promise<Model> {
    let saved = this.models.get(id);
    if (!saved) {
      saved = (async () => {
        const part = partOf(id); if (!part?.url) throw new Error("esta pieza no está a mano ahora");
        decoder ??= MeshoptDecoder.ready.then(() => pc.meshoptInitialize({ decoder: MeshoptDecoder })); await decoder;
        const contents = await readFile(part.url, part.private); if (this.dead) throw new Error("cerrado");
        const asset = await new Promise<pc.Asset>((done, fail) => { const a = new pc.Asset(id, "container", { url: `${id}.glb`, filename: "pieza.glb", contents }); a.once("load", () => done(a)); a.once("error", (e: unknown) => fail(new Error(String(e)))); this.app.assets.add(a); this.app.assets.load(a); });
        const container = asset.resource as pc.ContainerResource & { animations?: pc.Asset[] }, probe = container.instantiateRenderEntity(); this.app.root.addChild(probe); probe.syncHierarchy();
        const box = new pc.BoundingBox(); let first = true;
        for (const r of probe.findComponents("render") as pc.RenderComponent[]) for (const m of r.meshInstances) { if (first) { box.copy(m.aabb); first = false; } else box.add(m.aabb); }
        probe.destroy(); const lo = box.getMin();
        const clip = container.animations?.map((x) => x.resource as pc.AnimTrack).find((x) => /idle/i.test(x.name));
        return { asset, size: box.halfExtents.clone().mulScalar(2), center: box.center.clone(), floor: lo.y, clips: clip ? { idle: clip } : {} };
      })();
      saved.catch(() => this.models.delete(id)); this.models.set(id, saved);
    }
    return saved;
  }
  /** Una pieza que no cargó vuelve a intentarlo: el catálogo del servidor puede llegar después. */
  retry() { for (const s of this.shown.values()) if (!s.body && partOf(s.asset)?.url) { for (const c of [...s.entity.children]) c.destroy(); void this.fill(s); } }
  private put(s: Shown) {
    if (this.view.mode === "jugador") return;
    const p = s.piece; Object.assign(s.live, { x: p.x, z: p.z, ry: p.ry });
    s.entity.setPosition(p.x, heightAt(this.store.doc.ground.heights, p.x, p.z), p.z); s.entity.setEulerAngles(0, p.ry, 0); s.entity.setLocalScale(p.s, p.s, p.s);
  }
  private dress(s: Shown) {
    const key = JSON.stringify(s.piece.look ?? null); if (!s.body || s.doll || key === s.lookKey) return;
    if (s.lookKey && s.lookKey !== "null") { // Se parte siempre del modelo limpio.
      s.lookKey = ""; s.body.destroy(); s.body = null; for (const m of s.own) m.destroy(); s.own = []; void this.fill(s); return;
    }
    s.lookKey = key; s.entity.syncHierarchy(); if (s.piece.look && Object.keys(s.piece.look).length) s.own = applyLook(this.app.graphicsDevice, s.body, s.piece.look);
  }
  private makeGround() {
    const { cells, heights, look } = this.store.doc.ground, base = new pc.Color().fromString(groundColor(look)), n = GROUND_N, stride = n + 1;
    const tone: Record<string, pc.Color> = { h: base, a: new pc.Color().fromString("#46a5e0"), c: new pc.Color().fromString("#dcb98a"), s: new pc.Color().fromString("#e9d197"), p: new pc.Color().fromString("#a4a8b2") };
    const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
    const y = (i: number, j: number) => { let h = (heights.charCodeAt(j * stride + i) - 97) * 0.5; if (i > 0 && j > 0 && i < n && j < n && cells[j * n + i] === "a" && cells[j * n + i - 1] === "a" && cells[(j - 1) * n + i] === "a" && cells[(j - 1) * n + i - 1] === "a") h -= 0.28; return h; };
    const u = new pc.Vec3(), v = new pc.Vec3(), w = new pc.Vec3();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x0 = i * GROUND_CELL - half, z0 = j * GROUND_CELL - half, x1 = x0 + GROUND_CELL, z1 = z0 + GROUND_CELL, a = y(i, j), b = y(i + 1, j), c = y(i + 1, j + 1), d = y(i, j + 1), k = pos.length / 3, kind = cells[j * n + i]!;
      u.set(GROUND_CELL, c - a, GROUND_CELL); v.set(-GROUND_CELL, d - b, GROUND_CELL); w.cross(v, u).normalize();
      pos.push(x0, a, z0, x1, b, z0, x1, c, z1, x0, d, z1); for (let q = 0; q < 4; q++) nor.push(w.x, w.y, w.z); idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
      const t = tone[kind]!, lin = (v: number) => clamp(v * speck, 0, 1) ** 2.2, speck = 1 + (((i * 73 + j * 151) % 11) - 5) * (kind === "a" ? 0.004 : 0.009);
      for (let q = 0; q < 4; q++) col.push(lin(t.r), lin(t.g), lin(t.b), 1);
    }
    const mesh = this.groundMesh ?? new pc.Mesh(this.app.graphicsDevice); mesh.clear(true, false); mesh.setPositions(pos); mesh.setNormals(nor); mesh.setColors(col); mesh.setIndices(idx); mesh.update(pc.PRIMITIVE_TRIANGLES); this.groundMesh = mesh;
    if (!this.ground) { const m = new pc.StandardMaterial(); m.diffuseVertexColor = true; m.gloss = 0.1; m.update(); this.ground = new pc.Entity(GROUND); this.ground.addComponent("render", { meshInstances: [new pc.MeshInstance(mesh, m)], castShadows: true }); this.app.root.addChild(this.ground); }
    this.farMaterial.diffuse.copy(base); this.farMaterial.gloss = 0.1; this.farMaterial.update();
  }

  // ───────── Tocar ─────────
  private ray(px: number, py: number) { const cam = this.eye.camera!, o = cam.screenToWorld(px, py, cam.nearClip), d = cam.screenToWorld(px, py, cam.farClip).sub(o).normalize(); return { o, d }; }
  floorAt(px: number, py: number): { x: number; z: number; t: number } | null {
    const { o, d } = this.ray(px, py), h = this.store.doc.ground.heights; let last = 0;
    for (let t = 1; t < 300; t += 0.8) {
      const x = o.x + d.x * t, z = o.z + d.z * t;
      if (o.y + d.y * t <= (Math.abs(x) < half && Math.abs(z) < half ? heightAt(h, x, z) : 0)) { let a = last, b = t; for (let i = 0; i < 10; i++) { const m = (a + b) / 2, mx = o.x + d.x * m, mz = o.z + d.z * m; if (o.y + d.y * m <= heightAt(h, mx, mz)) b = m; else a = m; } return { x: o.x + d.x * b, z: o.z + d.z * b, t: b }; }
      last = t;
    }
    return null;
  }
  pieceAt(px: number, py: number): string | null {
    const { o, d } = this.ray(px, py), floor = this.floorAt(px, py); let best: string | null = null, near = floor ? floor.t + 0.6 : Infinity;
    for (const [id, s] of this.shown) {
      const p = s.entity.getPosition(), k = s.entity.getLocalScale().x || 1, ang = s.live.ry * rad, c2 = Math.cos(ang), s2 = Math.sin(ang), local = (x: number, z: number) => [(x * c2 - z * s2) / k, (x * s2 + z * c2) / k] as const;
      const [ox, oz] = local(o.x - p.x, o.z - p.z), [dx, dz] = local(d.x, d.z), oy = (o.y - p.y) / k, dy = d.y / k, pad = s.doll ? 0.35 : 0.15;
      let lo = 0, hi = Infinity;
      for (const [q, w, c, size] of [[ox, dx, s.center.x, s.size.x], [oy, dy, s.center.y, s.size.y], [oz, dz, s.center.z, s.size.z]] as const) { const a1 = (c - size / 2 - pad - q) / w, b1 = (c + size / 2 + pad - q) / w; lo = Math.max(lo, Math.min(a1, b1)); hi = Math.min(hi, Math.max(a1, b1)); }
      if (lo <= hi && lo < near) { near = lo; best = id; }
    }
    return best;
  }
  /** Gira la cámara con un dedo, o la desplaza según la vista elegida. */
  drag(dx: number, dy: number, fingers: number) {
    const view = this.view.camera.view, playing = this.view.mode === "jugador";
    if (playing || (fingers === 1 && (view === "orbital" || view === "libre"))) { this.yaw -= dx * 0.32; this.aim.pitch = clamp(this.aim.pitch + dy * 0.22, view === "libre" || playing ? 6 : 14, 86); this.pitch = this.aim.pitch; }
    else { const k = (this.distance * 0.75) / this.canvas.clientHeight, a = this.yaw * rad, fwd = dy * k / Math.max(0.35, Math.sin(this.pitch * rad)), side = -dx * k; this.aim.x = clamp(this.aim.x + Math.cos(a) * side - Math.sin(a) * fwd, -half, half); this.aim.z = clamp(this.aim.z - Math.sin(a) * side - Math.cos(a) * fwd, -half, half); this.target.x = this.aim.x; this.target.z = this.aim.z; }
    this.poke();
  }
  pinch(k: number, turn: number) { this.aim.distance = clamp(this.aim.distance / k, 9, 95); this.distance = this.aim.distance; this.yaw += turn; this.poke(); }
  dragged() { if (this.view.mode === "editor") this.tell(); }
  get center() { return { x: this.aim.x, z: this.aim.z }; }
  /** Punto de la pantalla donde queda la cabeza de una pieza. */
  above(id: string): { x: number; y: number; behind: boolean } | null {
    const s = this.shown.get(id); if (!s) return null; const p = s.entity.getPosition().clone(); p.y += (s.center.y + s.size.y / 2) * s.piece.s + 0.15; const q = this.eye.camera!.worldToScreen(p); return { x: q.x, y: q.y, behind: q.z < 0 };
  }
  picture(): string { this.app.render(); return this.canvas.toDataURL("image/webp", 0.8); }

  // ───────── Jugar ─────────
  private play() {
    const people = this.store.doc.pieces.filter((p) => p.who), me = people.find((p) => p.who!.brain.kind === "jugador") ?? people[0];
    this.hero = { id: me?.id ?? null, y: 0, vy: 0, used: this.store.use, car: null, speed: 0 };
    if (me) { const s = this.shown.get(me.id)!; this.yaw = s.live.ry + 180; this.hero.y = heightAt(this.store.doc.ground.heights, me.x, me.z); }
    this.aim.pitch = 20; for (const s of this.shown.values()) Object.assign(s.live, { tx: s.live.x, tz: s.live.z, wait: Math.random() * 3, hello: 0, walk: 0 });
  }
  private build() { this.store.push.x = this.store.push.y = 0; this.hero.car = null; this.hooks.drive(false); this.aim.pitch = this.view.camera.view === "superior" ? 88 : 38; for (const s of this.shown.values()) { s.entity.enabled = true; this.put(s); } }
  /** Separa un círculo de todo lo sólido. Devuelve dónde se puede estar. */
  private solid(x: number, z: number, r: number, skip: (string | null)[]): { x: number; z: number } {
    for (const [id, s] of this.shown) {
      if (skip.includes(id) || !s.body || s.size.y * s.piece.s < 0.45 || partOf(s.asset)?.category === "Terrenos") continue;
      const k = s.piece.s, a = s.live.ry * rad, cos = Math.cos(a), sin = Math.sin(a), rx = x - s.live.x, rz = z - s.live.z; if (Math.hypot(rx, rz) > (s.size.x + s.size.z) * k + r) continue;
      // Los árboles se rodean por el tronco, no por la copa.
      const thin = s.piece.kind === "naturaleza" && s.size.y > 3 && s.size.x < 6 ? 0.18 : 1;
      const lx = rx * cos - rz * sin - s.center.x * k, lz = rx * sin + rz * cos - s.center.z * k, hx = (s.size.x * k * thin) / 2, hz = (s.size.z * k * thin) / 2, cx = clamp(lx, -hx, hx), cz = clamp(lz, -hz, hz); let ex = lx - cx, ez = lz - cz; const d = Math.hypot(ex, ez);
      if (d >= r) continue;
      let nx: number, nz: number;
      if (d > 1e-4) { ex /= d; ez /= d; nx = cx + ex * r; nz = cz + ez * r; } else if (hx - Math.abs(lx) < hz - Math.abs(lz)) { nx = Math.sign(lx || 1) * (hx + r); nz = lz; } else { nx = lx; nz = Math.sign(lz || 1) * (hz + r); }
      nx += s.center.x * k; nz += s.center.z * k; x = s.live.x + nx * cos + nz * sin; z = s.live.z - nx * sin + nz * cos;
    }
    return { x: inside(x), z: inside(z) };
  }
  private wet(x: number, z: number) { return cellAt(this.store.doc.ground.cells, x, z) === "a"; }
  private step(s: Shown, dx: number, dz: number, r: number, skip: (string | null)[]): boolean {
    const l = s.live, to = this.solid(l.x + dx, l.z + dz, r, [s.piece.id, ...skip]); if (this.wet(to.x, to.z) && !this.wet(l.x, l.z)) return false;
    const moved = Math.hypot(to.x - l.x, to.z - l.z) > Math.hypot(dx, dz) * 0.2; l.x = to.x; l.z = to.z; return moved;
  }
  private game(dt: number) {
    const { heights } = this.store.doc.ground, push = this.store.push, me = this.hero.id ? this.shown.get(this.hero.id) : undefined, gravity = 6 + this.view.settings.gravity * 0.36, y = (l: { x: number; z: number }) => heightAt(heights, l.x, l.z);
    if (!me) return;
    const use = this.store.use !== this.hero.used; this.hero.used = this.store.use;
    const car = this.hero.car ? this.shown.get(this.hero.car) : undefined;
    if (car) {
      const top = [9, 16, 26][car.piece.speed ?? 1]!, gas = -push.y; this.hero.speed += (gas * top - this.hero.speed) * Math.min(1, dt * (gas ? 1.4 : 2.4));
      car.live.ry -= push.x * dt * 95 * clamp(this.hero.speed / 7, -1, 1); const a = car.live.ry * rad;
      if (Math.abs(this.hero.speed) > 0.1 && !this.step(car, Math.sin(a) * this.hero.speed * dt, Math.cos(a) * this.hero.speed * dt, 1.35, [me.piece.id])) this.hero.speed *= 0.3;
      Object.assign(me.live, { x: car.live.x, z: car.live.z, ry: car.live.ry }); this.yaw += ((((car.live.ry + 180 - this.yaw) % 360) + 540) % 360 - 180) * Math.min(1, dt * 2.6);
      if (use) { const out = this.solid(car.live.x + Math.cos(a) * 2.2, car.live.z - Math.sin(a) * 2.2, 0.5, [me.piece.id]); Object.assign(me.live, out); this.hero.car = null; this.hero.speed = 0; me.entity.enabled = true; this.hero.y = y(me.live); this.hooks.drive(false); }
    } else {
      const force = Math.min(1, Math.hypot(push.x, push.y)); let walk = 0;
      if (force > 0.08) { const a = this.yaw * rad, dx = (push.x * Math.cos(a) + push.y * Math.sin(a)) / 1, dz = (-push.x * Math.sin(a) + push.y * Math.cos(a)) / 1, speed = 6.4 * dt; this.step(me, dx * speed, dz * speed, 0.45, []); me.live.ry = Math.atan2(dx, dz) / rad; walk = force; this.yaw -= push.x * dt * 38; }
      me.live.walk += (walk - me.live.walk) * Math.min(1, dt * 12); const ground = y(me.live);
      if (use) {
        const near = [...this.shown.values()].filter((s) => s !== me && s.body).map((s) => ({ s, d: Math.hypot(s.live.x - me.live.x, s.live.z - me.live.z) - (s.piece.kind === "vehiculo" ? 1.6 : 0) })).sort((p, q) => p.d - q.d), ride = near.find((n) => n.s.piece.kind === "vehiculo" && n.d < 2.2), friend = near.find((n) => n.s.piece.who && n.d < 2.6);
        if (ride) { this.hero.car = ride.s.piece.id; this.hero.speed = 0; me.entity.enabled = false; this.hooks.drive(true); }
        else if (friend) this.greet(friend.s, me, true);
        else if (this.hero.y - ground < 0.05) this.hero.vy = 6.5;
      }
      this.hero.vy -= gravity * dt; this.hero.y += this.hero.vy * dt; if (this.hero.y <= ground) { this.hero.y = ground; this.hero.vy = 0; } else if (this.hero.vy <= 0 && this.hero.y - ground < 0.4) this.hero.y = ground;
    }
    for (const s of this.shown.values()) if (s !== me && s.piece.who) this.neighbour(s, me, dt);
    for (const s of [me, car, ...[...this.shown.values()].filter((x) => x.piece.who && x !== me)]) if (s) { const l = s.live; s.entity.setPosition(l.x, s === me && !car ? this.hero.y : y(l), l.z); s.entity.setEulerAngles(0, l.ry, 0); s.doll?.pose(this.time, l.walk, s.piece.who?.animation ?? "Quieto", s === me && !car && this.hero.y - y(l) > 0.1); }
    const eye = car ?? me; this.target.set(eye.live.x, (car ? y(eye.live) : this.hero.y) + 1.5, eye.live.z); this.distance += ((car ? 11 : 7.5) - this.distance) * Math.min(1, dt * 4); this.pitch += (this.aim.pitch - this.pitch) * Math.min(1, dt * 5);
  }
  private greet(s: Shown, me: Shown, asked = false) {
    if (!asked && this.time - s.live.hello < 25) return; s.live.hello = this.time; s.live.wait = 3; s.live.tx = s.live.x; s.live.tz = s.live.z;
    s.live.ry = Math.atan2(me.live.x - s.live.x, me.live.z - s.live.z) / rad; const you = me.piece.who?.name, who = s.piece.who!, name = who.name || s.piece.name;
    const lines = [`¡Hola${you ? `, ${you}` : ""}! Soy ${name}.`, who.role && who.role !== "Jugador" ? `Aquí me llaman ${who.role.toLocaleLowerCase("es")}.` : "¡Qué sitio más bonito!", who.brain.goals ? `Quiero ${who.brain.goals.replace(/^./, (c) => c.toLocaleLowerCase("es"))}` : "¿Damos una vuelta en coche?"];
    this.hooks.said(s.piece.id, asked ? lines[Math.floor(this.time * 7) % lines.length]! : lines[0]!);
  }
  private neighbour(s: Shown, me: Shown, dt: number) {
    const l = s.live, routine = s.piece.who!.brain.routine, gap = Math.hypot(me.live.x - l.x, me.live.z - l.z); let speed = 0;
    if (gap < 3 && !this.hero.car) this.greet(s, me);
    if (routine === "Sigue al jugador") {
      // Va a tu lado, no delante de la cámara.
      const a = me.live.ry * rad, x = me.live.x + Math.cos(a) * 1.7, z = me.live.z - Math.sin(a) * 1.7, far = Math.hypot(x - l.x, z - l.z);
      if (far > (l.walk > 0.1 ? 0.35 : 1.3)) { l.tx = x; l.tz = z; speed = far > 5 ? 7 : 4.6; } else l.ry = me.live.ry;
    }
    else if (routine === "Atiende un local") { if (gap < 7) l.ry = Math.atan2(me.live.x - l.x, me.live.z - l.z) / rad; }
    else if ((l.wait -= dt) <= 0) { if (Math.hypot(l.tx - l.x, l.tz - l.z) < 0.6) { const range = routine === "Vigila" ? 6 : 13, a = Math.random() * 7, r = Math.random() * range; l.tx = inside(s.piece.x + Math.cos(a) * r); l.tz = inside(s.piece.z + Math.sin(a) * r); l.wait = 1 + Math.random() * 3; } else speed = 1.9; }
    if (speed) { const dx = l.tx - l.x, dz = l.tz - l.z, d = Math.hypot(dx, dz) || 1; if (!this.step(s, (dx / d) * speed * dt, (dz / d) * speed * dt, 0.42, [])) { l.tx = l.x; l.tz = l.z; l.wait = 0.4; } l.ry = Math.atan2(dx, dz) / rad; }
    l.walk += ((speed ? Math.min(1, speed / 4) : 0) - l.walk) * Math.min(1, dt * 8);
  }

  private update(delta: number) {
    const dt = Math.min(delta, 0.05), playing = this.view.mode === "jugador"; this.time += dt;
    if (playing) { this.game(dt); this.poke(); }
    else {
      const k = Math.min(1, dt * 8), dx = this.aim.x - this.target.x, dz = this.aim.z - this.target.z, dd = this.aim.distance - this.distance, dp = this.aim.pitch - this.pitch, ty = heightAt(this.store.doc.ground.heights, this.aim.x, this.aim.z) + 1.5, dy = ty - this.target.y;
      if (Math.abs(dx) + Math.abs(dz) + Math.abs(dd) + Math.abs(dp) + Math.abs(dy) > 0.02) { this.target.x += dx * k; this.target.z += dz * k; this.target.y += dy * k; this.distance += dd * k; this.pitch += dp * k; this.poke(); }
      for (const s of this.shown.values()) if (s.doll && s.piece.who!.animation !== "Quieto") { s.doll.pose(this.time, 0, s.piece.who!.animation, false); this.poke(); }
    }
    if (this.wake <= 0) return; this.wake -= 1;
    const p = this.pitch * rad, a = this.yaw * rad, flat = Math.cos(p) * this.distance, x = this.target.x + Math.sin(a) * flat, z = this.target.z + Math.cos(a) * flat, y = Math.max(this.target.y + Math.sin(p) * this.distance, heightAt(this.store.doc.ground.heights, x, z) + 0.7);
    this.eye.setPosition(x, y, z); this.eye.lookAt(this.target.x, this.target.y, this.target.z);
    const s = !playing && this.view.selected ? this.shown.get(this.view.selected) : undefined; this.ring.enabled = Boolean(s);
    if (s) { const q = s.entity.getPosition(), k = s.piece.s, r = Math.max(1.4, Math.max(s.size.x, s.size.z) * k * 1.25), cs = Math.cos(s.piece.ry * rad), sn = Math.sin(s.piece.ry * rad); this.ring.setPosition(q.x + (s.center.x * cs + s.center.z * sn) * k, q.y + 0.09, q.z + (-s.center.x * sn + s.center.z * cs) * k); this.ring.setLocalScale(r, 0.05, r); }
    this.app.renderNextFrame = true; this.hooks.frame();
  }
}
