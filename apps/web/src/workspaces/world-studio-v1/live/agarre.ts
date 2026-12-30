// Pone las dos manos de un personaje en el manillar de la moto: se inclina lo justo y dobla los codos.
import * as pc from "playcanvas";

const gira = (e: pc.Entity, de: pc.Vec3, a: pc.Vec3) => { const q = new pc.Quat().setFromDirections(de.normalize(), a.normalize()); e.setRotation(q.mul(e.getRotation())); };
/** MOTO_V1 - las dos manos al manillar: se inclina lo justo para llegar y dobla los codos. */
export function coge(root: pc.Entity, h: Record<string, pc.Entity | null>, puno: { x: number; y: number; z: number }): void {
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
