// RODAJE_V1 - los aparatos del plató en el mundo: trípode, grúa, carril, dron y quien los lleva. Solo se ven fuera de cámara.
import * as pc from "playcanvas";
import { person } from "./doc";
import { makeDoll, type Doll } from "./doll";
import type { Pose, RigKind } from "./rodaje";

export interface GearView { id: string; kind: RigKind; pose: Pose; foot: { x: number; y: number; z: number }; crew: boolean; air: boolean; rail: number }
interface Kit { root: pc.Entity; box: pc.Entity; light: pc.Entity; post: pc.Entity; arm: pc.Entity; rails: pc.Entity[]; crew: Doll | null }
const rad = Math.PI / 180;

export class Gear {
  private readonly kits = new Map<string, Kit>();
  private readonly dark: pc.StandardMaterial; private readonly metal: pc.StandardMaterial; private readonly red: pc.StandardMaterial; private readonly off: pc.StandardMaterial;
  constructor(private readonly app: pc.AppBase) {
    const m = (hex: string, glow = false) => { const x = new pc.StandardMaterial(); x.diffuse.fromString(hex); if (glow) x.emissive.fromString(hex); x.gloss = 0.4; x.update(); return x; };
    this.dark = m("#22212a"); this.metal = m("#e8b93e"); this.red = m("#ff3b30", true); this.off = m("#5a5a66");
  }
  private part(root: pc.Entity, material: pc.StandardMaterial, type: "box" | "sphere" = "box") { const e = new pc.Entity(); e.addComponent("render", { type, material, castShadows: true }); root.addChild(e); return e; }
  private make(crew: boolean): Kit {
    const root = new pc.Entity("camara de cine"); this.app.root.addChild(root);
    const box = new pc.Entity(); root.addChild(box);
    const body = this.part(box, this.dark); body.setLocalScale(0.3, 0.34, 0.6); body.setLocalPosition(0, 0, 0.42);
    const lens = this.part(box, this.dark); lens.setLocalScale(0.2, 0.2, 0.26); lens.setLocalPosition(0, 0, 0.02);
    const reel = this.part(box, this.metal); reel.setLocalScale(0.1, 0.26, 0.4); reel.setLocalPosition(0, 0.29, 0.44);
    const light = this.part(box, this.off, "sphere"); light.setLocalScale(0.1, 0.1, 0.1); light.setLocalPosition(0.12, 0.24, 0.14);
    const doll = crew ? makeDoll(this.app, person({ top: "Camiseta", topColor: "#1d1c24", bottomColor: "#34343f", shoeColor: "#f4f1ea", accessory: "Gorra", hair: "Corto", hairColor: "#3b2720" })) : null;
    if (doll) this.app.root.addChild(doll.root);
    return { root, box, light, post: this.part(root, this.metal), arm: this.part(root, this.metal), rails: [this.part(root, this.off), this.part(root, this.off)], crew: doll };
  }
  /** Una barra entre dos puntos. */
  private link(e: pc.Entity, a: readonly [number, number, number], b: readonly [number, number, number], w: number) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); e.enabled = l > 0.05; if (!e.enabled) return;
    e.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); e.lookAt(b[0], b[1], b[2] + (Math.hypot(b[0] - a[0], b[2] - a[2]) < 1e-3 ? 1e-3 : 0)); e.setLocalScale(w, w, l);
  }
  show(list: readonly GearView[], time: number) {
    for (const [id, k] of [...this.kits]) { const v = list.find((x) => x.id === id); if (!v || v.crew !== Boolean(k.crew)) this.drop(id); }
    for (const v of list) {
      let k = this.kits.get(v.id); if (!k) { k = this.make(v.crew); this.kits.set(v.id, k); }
      const p = v.pose, f = v.foot; k.box.setPosition(p.x, p.y, p.z); k.box.lookAt(p.tx, p.ty, p.tz);
      k.light.render!.meshInstances[0]!.material = v.air ? this.red : this.off;
      const cam = [p.x, p.y - 0.2, p.z] as const, pivot = v.kind === "grua" ? Math.max(1.3, (p.y - f.y) * 0.45) : 0;
      if (v.kind === "grua") { this.link(k.post, [f.x, f.y, f.z], [f.x, f.y + pivot, f.z], 0.34); this.link(k.arm, [f.x - (p.x - f.x) * 0.22, f.y + pivot - (p.y - f.y - pivot) * 0.22, f.z - (p.z - f.z) * 0.22], cam, 0.16); }
      else if (v.kind === "dron") { k.post.enabled = false; this.link(k.arm, [p.x - 0.7, p.y + 0.42, p.z], [p.x + 0.7, p.y + 0.42, p.z], 0.07); }
      else if (v.kind === "mano" || v.kind === "seguir") { k.post.enabled = false; k.arm.enabled = false; }
      else { this.link(k.post, [p.x, f.y, p.z], cam, 0.09); k.arm.enabled = false; }
      const rail = v.kind === "carril", dx = Math.sin(v.rail * rad), dz = Math.cos(v.rail * rad);
      k.rails.forEach((e, i) => { const o = i ? 0.45 : -0.45; if (rail) this.link(e, [f.x - dx * 15 + dz * o, f.y + 0.06, f.z - dz * 15 - dx * o], [f.x + dx * 15 + dz * o, f.y + 0.06, f.z + dz * 15 - dx * o], 0.08); else e.enabled = false; });
      if (k.crew) {
        // Quien la lleva se queda detrás de la cámara; en la grúa y el dron, al pie.
        const far = v.kind === "grua" || v.kind === "dron", bx = p.x - p.tx, bz = p.z - p.tz, l = Math.hypot(bx, bz) || 1, x = far ? f.x + (bx / l) * 1.2 : p.x + (bx / l) * 1.15, z = far ? f.z + (bz / l) * 1.2 : p.z + (bz / l) * 1.15, before = k.crew.root.getPosition(), step = Math.hypot(before.x - x, before.z - z);
        k.crew.root.setPosition(x, f.y, z); k.crew.root.setEulerAngles(0, Math.atan2(-bx, -bz) / rad, 0); k.crew.pose(time, step > 0.01 && step < 1 ? 0.7 : 0, "Quieto", false);
      }
    }
  }
  private drop(id: string) { const k = this.kits.get(id); if (!k) return; k.crew?.destroy(); k.root.destroy(); this.kits.delete(id); }
  destroy() { for (const id of [...this.kits.keys()]) this.drop(id); for (const m of [this.dark, this.metal, this.red, this.off]) m.destroy(); }
}
