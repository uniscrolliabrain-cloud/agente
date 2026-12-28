// MUNDO_3D_V1 - el muñeco de Personajes, en el mundo: mismas medidas, colores, peinados y accesorios que Avatar3D.
import * as pc from "playcanvas";
import { CURLS, MOUTH } from "../Avatar3D";
import type { CharacterDraft } from "../contracts";

/** Un píxel del muñeco de la ficha son 9,4 mm: mide 1,75 m. */
const PX = 0.0094, FEET = 92;
export interface Doll { root: pc.Entity; key: string; /** Lo que quedan las caderas sobre los pies al sentarse, en metros. */ asiento?: number; /** Dónde está el puño derecho del manillar, desde sus pies; el otro es su espejo. */ agarra?: { x: number; y: number; z: number }; pose(time: number, walking: number, gesture: string, air: boolean): void; destroy(): void }
export const dollKey = (w: CharacterDraft) => [w.skin, w.hair, w.hairColor, w.top, w.topColor, w.bottomColor, w.shoeColor, w.accessory, w.face, w.beard, w.eyes, w.modelo].join();

function faceTexture(device: pc.GraphicsDevice, who: CharacterDraft): pc.Texture {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d")!; g.fillStyle = who.skin; g.fillRect(0, 0, 256, 256); g.scale(256 / 48, 256 / 46); g.lineCap = "round";
  if (who.beard && who.beard !== "Sin barba") { g.fillStyle = who.hairColor; g.fill(new Path2D("M0 22q3 6 10 5q14-6 28 0q7 1 10-5v24H0z")); }
  for (const x of [16, 32]) { g.fillStyle = who.eyes ?? "#2b1c1a"; g.beginPath(); g.ellipse(x, 20, 3, 4.4, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 1, 18.4, 1.1, 0, 7); g.fill(); }
  g.strokeStyle = "#4a2c20"; g.lineWidth = 2; g.stroke(new Path2D(who.face === "Travieso" || who.face === "Serio" ? "M11 12l9 2M37 12l-9 2" : "M11 13q5-3 9 0M28 13q5-3 9 0"));
  g.strokeStyle = g.fillStyle = "#6b2a2a"; g.lineWidth = 2.4; const mouth = new Path2D(MOUTH[who.face] ?? MOUTH.Alegre); g.stroke(mouth); if (who.face === "Sorpresa" || who.face === "Risa") g.fill(mouth);
  if (who.face === "Risa") { g.fillStyle = "#fff"; g.fillRect(17.5, 29.8, 13, 2.2); }
  if (who.accessory === "Gafas") { g.fillStyle = "rgba(130,200,255,.28)"; g.strokeStyle = "#20182b"; g.lineWidth = 2.2; for (const x of [8, 26]) { g.beginPath(); g.roundRect(x, 14, 14, 12, 4); g.fill(); g.stroke(); } g.stroke(new Path2D("M22 19h4")); }
  const texture = new pc.Texture(device, { width: 256, height: 256, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true }); texture.setSource(canvas); return texture;
}

export function makeDoll(app: pc.AppBase, who: CharacterDraft): Doll {
  const root = new pc.Entity("persona"), body = new pc.Entity("cuerpo"); root.addChild(body);
  const materials = new Map<string, pc.StandardMaterial>(); let face: pc.Texture | null = null;
  const paint = (hex: string) => { let m = materials.get(hex); if (!m) { m = new pc.StandardMaterial(); m.diffuse.fromString(hex); m.gloss = 0.25; m.update(); materials.set(hex, m); } return m; };
  const box = (parent: pc.Entity, w: number, h: number, d: number, x: number, y: number, z: number, hex: string) => {
    const e = new pc.Entity(); e.addComponent("render", { type: "box", material: paint(hex), castShadows: true });
    e.setLocalScale(w * PX, h * PX, d * PX); e.setLocalPosition(x * PX, -y * PX, z * PX); parent.addChild(e); return e;
  };
  const ball = (parent: pc.Entity, size: number, x: number, y: number, z: number, hex: string) => { const e = new pc.Entity(); e.addComponent("render", { type: "sphere", material: paint(hex), castShadows: true }); e.setLocalScale(size * PX, size * PX, size * PX); e.setLocalPosition(x * PX, -y * PX, z * PX); parent.addChild(e); };
  // Cada miembro gira por donde se une al cuerpo.
  const limb = (x: number, y: number) => { const e = new pc.Entity(); e.setLocalPosition(x * PX, (FEET - y) * PX, 0); body.addChild(e); return e; };
  const trunk = limb(0, 0), head = limb(0, -54), sleeve = who.top === "Camiseta" ? who.skin : who.topColor;
  box(trunk, 57, 62, 31, 0, 2, 0, who.topColor);
  if (who.top === "Sudadera") { box(trunk, 46, 12, 34, 0, -31, -3, who.topColor); box(trunk, 34, 16, 2, 0, 18, 16, shade(who.topColor, 0.85)); }
  if (who.top === "Camisa con corbata") { box(trunk, 9, 36, 2, 0, -8, 16, "#c8262f"); box(trunk, 12, 7, 3, 0, -26, 16, "#a81d26"); }
  if (who.top === "Chaqueta") box(trunk, 4, 60, 2, 0, 2, 16, "#f4f1ea");
  if (who.accessory === "Mochila") box(trunk, 44, 46, 18, 0, 0, -25, "#e5b94c");
  box(head, 48, 46, 46, 0, 0, 0, who.skin);
  const front = new pc.Entity(), look = new pc.StandardMaterial(); face = faceTexture(app.graphicsDevice, who); look.diffuseMap = face; look.gloss = 0.25; look.update();
  front.addComponent("render", { type: "plane", material: look, castShadows: false }); front.setLocalScale(48 * PX, 1, 46 * PX); front.setLocalEulerAngles(90, 0, 0); front.setLocalPosition(0, 0, 23.4 * PX); head.addChild(front);
  const hair = (w: number, h: number, d: number, x: number, y: number, z: number) => box(head, w, h, d, x, y, z, who.hairColor);
  if (who.accessory === "Gorra") { box(head, 53, 17, 51, 0, -22, 0, who.topColor); box(head, 48, 5, 24, 0, -15, 33, who.topColor); hair(52, 18, 12, 0, -6, -20); }
  else if (who.hair === "Rizado") { hair(52, 14, 50, 0, -22, -1); hair(52, 28, 12, 0, -8, -20); for (const [x, y, z] of CURLS) ball(head, 17, x, y, z, who.hairColor); }
  else if (who.hair === "Rapado") hair(50, 10, 48, 0, -22, 0);
  else {
    hair(53, 16, 51, 0, -23, -1); hair(53, who.hair === "Largo" ? 62 : 30, 12, 0, who.hair === "Largo" ? 6 : -8, -21);
    if (who.hair === "Despeinado") { hair(18, 13, 12, -15, -15, 24); hair(16, 10, 12, 3, -17, 25); hair(16, 15, 14, -8, -33, 6); hair(15, 12, 14, 13, -32, -4); }
    if (who.hair === "Flequillo") hair(52, 12, 9, 0, -13, 24);
    if (who.hair === "Largo") { hair(9, 48, 34, -25, 0, -4); hair(9, 48, 34, 25, 0, -4); }
    if (who.hair === "Moño") hair(22, 20, 22, 0, -38, -8);
  }
  if (who.beard === "Larga") { hair(42, 20, 14, 0, 29, 18); for (const [x, y] of [[-14, 38], [0, 42], [14, 38], [-19, 26], [19, 26]] as const) ball(head, 16, x, y, 19, who.hairColor); }
  if (who.beard === "Corta") hair(46, 7, 12, 0, 24, 18);
  if (who.accessory === "Cascos") { box(head, 9, 24, 24, -30, 0, 0, "#e5b94c"); box(head, 9, 24, 24, 30, 0, 0, "#e5b94c"); box(head, 64, 6, 12, 0, -35, 0, "#2b2734"); }
  const arms = [-1, 1].map((side) => { const e = limb(side * 39, -26); box(e, 20, 24, 24, 0, 10, 0, who.topColor); box(e, 19, 24, 23, 0, 33, 0, sleeve); box(e, 18, 13, 21, 0, 51, 0, who.skin); return e; });
  const legs = [-1, 1].map((side) => { const e = limb(side * 14, 34); box(e, 26, 46, 28, 0, 22, 0, who.bottomColor); box(e, 28, 14, 36, 0, 51, 3, who.shoeColor); return e; });
  return {
    root, key: dollKey(who),
    pose(t, walking, gesture, air) {
      // "Trepar": brazos arriba y piernas como agarradas al tronco, alternando.
      const climb = gesture === "Trepar", knot = Math.sin(t * 6) * 26;
      const swing = Math.sin(t * 9) * 38 * walking, dance = gesture === "Bailar" && !walking, wave = gesture === "Saludar" && !walking, walk = gesture === "Caminar" && !walking ? Math.sin(t * 6) * 26 : swing;
      legs[0]!.setLocalEulerAngles(climb ? -24 + knot : air ? -28 : walk, 0, climb ? -8 : 0); legs[1]!.setLocalEulerAngles(climb ? -24 - knot : air ? 18 : -walk, 0, climb ? 8 : 0);
      arms[0]!.setLocalEulerAngles(climb ? -152 + knot : air ? -120 : dance ? -90 + Math.sin(t * 7) * 60 : -walk * 0.9, 0, climb ? -10 : air ? -20 : -4);
      arms[1]!.setLocalEulerAngles(climb ? -152 - knot : air ? -120 : dance ? -90 - Math.sin(t * 7) * 60 : wave ? 0 : walk * 0.9, 0, climb ? 10 : wave ? 150 + Math.sin(t * 9) * 18 : air ? 20 : 4);
      const monta = gesture === "Montar", sit = (gesture === "Sentarse" || monta) && !walking; if (sit) legs.forEach((l, i) => l.setLocalEulerAngles(monta ? -62 : -84, 0, monta ? (i ? 24 : -24) : 0)); if (monta) for (const a of arms) a.setLocalEulerAngles(-72, 0, 0); // CAMPUS_V1
      body.setLocalPosition(0, Math.abs(Math.sin(t * 9)) * 0.05 * walking + (dance ? Math.abs(Math.sin(t * 7)) * 0.08 : 0) + (climb ? 0.04 : 0) - (sit ? 0.42 : 0), 0);
      body.setLocalEulerAngles(0, dance ? Math.sin(t * 3.5) * 28 : 0, 0); head.setLocalEulerAngles(0, 0, walking ? 0 : Math.sin(t * 1.6) * 2.4);
    },
    destroy() { root.destroy(); for (const m of materials.values()) m.destroy(); look.destroy(); face?.destroy(); },
  };
}
export function shade(hex: string, k: number): string {
  return `#${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, "0")).join("")}`;
}
