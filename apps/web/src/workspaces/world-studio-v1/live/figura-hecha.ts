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
    for (const h of ["LeftUpperLeg", "RightUpperLeg", "LeftLowerLeg", "RightLowerLeg", "LeftUpperArm", "RightUpperArm", "Hips", "Spine"]) huesos[h] = e.findByName(h) as pc.Entity | null;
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
        if (sentado) { for (const [h, e] of Object.entries(huesos)) { const k = h.startsWith("Left") ? 1 : -1; if (monta && /UpperArm/.test(h)) e?.setLocalRotation(new pc.Quat().setFromEulerAngles(0, -66 * k, 0).mul(new pc.Quat().setFromEulerAngles(0, 0, 58 * k))); else if (monta && /UpperLeg/.test(h)) e?.setLocalEulerAngles(-58, 0, 26 * k); else if (monta && h === "Spine") e?.setLocalEulerAngles(9, 0, 0); else e?.setLocalEulerAngles(/UpperLeg/.test(h) ? -84 : /LowerLeg/.test(h) ? (monta ? 52 : 80) : 0, 0, 0); } }
        else if (!ahora || ahora === "Sentarse" || ahora === "Montar") anim.baseLayer!.play(quiere); else anim.baseLayer!.transition(quiere, 0.18);
        ahora = quiere;
      }
    },
    destroy() { vivo = false; if (!cuerpo) suplente.destroy(); root.destroy(); },
  };
}
