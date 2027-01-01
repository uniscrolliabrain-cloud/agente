// TELETRANSPORTE_V1 - a dónde se puede saltar desde el mapa del mundo. Solo datos y matemáticas, sin motor.
import { txt } from "../../../i18n";
import { BOCA, CLAROS_BOSQUE, LLEGADA_BOSQUE, RAICES } from "./bosque";
import { CIUDAD } from "./campus/ciudad-datos";
import { dentroCampus, ORIGEN, ZONAS } from "./campus/plano";
import { chunkIndexAt, chunkProps, dockOf, heightAt, islandLanding, SPAWN, surfaceAt, zipLineOf, type Prop, type Surface } from "./worldgen";

export interface Sitio { id: string; nombre: string; x: number; z: number; ry?: number; color: string }
export interface Destino { nombre: string; x: number; z: number; ry: number }
/** El trozo de mundo que enseña el mapa: donde están todas las cosas. */
export const VISTA = { x0: -1300, z0: -1350, lado: 2400 } as const;

/** Los sitios con nombre del mundo. El campus es uno más: por dentro tiene su propio mapa. */
export function sitiosDelMundo(seed: number, conCampus: boolean, conCiudad = false): Sitio[] {
  const muelle = dockOf(seed), playa = islandLanding(seed), zip = zipLineOf(seed), entrada = ZONAS[0]!.llegada;
  return [
    { id: "prado", nombre: txt("Prado"), ...SPAWN, color: "#4c9a3f" },
    ...(conCampus ? [{ id: "campus", nombre: txt("Campus"), x: entrada.x + ORIGEN.x, z: entrada.z + ORIGEN.z, ry: entrada.ry, color: "#7a3fd0" }] : []),
    ...(conCiudad ? [{ id: "ciudad", nombre: txt("Ciudad"), x: CIUDAD.x + 66, z: CIUDAD.z + 1, ry: -90, color: "#2fa38f" }] : []),
    { id: "tirolina", nombre: txt("Tirolina"), x: zip.a.x - 4, z: zip.a.z, ry: 90, color: "#e0803c" },
    { id: "muelle", nombre: txt("Muelle"), x: muelle.x - 4, z: muelle.z, ry: 90, color: "#1f6f8f" },
    { id: "isla", nombre: txt("Isla"), ...playa, ry: 90, color: "#b8862a" },
    { id: "patio", nombre: txt("Patio del bosque"), ...LLEGADA_BOSQUE, ry: 90, color: "#2e7d5b" },
    ...CLAROS_BOSQUE.filter((c) => c.capa === "isla" && c.id !== "umbral" && c.id !== "boca").map((c) => ({ id: c.id, nombre: c.nombre, x: c.x, z: c.z, color: "#2e7d5b" })),
    { id: "boca", nombre: txt("La boca del bosque"), ...BOCA, color: "#c4566f" },
    { id: "raices", nombre: txt("Las raíces"), ...RAICES, ry: 90, color: "#6a5acd" },
  ];
}
const llano = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim();
/** ACOMPAÑAR_V1 - a dónde puede llevarte un personaje: los sitios del mundo, las zonas del campus y lo que has construido con nombre. */
export function destinos(seed: number, conCampus: boolean, built: readonly { id: string; name: string; kind: string; x: number; z: number }[] = [], conCiudad = false): Destino[] {
  return [...sitiosDelMundo(seed, conCampus, conCiudad).map((s) => ({ nombre: s.nombre, x: s.x, z: s.z, ry: s.ry ?? 0 })),
    ...(conCampus ? ZONAS.map((z) => ({ nombre: z.nombre, x: z.llegada.x + ORIGEN.x, z: z.llegada.z + ORIGEN.z, ry: z.llegada.ry })) : []),
    ...built.filter((p) => p.kind === "edificio").map((p) => ({ nombre: p.name, x: p.x, z: p.z, ry: 0 }))].filter((d, i, all) => all.findIndex((q) => llano(q.nombre) === llano(d.nombre)) === i);
}
/** El destino que se nombra en una frase: gana el que más letras acierta. */
export function destinoDicho(texto: string, lista: readonly Destino[]): Destino | null {
  const dicho = ` ${llano(texto)} `, vacias = new Set(["del", "de", "la", "el", "los", "las", "y", "tu"]); let mejor: Destino | null = null, puntos = 0;
  for (const d of lista) {
    const todo = llano(d.nombre), palabras = todo.split(" ").filter((w) => w.length > 2 && !vacias.has(w)); if (!palabras.length) continue;
    const hay = palabras.filter((w) => dicho.includes(` ${w} `)), n = dicho.includes(` ${todo} `) ? 100 + todo.length : hay.length === palabras.length ? 50 + todo.length : hay.includes(palabras[0]!) ? hay.join("").length : 0;
    if (n > puntos) { puntos = n; mejor = d; }
  }
  return mejor;
}
/** El sitio con nombre que se ha tocado, si el dedo cae cerca. */
export function sitioCerca(sitios: readonly Sitio[], x: number, z: number, radio: number): Sitio | null {
  let mejor: Sitio | null = null, d = radio;
  for (const s of sitios) { const k = Math.hypot(s.x - x, s.z - z); if (k < d) { d = k; mejor = s; } }
  return mejor;
}
/** El suelo seco más cercano: nunca se aparece uno en mitad del lago. */
export function tierraFirme(alto: (x: number, z: number) => number, x: number, z: number, libre: (x: number, z: number) => boolean = () => true): { x: number; z: number } {
  const vale = (a: number, b: number) => alto(a, b) > 0.75 && libre(a, b);
  if (vale(x, z)) return { x, z };
  for (let r = 6; r <= 1400; r += 6) for (let i = 0, n = Math.max(12, Math.round(r / 6)); i < n; i++) {
    const a = (i / n) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    if (vale(px, pz)) return { x: px, z: pz };
  }
  return { x: SPAWN.x, z: SPAWN.z };
}
/** Sin un tronco, una roca o una casa encima, y con sitio detrás para la cámara. */
export function despejado(seed: number, piezas: readonly { x: number; z: number }[] = []): (x: number, z: number) => boolean {
  const trozos = new Map<string, Prop[]>(), HUECO = 11;
  const de = (cx: number, cz: number) => { const id = `${cx},${cz}`; let t = trozos.get(id); if (!t) trozos.set(id, t = chunkProps(seed, cx, cz).filter((p) => ["arbol", "pino", "gigante", "roca", "seta"].includes(p.kind))); return t; };
  return (x, z) => {
    if (piezas.some((p) => Math.hypot(p.x - x, p.z - z) < HUECO + 3)) return false;
    for (let cx = chunkIndexAt(x - 20); cx <= chunkIndexAt(x + 20); cx++) for (let cz = chunkIndexAt(z - 20); cz <= chunkIndexAt(z + 20); cz++)
      if (de(cx, cz).some((p) => Math.hypot(p.x - x, p.z - z) < (p.kind === "gigante" ? 20 : p.kind === "roca" ? 4 : HUECO))) return false;
    return true;
  };
}
/** De un toque en el mapa del mundo a un punto donde se puede estar de pie. */
export function destinoEn(seed: number, sitios: readonly Sitio[], x: number, z: number, radio: number, piezas: readonly { x: number; z: number }[] = []): Destino {
  const s = sitioCerca(sitios, x, z, radio);
  if (s) return { nombre: s.nombre, ry: s.ry ?? 0, ...tierraFirme((a, b) => heightAt(seed, a, b), s.x, s.z) };
  // En el campus hay paredes: se llega a la puerta del sitio más cercano.
  if (dentroCampus(x, z)) {
    const q = ZONAS.reduce((a, b) => (Math.hypot(b.x + ORIGEN.x - x, b.z + ORIGEN.z - z) < Math.hypot(a.x + ORIGEN.x - x, a.z + ORIGEN.z - z) ? b : a));
    return { nombre: q.nombre, x: q.llegada.x + ORIGEN.x, z: q.llegada.z + ORIGEN.z, ry: q.llegada.ry };
  }
  return { nombre: "", ry: 0, ...tierraFirme((a, b) => heightAt(seed, a, b), x, z, despejado(seed, piezas)) };
}

const TONO: Record<Surface, readonly [number, number, number]> = { prado: [191, 220, 155], arena: [242, 226, 184], agua: [160, 217, 234], fondo: [143, 208, 228], bosque: [126, 178, 112], monte: [196, 184, 164], nieve: [248, 250, 252] };
const fondos = new Map<string, HTMLCanvasElement>();
/** El terreno visto desde arriba, sacado del mismo relieve que se pisa. Se pinta una vez. */
function fondo(seed: number): HTMLCanvasElement {
  const id = String(seed), hecho = fondos.get(id); if (hecho) return hecho;
  const n = 220, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d")!, im = g.createImageData(n, n), paso = VISTA.lado / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = TONO[surfaceAt(seed, VISTA.x0 + (i + 0.5) * paso, VISTA.z0 + (j + 0.5) * paso)]; im.data.set([t[0], t[1], t[2], 255], (j * n + i) * 4); }
  g.putImageData(im, 0, 0); fondos.set(id, c); return c;
}
/** Pinta el mundo entero y devuelve cómo pasar de un punto del lienzo a uno del mundo. */
export function dibujaMundo(c: HTMLCanvasElement, seed: number, sitios: readonly Sitio[], campus: boolean, yo: { x: number; z: number; ry: number }): (px: number, py: number) => { x: number; z: number; radio: number } {
  const g = c.getContext("2d")!, e = c.width / VISTA.lado, u = c.width / 360, X = (x: number) => (x - VISTA.x0) * e, Z = (z: number) => (z - VISTA.z0) * e;
  g.imageSmoothingEnabled = true; g.drawImage(fondo(seed), 0, 0, c.width, c.height);
  if (campus) { g.fillStyle = "rgba(122,63,208,.28)"; g.strokeStyle = "#7a3fd0"; g.lineWidth = 1.5 * u; g.beginPath(); g.roundRect(X(ORIGEN.x - 338), Z(ORIGEN.z - 238), 676 * e, 556 * e, 5 * u); g.fill(); g.stroke(); }
  g.textBaseline = "middle"; g.font = `700 ${Math.round(9.5 * u)}px Manrope, system-ui, sans-serif`;
  const ocupado: { x: number; y: number; w: number }[] = [];
  for (const s of sitios) { g.beginPath(); g.arc(X(s.x), Z(s.z), 4.6 * u, 0, 7); g.fillStyle = s.color; g.fill(); g.lineWidth = 1.6 * u; g.strokeStyle = "#fff"; g.stroke(); }
  for (const s of sitios) {
    // El nombre va a un lado del punto; si no cabe sin tapar otro, se queda solo el punto y su botón de abajo.
    const w = g.measureText(s.nombre).width + 8 * u, libre = [X(s.x) + 7 * u, X(s.x) - 7 * u - w].find((x) => x > 0 && x + w < c.width && !ocupado.some((o) => Math.abs(o.y - Z(s.z)) < 14 * u && x < o.x + o.w && o.x < x + w));
    if (libre === undefined) continue;
    ocupado.push({ x: libre, y: Z(s.z), w }); g.fillStyle = "rgba(255,255,255,.93)"; g.beginPath(); g.roundRect(libre, Z(s.z) - 6.5 * u, w, 13 * u, 6.5 * u); g.fill(); g.fillStyle = "#2a1638"; g.fillText(s.nombre, libre + 4 * u, Z(s.z) + 0.5 * u);
  }
  const m = 8 * u; g.save(); g.translate(Math.min(c.width - m, Math.max(m, X(yo.x))), Math.min(c.height - m, Math.max(m, Z(yo.z)))); g.rotate(Math.PI - (yo.ry * Math.PI) / 180);
  g.beginPath(); g.moveTo(0, -8 * u); g.lineTo(5.6 * u, 6 * u); g.lineTo(0, 3 * u); g.lineTo(-5.6 * u, 6 * u); g.closePath(); g.fillStyle = "#d8342f"; g.fill(); g.lineWidth = 1.4 * u; g.strokeStyle = "#fff"; g.stroke(); g.restore();
  return (px, py) => ({ x: px / e + VISTA.x0, z: py / e + VISTA.z0, radio: (15 * u) / e });
}
