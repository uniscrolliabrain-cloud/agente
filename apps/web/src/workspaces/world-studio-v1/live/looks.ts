// MUNDO_3D_V1 - pintar piezas: color, material y dibujo sobre cualquier modelo.
import * as pc from "playcanvas";
import type { MaterialRef } from "../contracts";

const gray = new WeakMap<pc.Texture, pc.Texture>(), patterns = new Map<string, HTMLCanvasElement>(), wrapped = new WeakMap<pc.Mesh, pc.Mesh | null>();
function canvasTexture(device: pc.GraphicsDevice, canvas: HTMLCanvasElement, repeat: boolean): pc.Texture {
  const address = repeat ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE;
  const t = new pc.Texture(device, { width: canvas.width, height: canvas.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, addressU: address, addressV: address }); t.setSource(canvas); return t;
}
/** La textura en grises y aclarada: al teñirla se ve el color elegido y no se pierden puertas ni ventanas. */
function grayOf(device: pc.GraphicsDevice, texture: pc.Texture): pc.Texture | null {
  const saved = gray.get(texture); if (saved) return saved;
  try {
    const canvas = document.createElement("canvas"); canvas.width = texture.width; canvas.height = texture.height;
    const g = canvas.getContext("2d", { willReadFrequently: true })!; g.drawImage(texture.getSource() as unknown as CanvasImageSource, 0, 0);
    const image = g.getImageData(0, 0, canvas.width, canvas.height), d = image.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.min(255, 95 + (d[i]! * 0.3 + d[i + 1]! * 0.59 + d[i + 2]! * 0.11) * 0.68); d[i] = d[i + 1] = d[i + 2] = v; }
    g.putImageData(image, 0, 0);
    const made = canvasTexture(device, canvas, texture.addressU === pc.ADDRESS_REPEAT); gray.set(texture, made); return made;
  } catch { return null; }
}
/** Dibujos que se repiten cada metro y medio. En claro, para poder teñirlos. */
function pattern(name: string): HTMLCanvasElement {
  let c = patterns.get(name); if (c) return c;
  c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, fill = (s: string) => { g.fillStyle = s; g.fillRect(0, 0, 128, 128); }, rect = (s: string, x: number, y: number, w: number, h: number) => { g.fillStyle = s; g.fillRect(x, y, w, h); };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (name === "Madera") { fill("#b98556"); for (let i = 0; i < 4; i++) { rect(i % 2 ? "#a97648" : "#c39163", 0, i * 32, 128, 30); rect("#7c5230", 0, i * 32 + 30, 128, 2); rect("#7c5230", (i * 53) % 128, i * 32, 2, 30); } }
  else if (name === "Ladrillo") { fill("#d8c3b2"); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) rect(["#b4553d", "#a84c36", "#bf6047"][Math.floor(rnd() * 3)]!, x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); }
  else if (name === "Piedra") { fill("#7f848e"); for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) rect(["#a9adb5", "#9a9ea7", "#b3b7be"][Math.floor(rnd() * 3)]!, x * 43 + (y % 2) * 20 + 2, y * 32 + 2, 39, 28); }
  else if (name === "Césped") { fill("#66a83c"); for (let i = 0; i < 260; i++) rect(rnd() > 0.5 ? "#7dc04d" : "#579433", rnd() * 128, rnd() * 128, 2, 6); }
  else if (name === "Arena") { fill("#e6c488"); for (let i = 0; i < 300; i++) rect(rnd() > 0.5 ? "#d3ab6b" : "#f2d8a5", rnd() * 128, rnd() * 128, 2, 2); }
  else if (name === "Rayas") { fill("#f4f1ea"); rect("#8a8494", 0, 0, 32, 128); rect("#8a8494", 64, 0, 32, 128); }
  else if (name === "Cuadros") { fill("#f4f1ea"); rect("#8a8494", 0, 0, 64, 64); rect("#8a8494", 64, 64, 64, 64); }
  else if (name === "Lunares") { fill("#c9c4d0"); g.fillStyle = "#fff"; for (const [x, y] of [[32, 32], [96, 96]] as const) { g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); } }
  else fill("#ffffff");
  patterns.set(name, c); return c;
}
const drawn = new Map<string, pc.Texture>();
/** El modelo trae sus colores en una paleta: para poner un dibujo hay que repartirlo por fuera, cara a cara. */
function wrap(device: pc.GraphicsDevice, mesh: pc.Mesh, size: number): pc.Mesh | null {
  const saved = wrapped.get(mesh); if (saved !== undefined) return saved;
  let made: pc.Mesh | null = null;
  try {
    const pos: number[] = [], nor: number[] = [], idx: number[] = []; mesh.getPositions(pos); mesh.getNormals(nor); mesh.getIndices(idx);
    if (pos.length && nor.length === pos.length) {
      // Comprimidas pueden venir en otra escala: se llevan a las medidas de verdad.
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], c = mesh.aabb.center, h = mesh.aabb.halfExtents, base = [c.x - h.x, c.y - h.y, c.z - h.z], span = [h.x * 2, h.y * 2, h.z * 2];
      for (let i = 0; i < pos.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k]!, pos[i]!); hi[k] = Math.max(hi[k]!, pos[i]!); }
      for (let i = 0; i < pos.length; i++) { const k = i % 3, r = hi[k]! - lo[k]!; pos[i] = base[k]! + (r ? ((pos[i]! - lo[k]!) / r) * span[k]! : 0); }
      const uv: number[] = [];
      for (let i = 0; i < pos.length; i += 3) { const x = Math.abs(nor[i]!), y = Math.abs(nor[i + 1]!), z = Math.abs(nor[i + 2]!), k = size / 1.5; uv.push((x > y && x > z ? pos[i + 2]! : pos[i]!) * k, (y >= x && y >= z ? pos[i + 2]! : pos[i + 1]!) * k); }
      made = new pc.Mesh(device); made.setPositions(pos); made.setNormals(nor); made.setUvs(0, uv); if (idx.length) made.setIndices(idx); made.update(pc.PRIMITIVE_TRIANGLES);
    }
  } catch { made = null; }
  wrapped.set(mesh, made); return made;
}
/** Cambia el aspecto de una pieza ya puesta. Trabaja sobre copias: las demás iguales no cambian. */
export function applyLook(device: pc.GraphicsDevice, entity: pc.Entity, look: MaterialRef): pc.Material[] {
  const made: pc.Material[] = [], draw = look.texture && look.texture !== "Lisa" ? look.texture : look.material && !["Metal", "Cristal", "Plástico"].includes(look.material) ? look.material : null;
  for (const render of entity.findComponents("render") as pc.RenderComponent[]) for (const instance of render.meshInstances) {
    const before = instance.material as pc.StandardMaterial, m = before.clone() as pc.StandardMaterial;
    if (draw) {
      const mesh = instance.mesh && wrap(device, instance.mesh, instance.node.getWorldTransform().getScale().x);
      if (mesh) instance.mesh = mesh;
      let t = drawn.get(draw); if (!t) { t = canvasTexture(device, pattern(draw), true); drawn.set(draw, t); }
      m.diffuseMap = t; m.diffuse.set(1, 1, 1);
    } else if ((look.color || look.material || look.texture) && before.diffuseMap) m.diffuseMap = grayOf(device, before.diffuseMap) ?? before.diffuseMap;
    if (look.color) m.diffuse.fromString(look.color); else if (look.material === "Cristal") m.diffuse.fromString("#a5d8f5"); else if (look.material === "Metal") m.diffuse.fromString("#c3cad4"); else if (look.material === "Plástico") m.diffuse.fromString("#a375ec"); else if (look.texture === "Lisa") m.diffuse.set(1, 1, 1);
    if (look.material === "Metal") { m.useMetalness = true; m.metalness = 0.55; m.gloss = 0.75; }
    if (look.material === "Plástico") m.gloss = 0.8;
    if (look.material === "Cristal") { m.opacity = 0.5; m.blendType = pc.BLEND_NORMAL; m.gloss = 0.9; m.depthWrite = false; }
    m.update(); instance.material = m; made.push(m);
  }
  return made;
}
export const groundColor = (look: MaterialRef | undefined) => look?.color ?? (look?.material === "Arena" ? "#e6c488" : look?.material === "Piedra" ? "#9a9ea7" : look?.material === "Madera" ? "#b98556" : look?.material === "Ladrillo" ? "#b4553d" : "#7dbb4f");
