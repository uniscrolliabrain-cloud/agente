// FIGURA_V1 - pone en el mundo un cuerpo hecho aparte, con su esqueleto: anda, corre, salta, saluda, baila y se sienta.
import * as pc from "playcanvas";
import { MeshoptDecoder } from "meshoptimizer/decoder";
import laia from "../assets/persona-laia.glb?url";
import sol from "../assets/persona-sol.glb?url";
import sol1 from "../assets/persona-sol-1.glb?url";
import traje from "../assets/persona-traje.glb?url";
import { figuraDe } from "../personas";
import type { Doll } from "./doll";

const ARCHIVO: Record<string, string> = { traje, sol, "sol-1": sol1, laia };
const guardados = new WeakMap<pc.AppBase, Map<string, Promise<pc.Asset>>>();
let descifra: Promise<unknown> | null = null;
/** Se baja una vez por mundo, aunque lo lleven varios. */
function trae(app: pc.AppBase, id: string): Promise<pc.Asset> {
  let mapa = guardados.get(app); if (!mapa) guardados.set(app, mapa = new Map());
  let va = mapa.get(id);
  if (!va) {
    va = (async () => {
      descifra ??= MeshoptDecoder.ready.then(() => pc.meshoptInitialize({ decoder: MeshoptDecoder })); await descifra;
      const r = await fetch(ARCHIVO[id]!); if (!r.ok) throw new Error("no está la figura"); const contents = await r.arrayBuffer();
      return new Promise<pc.Asset>((listo, falla) => { const a = new pc.Asset(`figura-${id}`, "container", { url: `${id}.glb`, filename: "figura.glb", contents }); a.once("load", () => listo(a)); a.once("error", (e: unknown) => falla(new Error(String(e)))); app.assets.add(a); app.assets.load(a); });
    })();
    va.catch(() => mapa.delete(id)); mapa.set(id, va);
  }
  return va;
}
const CLIPS: Record<string, string> = { Quieto: "Idle", Andar: "Walk", Correr: "Run", Saltar: "Jump", Saludar: "Wave", Bailar: "Disco", Trepar: "Cheer" };

const gira = (e: pc.Entity, de: pc.Vec3, a: pc.Vec3) => { const q = new pc.Quat().setFromDirections(de.normalize(), a.normalize()); e.setRotation(q.mul(e.getRotation())); };
/** MOTO_V1 - las dos manos al manillar: se inclina lo justo para llegar y dobla los codos. */
function coge(root: pc.Entity, h: Record<string, pc.Entity | null>, puno: { x: number; y: number; z: number }): void {
  const lados = ["Left", "Right"].map((l, i) => ({ alto: h[`${l}UpperArm`], bajo: h[`${l}LowerArm`], mano: h[`${l}Hand`], k: i ? -1 : 1 })), v = () => new pc.Vec3();
  if (!h.Spine || lados.some((b) => !b.alto || !b.bajo || !b.mano)) return;
  const m = root.getWorldTransform(), meta = (k: number) => m.transformPoint(new pc.Vec3(puno.x * k, puno.y, puno.z));
  const largo = (b: (typeof lados)[number]) => b.alto!.getPosition().distance(b.bajo!.getPosition()) + b.bajo!.getPosition().distance(b.mano!.getPosition());
  for (let g = 4; g <= 34; g += 3) { h.Spine.setLocalEulerAngles(g, 0, 0); h.Head?.setLocalEulerAngles(-g * 0.7, 0, 0); if (lados.every((b) => b.alto!.getPosition().distance(meta(b.k)) < largo(b) * 0.96)) break; }
  for (const b of lados) {
    const s = b.alto!.getPosition().clone(), e = b.bajo!.getPosition().clone(), w = b.mano!.getPosition().clone(), t = meta(b.k), l1 = s.distance(e), l2 = e.distance(w);
    const u = v().sub2(t, s), d = Math.min(u.length(), (l1 + l2) * 0.995); u.normalize();
    // El codo, hacia fuera y hacia abajo.
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), alto = Math.sqrt(Math.max(0, l1 * l1 - a * a)), codo = m.transformVector(new pc.Vec3(0.7 * b.k, -1, 0)); codo.sub(u.clone().mulScalar(codo.dot(u))).normalize();
    gira(b.alto!, v().sub2(e, s), u.clone().mulScalar(a).add(codo.mulScalar(alto)));
    const e2 = b.bajo!.getPosition().clone(); gira(b.bajo!, v().sub2(b.mano!.getPosition(), e2), v().sub2(t, e2));
  }
}

/** Mientras llega, o si no llega, se ve el muñeco de siempre. */
export function haceFiguraHecha(app: pc.AppBase, id: string, suplente: Doll): Doll {
  const hecha = figuraDe(id); if (!hecha || !ARCHIVO[id]) return suplente;
  const root = new pc.Entity("persona"), alto = hecha.alto; root.addChild(suplente.root); suplente.root.setLocalPosition(0, 0, 0); suplente.root.setLocalEulerAngles(0, 0, 0);
  let vivo = true, cuerpo: pc.Entity | null = null, ahora = "", antes: { x: number; z: number; t: number } | null = null, v = 0;
  const huesos: Record<string, pc.Entity | null> = {};
  void trae(app, id).then((asset) => {
    if (!vivo) return;
    const c = asset.resource as pc.ContainerResource & { animations: pc.Asset[] }, e = c.instantiateRenderEntity({ castShadows: true });
    e.setLocalScale(alto, alto, alto); e.setLocalPosition(0, alto / 2, 0); e.addComponent("anim", { activate: true });
    for (const [estado, clip] of Object.entries(CLIPS)) { const pista = c.animations.map((a) => a.resource as pc.AnimTrack).find((a) => a.name === clip); if (pista) e.anim!.assignAnimation(estado, pista); }
    for (const h of ["LeftUpperLeg", "RightUpperLeg", "LeftLowerLeg", "RightLowerLeg", "LeftUpperArm", "RightUpperArm", "LeftLowerArm", "RightLowerArm", "LeftHand", "RightHand", "Hips", "Spine", "Head"]) huesos[h] = e.findByName(h) as pc.Entity | null;
    suplente.destroy(); root.addChild(e); cuerpo = e; ahora = "";
  }).catch(() => { /* se queda el muñeco */ });
  return {
    root, key: "", asiento: 0.05 * alto,
    pose(t, andar, gesto, aire) {
      if (!cuerpo) { suplente.pose(t, andar, gesto, aire); return; }
      const p = root.getPosition(), ms = performance.now(), dt = antes ? (ms - antes.t) / 1000 : 0;
      if (antes && dt > 0.008) { const m = Math.hypot(p.x - antes.x, p.z - antes.z); if (m < 4) v += (m / dt - v) * Math.min(1, dt * 8); antes = { x: p.x, z: p.z, t: ms }; } else antes ??= { x: p.x, z: p.z, t: ms };
      const anim = cuerpo.anim!, monta = gesto === "Montar", sentado = (gesto === "Sentarse" && andar < 0.1) || monta;
      const quiere = monta ? "Montar" : sentado ? "Sentarse" : aire ? "Saltar" : andar > 0.1 ? (v > 4.8 ? "Correr" : "Andar") : gesto === "Caminar" ? "Andar" : CLIPS[gesto] ? gesto : "Quieto";
      anim.speed = quiere === "Correr" ? Math.min(1.7, Math.max(0.9, v / 8)) : quiere === "Andar" ? Math.min(2.2, Math.max(0.8, v / 1.9)) : 1;
      if (quiere !== ahora) {
        anim.playing = !sentado; cuerpo.setLocalPosition(0, alto / 2 - (sentado ? 0.3 * alto : 0), 0);
        if (sentado) { for (const [h, e] of Object.entries(huesos)) { const k = h.startsWith("Left") ? 1 : -1; if (monta && /UpperLeg/.test(h)) e?.setLocalEulerAngles(-58, 0, 26 * k); else e?.setLocalEulerAngles(/UpperLeg/.test(h) ? -84 : /LowerLeg/.test(h) ? (monta ? 52 : 80) : 0, 0, 0); } if (monta && this.agarra) coge(root, huesos, this.agarra); }
        else if (!ahora || ahora === "Sentarse" || ahora === "Montar") anim.baseLayer!.play(quiere); else anim.baseLayer!.transition(quiere, 0.18);
        ahora = quiere;
      }
    },
    destroy() { vivo = false; if (!cuerpo) suplente.destroy(); root.destroy(); },
  };
}
