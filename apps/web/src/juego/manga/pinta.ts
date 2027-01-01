// Dibuja la página de manga entera: viñetas, dibujos, bocadillos y onomatopeyas. Vale para la pantalla y para la imagen que se guarda.
import { dicho, PAGINAS, type Elegidas, type Vineta } from "../../../../../packages/domain/src/manga/taller.ts";

export type Globo = "dice" | "grita" | "piensa" | "narra";
/** Lo que lleva cada viñeta. Las posiciones van de 0 a 1 dentro de su caja. */
export interface Dentro { foto?: Blob; zoom: number; fx: number; fy: number; texto: string; globo: Globo; tx: number; ty: number; sonido: string; sx: number; sy: number }
export const VACIA: Dentro = { zoom: 1, fx: .5, fy: .5, texto: "", globo: "dice", tx: .5, ty: .2, sonido: "", sx: .5, sy: .75 };
export const ANCHO = 1000, ALTO = 1414;
export interface Caja { x: number; y: number; w: number; h: number }
export const cajaDe = (v: Vineta): Caja => { const xs = v.puntos.map((p) => p[0] / 100 * ANCHO), ys = v.puntos.map((p) => p[1] / 100 * ALTO), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }; };
/** Qué viñeta hay en un punto de la página. */
export function enQue(vs: readonly Vineta[], px: number, py: number): number {
  return vs.findIndex(({ puntos }) => { let dentro = false; for (let i = 0, j = puntos.length - 1; i < puntos.length; j = i++) { const [ax, ay] = [puntos[i]![0] / 100 * ANCHO, puntos[i]![1] / 100 * ALTO], [bx, by] = [puntos[j]![0] / 100 * ANCHO, puntos[j]![1] / 100 * ALTO]; if ((ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax) dentro = !dentro; } return dentro; });
}
/** Parte un texto en renglones que caben en ese ancho. */
export function renglones(texto: string, cabe: (s: string) => boolean): string[] {
  const sale: string[] = [];
  for (const palabra of texto.trim().split(/\s+/)) { const junta = sale.length ? `${sale.at(-1)} ${palabra}` : palabra; if (sale.length && cabe(junta)) sale[sale.length - 1] = junta; else sale.push(palabra); }
  return sale;
}
const LETRA = "Manrope, system-ui, sans-serif", entre = (n: number, a: number, b: number) => Math.min(Math.max(n, a), Math.max(a, b));

function globo(ctx: CanvasRenderingContext2D, c: Caja, d: Dentro) {
  if (!d.texto.trim()) return;
  const alto = c.h < 300 ? 27 : 32; ctx.font = `800 ${alto}px ${LETRA}`; const tope = Math.min(c.w * .62, 430), lineas = renglones(d.texto.toUpperCase(), (s) => ctx.measureText(s).width <= tope);
  const w = Math.max(...lineas.map((l) => ctx.measureText(l).width)), h = lineas.length * alto * 1.18, recto = d.globo === "narra", rx = w / 2 * (recto ? 1 : 1.24) + 22, ry = h / 2 * (recto ? 1 : 1.3) + 18;
  const x = entre(c.x + d.tx * c.w, c.x + rx + 8, c.x + c.w - rx - 8), y = entre(c.y + d.ty * c.h, c.y + ry + 8, c.y + c.h - ry - 8);
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.beginPath();
  if (recto) ctx.rect(x - rx, y - ry, rx * 2, ry * 2);
  else if (d.globo === "grita") for (let i = 0; i < 36; i += 1) { const a = i / 36 * Math.PI * 2, k = i % 2 ? 1.02 : 1.2 + (i % 3) * .06; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); }
  else if (d.globo === "piensa") for (let i = 0; i <= 12; i += 1) { const a = i / 12 * Math.PI * 2, m = a - Math.PI / 12, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; if (i) ctx.quadraticCurveTo(x + Math.cos(m) * rx * 1.2, y + Math.sin(m) * ry * 1.25, px, py); else ctx.moveTo(px, py); }
  else { ctx.ellipse(x, y, rx, ry, 0, Math.PI * .62, Math.PI * 2.5); ctx.lineTo(x - rx * .28, y + ry + 34); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (d.globo === "piensa") for (const [k, r] of [[14, 10], [36, 6]] as const) { ctx.beginPath(); ctx.arc(x - rx * .3 - k / 3, y + ry + k, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = "#111"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; lineas.forEach((l, i) => ctx.fillText(l, x, y + (i - (lineas.length - 1) / 2) * alto * 1.18));
}
function sonido(ctx: CanvasRenderingContext2D, c: Caja, d: Dentro) {
  const t = d.sonido.trim().toUpperCase(); if (!t) return;
  let alto = Math.min(150, c.h * .42); ctx.font = `900 italic ${alto}px ${LETRA}`; alto *= Math.min(1, c.w * .82 / ctx.measureText(t).width);
  ctx.save(); ctx.translate(c.x + d.sx * c.w, c.y + d.sy * c.h); ctx.rotate(-.12); ctx.font = `900 italic ${alto}px ${LETRA}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(8, alto * .2); ctx.strokeText(t, 0, 0); ctx.fillStyle = "#111"; ctx.fillText(t, 0, 0); ctx.restore();
}
/** `marca`: la viñeta que se está tocando. Con `ayuda`, las vacías dicen qué parte de la historia va ahí; en la imagen final, no. */
export function pinta(ctx: CanvasRenderingContext2D, vs: readonly Vineta[], dentro: readonly Dentro[], fotos: readonly (ImageBitmap | null)[], o: { marca?: number; ayuda?: readonly string[] } = {}): void {
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, ANCHO, ALTO);
  vs.forEach((v, i) => {
    const c = cajaDe(v), d = dentro[i] ?? VACIA, f = fotos[i]; ctx.save(); ctx.beginPath(); v.puntos.forEach(([x, y], k) => ctx[k ? "lineTo" : "moveTo"](x / 100 * ANCHO, y / 100 * ALTO)); ctx.closePath(); const borde = new Path2D(); v.puntos.forEach(([x, y], k) => borde[k ? "lineTo" : "moveTo"](x / 100 * ANCHO, y / 100 * ALTO)); borde.closePath(); ctx.clip();
    if (f) { const k = Math.max(c.w / f.width, c.h / f.height) * d.zoom, w = f.width * k, h = f.height * k; ctx.drawImage(f, c.x - (w - c.w) * d.fx, c.y - (h - c.h) * d.fy, w, h); }
    else if (o.ayuda) { ctx.fillStyle = "#efeaf8"; ctx.fillRect(c.x, c.y, c.w, c.h); if (!d.texto && !d.sonido) { ctx.fillStyle = "#5b4a80"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `800 40px ${LETRA}`; ctx.fillText(`${i + 1}. ${o.ayuda[i] ?? ""}`, c.x + c.w / 2, c.y + c.h / 2); } }
    ctx.restore(); ctx.lineJoin = "miter"; ctx.strokeStyle = o.marca === i ? "#a13cff" : "#111"; ctx.lineWidth = o.marca === i ? 14 : 7; ctx.stroke(borde);
  });
  // Encima de todo: un bocadillo o un golpe pueden salirse de su viñeta, como en el manga de verdad.
  vs.forEach((v, i) => { const c = cajaDe(v), d = dentro[i] ?? VACIA; sonido(ctx, c, d); globo(ctx, c, d); });
}

export interface Pagina { plantilla: string; dentro: Dentro[] }
/** Se empieza con la frase y el sonido elegidos ya puestos en el giro. */
export function nueva(e: Elegidas, plantilla = e.pagina?.op ?? "cuatro"): Pagina {
  const sonido = dicho(e, "sonido"), frase = dicho(e, "frase").replace(/[«»]/g, "");
  return { plantilla, dentro: PAGINAS[plantilla]!.map((v) => v.golpe === "giro" ? { ...VACIA, texto: frase, sonido: sonido.startsWith("(") ? "" : sonido } : { ...VACIA }) };
}
