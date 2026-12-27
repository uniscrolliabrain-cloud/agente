// CAMPUS_V1 - los rótulos: todas las letras de una zona van en una sola hoja y en una sola llamada de dibujo.
import * as pc from "playcanvas";
import type { Letrero } from "./taller";

export function ponLetras(app: pc.AppBase, lista: readonly Letrero[]): { e: pc.Entity; suelta: () => void } | null {
  if (!lista.length) return null; const claves = [...new Set(lista.map((l) => `${l.texto}|${l.color}|${l.fondo ?? ""}`))], H = 64, W = 1024, c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = W; g.font = `700 ${H * 0.62}px Manrope, system-ui, sans-serif`;
  const sitio = new Map<string, readonly [number, number, number]>(); let x = 0, y = 0; for (const k of claves) { const w = Math.min(W, Math.ceil(g.measureText(k.split("|")[0]!).width) + 28); if (x + w > W) { x = 0; y += H; } sitio.set(k, [x, y, w]); x += w; }
  const alto = 2 ** Math.ceil(Math.log2(y + H)); c.height = alto; g.font = `700 ${H * 0.62}px Manrope, system-ui, sans-serif`; g.textBaseline = "middle"; g.textAlign = "center";
  for (const [k, [px, py, w]] of sitio) { const [t, color, fondo] = k.split("|") as [string, string, string]; if (fondo) { g.fillStyle = fondo; g.beginPath(); g.roundRect(px + 2, py + 3, w - 4, H - 6, 14); g.fill(); } g.fillStyle = color; g.fillText(t, px + w / 2, py + H / 2 + 2, w - 12); }
  const tex = new pc.Texture(app.graphicsDevice, { width: W, height: alto, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE }); tex.setSource(c);
  const m = new pc.StandardMaterial(); m.diffuse.set(0.15, 0.15, 0.15); m.diffuseMap = tex; m.emissive.set(0.85, 0.85, 0.85); m.emissiveMap = tex; m.opacityMap = tex; m.opacityMapChannel = "a"; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.alphaTest = 0.04; m.update();
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []; for (const l of lista) { const [px, py, w] = sitio.get(`${l.texto}|${l.color}|${l.fondo ?? ""}`)!, h = l.alto * 1.5, a = (h * w) / H / 2, cs = Math.cos(l.ry), sn = Math.sin(l.ry), b = pos.length / 3, n = 0.02; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { pos.push(l.x + u * a * cs + n * sn, l.y + (v * h) / 2, l.z - u * a * sn + n * cs); nor.push(sn, 0, cs); uv.push((px + ((u + 1) / 2) * w) / W, (py + ((1 - v) / 2) * H) / alto); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const mesh = new pc.Mesh(app.graphicsDevice); mesh.setPositions(pos); mesh.setNormals(nor); mesh.setUvs(0, uv); mesh.setIndices(idx); mesh.update(); const e = new pc.Entity("letras"); e.addComponent("render", { castShadows: false, meshInstances: [new pc.MeshInstance(mesh, m)] }); return { e, suelta: () => { e.destroy(); m.destroy(); tex.destroy(); } };
}
