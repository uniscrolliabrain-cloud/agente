// MUNDO_3D_V1 - los modelos de las piezas del catálogo (casas, coches, árboles…): se bajan una vez y se miden.
import * as pc from "playcanvas";
import { MeshoptDecoder } from "meshoptimizer/decoder";
import { partOf, readFile } from "./catalog";
import interiores from "../starter/interiores.json";

export interface Modelo { asset: pc.Asset; size: pc.Vec3; center: pc.Vec3; floor: number; clips: { idle?: pc.AnimTrack } }
/** INTERIOR_V1 - los edificios en los que se entra. `hunde`: lo que se mete en el suelo para que la entrada quede baja. */
export interface PorDentro { muros: number[][]; suelos: number[][]; techos: number[][]; hunde: number }
export const porDentro = (id: string): PorDentro | undefined => (interiores as Record<string, PorDentro>)[id];
let decoder: Promise<unknown> | null = null;
/** Las calles van a ras de suelo; lo demás, apoyado. */
export const esSuelo = (id: string, m: Pick<Modelo, "size">) => partOf(id)?.category === "Terrenos" && m.size.y < 1.2;

export class Modelos {
  private readonly saved = new Map<string, Promise<Modelo>>(); private dead = false;
  constructor(private readonly app: pc.AppBase) {}
  destroy() { this.dead = true; }
  get(id: string): Promise<Modelo> {
    let saved = this.saved.get(id);
    if (!saved) {
      saved = this.load(id);
      saved.catch(() => this.saved.delete(id)); this.saved.set(id, saved);
    }
    return saved;
  }
  private async load(id: string): Promise<Modelo> {
    const part = partOf(id); if (!part?.url) throw new Error("esta pieza no está a mano ahora");
    decoder ??= MeshoptDecoder.ready.then(() => pc.meshoptInitialize({ decoder: MeshoptDecoder })); await decoder;
    const contents = await readFile(part.url, part.private); if (this.dead) throw new Error("cerrado");
    const asset = await new Promise<pc.Asset>((done, fail) => { const a = new pc.Asset(id, "container", { url: `${id}.glb`, filename: "pieza.glb", contents }); a.once("load", () => done(a)); a.once("error", (e: unknown) => fail(new Error(String(e)))); this.app.assets.add(a); this.app.assets.load(a); });
    if (this.dead) throw new Error("cerrado");
    const container = asset.resource as pc.ContainerResource & { animations?: pc.Asset[] }, probe = container.instantiateRenderEntity(); this.app.root.addChild(probe); probe.syncHierarchy();
    const box = new pc.BoundingBox(); let first = true;
    for (const r of probe.findComponents("render") as pc.RenderComponent[]) for (const m of r.meshInstances) { if (first) { box.copy(m.aabb); first = false; } else box.add(m.aabb); }
    probe.destroy();
    const clip = container.animations?.map((x) => x.resource as pc.AnimTrack).find((x) => /idle/i.test(x.name));
    return { asset, size: box.halfExtents.clone().mulScalar(2), center: box.center.clone(), floor: box.getMin().y, clips: clip ? { idle: clip } : {} };
  }
  /** Una copia para poner en el mundo, ya apoyada en el suelo. */
  copia(id: string, m: Modelo): pc.Entity {
    const inner = (m.asset.resource as pc.ContainerResource).instantiateRenderEntity({ castShadows: true }), body = new pc.Entity("modelo"); body.addChild(inner);
    body.setLocalPosition(0, esSuelo(id, m) ? 0.07 - (m.floor + m.size.y) : -m.floor - (porDentro(id)?.hunde ?? 0), 0);
    if (m.clips.idle) { inner.addComponent("anim", { activate: true }); inner.anim!.assignAnimation("Quieto", m.clips.idle); }
    return body;
  }
}
