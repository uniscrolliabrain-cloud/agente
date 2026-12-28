// ESTUDIO_V1 - un solo pintor: lo que se ve en el móvil es lo que sale en el archivo.
import type { Imagen, Motion, Pizarra, Plano } from "./tipos.ts";

/** Lo justo de un lienzo 2D. Sirve el del navegador y el del servidor. */
export interface Lienzo {
  fillStyle: unknown; strokeStyle: unknown; globalAlpha: number; font: string; textAlign: string; textBaseline: string; lineWidth: number;
  save(): void; restore(): void; translate(x: number, y: number): void; rotate(a: number): void; scale(x: number, y: number): void;
  beginPath(): void; closePath(): void; moveTo(x: number, y: number): void; lineTo(x: number, y: number): void; clip(): void;
  arcTo(a: number, b: number, c: number, d: number, r: number): void; ellipse(x: number, y: number, a: number, b: number, g: number, i: number, f: number): void;
  fill(): void; stroke(): void; fillRect(x: number, y: number, w: number, h: number): void; clearRect(x: number, y: number, w: number, h: number): void;
  fillText(t: string, x: number, y: number): void; measureText(t: string): { width: number };
  createLinearGradient(a: number, b: number, c: number, d: number): { addColorStop(p: number, c: string): void };
}
export interface Foto { width: number; height: number }
/** `pinta` de una foto: los dos lienzos lo llaman igual, pero cada uno con su propio tipo de imagen. */
type ConFotos = { drawImage(f: never, ...n: number[]): void };
export type Fotos = (medio: string) => Foto | undefined;
const foto = (l: Lienzo, f: Foto, ...n: number[]) => (l as unknown as ConFotos).drawImage(f as never, ...n);
const letra = (familia: string, tam: number, peso = familia === "Fraunces" ? 500 : 800) => `${peso} ${Math.max(1, tam)}px ${familia}, sans-serif`;
const suave = (x: number) => { const t = Math.max(0, Math.min(1, x)); return 1 - (1 - t) ** 3; };

export function parteLineas(l: Lienzo, texto: string, ancho: number): string[] {
  const sale: string[] = [];
  for (const parrafo of texto.split("\n")) {
    let linea = "";
    for (const palabra of parrafo.split(" ")) {
      const junta = linea ? linea + " " + palabra : palabra;
      if (linea && l.measureText(junta).width > ancho) { sale.push(linea); linea = palabra; } else linea = junta;
    }
    sale.push(linea);
  }
  return sale;
}
export function redondo(l: Lienzo, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, w / 2, h / 2);
  l.beginPath(); l.moveTo(x + k, y); l.arcTo(x + w, y, x + w, y + h, k); l.arcTo(x + w, y + h, x, y + h, k); l.arcTo(x, y + h, x, y, k); l.arcTo(x, y, x + w, y, k); l.closePath();
}
/** Llena el hueco sin deformar. */
export function cubre(l: Lienzo, f: Foto, x: number, y: number, w: number, h: number) {
  const k = Math.max(w / f.width, h / f.height), a = w / k, b = h / k;
  foto(l, f, (f.width - a) / 2, (f.height - b) / 2, a, b, x, y, w, h);
}

export function pintaMotion(l: Lienzo, d: Motion, t: number, fotos: Fotos) {
  const { ancho: W, alto: H } = d, u = Math.min(W, H) / 1080;
  const g = l.createLinearGradient(0, 0, W, H); g.addColorStop(0, d.fondo[0]); g.addColorStop(1, d.fondo[1]);
  l.globalAlpha = 1; l.fillStyle = g; l.fillRect(0, 0, W, H);
  const f = d.foto ? fotos(d.foto) : undefined;
  if (f) { const k = 1 + 0.06 * (t / Math.max(0.1, d.duracion)); l.save(); l.translate(W / 2, H / 2); l.scale(k, k); cubre(l, f, -W / 2, -H / 2, W, H); l.restore(); l.fillStyle = "#00000059"; l.fillRect(0, 0, W, H); }
  for (const c of d.capas) {
    if (t < c.entra || t > c.sale) continue;
    const dentro = c.efecto === "ninguno" ? 1 : suave((t - c.entra) / 0.6), fuera = c.efecto === "ninguno" ? 1 : suave((c.sale - t) / 0.35), tam = c.tam * u;
    l.save(); l.translate(c.x * W, c.y * H + (c.efecto === "sube" ? (1 - dentro) * 90 * u : 0));
    if (c.efecto === "escala") { const k = 0.6 + 0.4 * dentro; l.scale(k, k); }
    l.globalAlpha = (c.efecto === "maquina" ? 1 : dentro) * fuera;
    l.font = letra(c.letra, tam); l.textAlign = "center"; l.textBaseline = "middle";
    const lineas = parteLineas(l, c.texto, W * 0.88), alto = tam * 1.15;
    let quedan = c.efecto === "maquina" ? Math.floor((t - c.entra) * 22) : Infinity;
    lineas.forEach((linea, i) => {
      const y = (i - (lineas.length - 1) / 2) * alto, w = l.measureText(linea).width;
      if (c.caja && quedan > 0) { l.fillStyle = c.caja; redondo(l, -w / 2 - tam * 0.3, y - alto / 2, w + tam * 0.6, alto, tam * 0.2); l.fill(); }
      l.fillStyle = c.color; l.fillText(linea.slice(0, quedan === Infinity ? undefined : Math.max(0, quedan)), 0, y); quedan -= linea.length;
    });
    l.restore();
  }
}

export function pintaImagen(l: Lienzo, d: Imagen, fotos: Fotos) {
  l.globalAlpha = 1; l.clearRect(0, 0, d.ancho, d.alto);
  if (d.fondo) { l.fillStyle = d.fondo; l.fillRect(0, 0, d.ancho, d.alto); }
  for (const c of d.capas) {
    if (!c.visible) continue;
    l.save(); l.translate(c.x + c.w / 2, c.y + c.h / 2); l.rotate(c.giro * Math.PI / 180); l.globalAlpha = c.opacidad; l.fillStyle = c.color;
    if (c.tipo === "rect") l.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    else if (c.tipo === "elipse") { l.beginPath(); l.ellipse(0, 0, c.w / 2, c.h / 2, 0, 0, Math.PI * 2); l.fill(); }
    else if (c.tipo === "foto") {
      const f = c.medio ? fotos(c.medio) : undefined, r = c.recorte;
      if (f) foto(l, f, r.x * f.width, r.y * f.height, r.w * f.width, r.h * f.height, -c.w / 2, -c.h / 2, c.w, c.h);
      else { l.fillStyle = "#8884"; l.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); }
    } else {
      l.font = letra(c.letra, c.tam); l.textAlign = "left"; l.textBaseline = "top";
      parteLineas(l, c.texto, c.w).forEach((linea, i) => l.fillText(linea, -c.w / 2, -c.h / 2 + i * c.tam * 1.2));
    }
    l.restore();
  }
}

/** Cartón de un plano: la foto si la hay, y siempre qué pasa y qué se dice. */
export function pintaPlano(l: Lienzo, p: Plano, n: number, W: number, H: number, fotos: Fotos) {
  const u = Math.min(W, H) / 720, f = p.medio ? fotos(p.medio) : undefined;
  l.globalAlpha = 1; l.fillStyle = "#1d1626"; l.fillRect(0, 0, W, H);
  if (f) cubre(l, f, 0, 0, W, H);
  l.fillStyle = f ? "#000a" : "#2f2440"; const alto = H * (f ? 0.34 : 0.62), y0 = H - alto - 36 * u; redondo(l, 36 * u, y0, W - 72 * u, alto, 24 * u); l.fill();
  l.textAlign = "left"; l.textBaseline = "top"; l.fillStyle = "#c9b2f2"; l.font = letra("Manrope", 30 * u);
  l.fillText(`${n} · ${p.camara} · ${p.segundos} s`, 64 * u, y0 - (f ? -22 : 60) * u);
  let y = y0 + (f ? 64 : 34) * u; const cabe = H - 54 * u;
  const pon = (texto: string, tam: number, color: string) => { l.font = letra("Manrope", tam * u, 700); l.fillStyle = color; for (const linea of parteLineas(l, texto, W - 128 * u)) { if (y + tam * u > cabe) return; l.fillText(linea, 64 * u, y); y += tam * u * 1.3; } y += 8 * u; };
  if (p.accion) pon(p.accion, f ? 32 : 40, "#ffffff");
  if (p.dialogo) pon(`«${p.dialogo}»`, f ? 30 : 36, "#ffd166");
}

export function marcoPizarra(d: Pizarra) {
  if (!d.fichas.length) return { x: 0, y: 0, w: 800, h: 600 };
  const x = Math.min(...d.fichas.map((f) => f.x)) - 60, y = Math.min(...d.fichas.map((f) => f.y)) - 60;
  return { x, y, w: Math.max(...d.fichas.map((f) => f.x + f.w)) + 60 - x, h: Math.max(...d.fichas.map((f) => f.y + f.h)) + 60 - y };
}
export function pintaPizarra(l: Lienzo, d: Pizarra, fotos: Fotos) {
  const m = marcoPizarra(d); l.globalAlpha = 1; l.save(); l.fillStyle = "#faf8fc"; l.fillRect(0, 0, m.w, m.h); l.translate(-m.x, -m.y);
  l.strokeStyle = "#7950c7"; l.lineWidth = 4;
  for (const linea of d.lineas) {
    const a = d.fichas.find((f) => f.id === linea.de), b = d.fichas.find((f) => f.id === linea.a); if (!a || !b) continue;
    const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
    l.beginPath(); l.moveTo(ax, ay); l.lineTo(bx, by); l.stroke();
    if (linea.texto) { l.font = letra("Manrope", 22, 700); l.textAlign = "center"; l.textBaseline = "bottom"; l.fillStyle = "#54249b"; l.fillText(linea.texto, (ax + bx) / 2, (ay + by) / 2 - 6); }
  }
  for (const f of d.fichas) {
    const im = f.medio ? fotos(f.medio) : undefined; l.save(); redondo(l, f.x, f.y, f.w, f.h, 16); l.fillStyle = f.color; l.fill(); l.clip();
    if (im) cubre(l, im, f.x, f.y, f.w, f.h);
    if (f.texto) { l.font = letra("Manrope", 24, 600); l.textAlign = "left"; l.textBaseline = "top"; l.fillStyle = im ? "#ffffff" : "#21182c"; parteLineas(l, f.texto, f.w - 32).forEach((t, i) => l.fillText(t, f.x + 16, f.y + 16 + i * 31)); }
    l.restore();
  }
  l.restore();
}
