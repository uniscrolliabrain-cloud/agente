// ORILLA_V1 - la orilla del lago habitada: casas en las que se entra, muelles, árboles y el camino que las une.
import { txt } from "../../../../i18n";
import * as pc from "playcanvas";
import { ponLetras } from "./letras";
import { camino, largoRampa, sitios, type Sitio } from "./orilla-datos";
import type { Hecho, Pintor } from "./pintor";
import { ORIGEN } from "./plano";
import type { Indice } from "./solidos";
import { azar, C, mezcla, Obra, type Asiento, type Capa, type Farol, type V3 } from "./taller";

const MADERA = "#b98a5a", OSCURA = "#7a5638";
/** Tejado a dos aguas, con sus vigas vistas por dentro. La cumbre va de puerta a lago. */
function tejado(o: Obra, s: Sitio, sube: number) {
  const { ancho: w, fondo: d, alto: a, tejado: hex, pared, material } = s.h, hx = w / 2 + 0.7, hz = d / 2 + 0.75, y0 = a - (0.75 * sube) / (d / 2), y1 = a + sube;
  for (const k of [-1, 1]) {
    const A: V3 = [-hx, y0, k * hz], B: V3 = [hx, y0, k * hz], D: V3 = [hx, y1, 0], E: V3 = [-hx, y1, 0], e = 0.14, sube1 = (v: V3): V3 => [v[0], v[1] + e, v[2]];
    if (k > 0) o.cara("teja", sube1(A), sube1(B), sube1(D), sube1(E), hex); else o.cara("teja", sube1(B), sube1(A), sube1(E), sube1(D), hex, 0.95);
    if (k > 0) o.cara("madera", B, A, E, D, MADERA, 0.8); else o.cara("madera", A, B, D, E, MADERA, 0.8);
    o.barra("madera", OSCURA, [-hx, y0 + 0.04, k * hz], [hx, y0 + 0.04, k * hz], 0.16, 0.2); for (const x of [-hx, hx]) o.barra("madera", OSCURA, [x, y0 + 0.05, k * hz], [x, y1 + 0.05, 0], 0.14, 0.24);
  }
  for (const x of [-w / 2, w / 2]) o.doble(material, [x, a, d / 2], [x, a, -d / 2], [x, y1 - 0.02, 0], [x, y1 - 0.02, 0], pared, 0.96);
  o.barra("madera", OSCURA, [-hx, y1 + 0.16, 0], [hx, y1 + 0.16, 0], 0.22, 0.16); if (!o.lejos) for (const x of [-w / 6, w / 6]) o.barra("madera", OSCURA, [x, a - 0.05, -d / 2], [x, a - 0.05, d / 2], 0.16, 0.2);
  o.suelo(0, 0, w + 1.4, d + 1.5, a + sube * 0.55);
}
/** Barandilla de madera, de las de casa. */
function baranda(o: Obra, x0: number, z0: number, x1: number, z1: number) {
  if (o.lejos) return; const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.3)); for (const h of [0.5, 0.95]) o.barra("madera", OSCURA, [x0, h, z0], [x1, h, z1], 0.08, 0.09);
  for (let i = 0; i <= n; i++) o.caja("madera", OSCURA, x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n, 0.1, 1, 0.1); o.solido((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.1, 1, Math.abs(z1 - z0) + 0.1, 0, true);
}
function mesa(o: Obra, x: number, z: number, w: number, d: number, hex: string = C.roble) { o.caja("madera", hex, x, 0.7, z, w, 0.08, d); for (const a of [-1, 1]) for (const b of [-1, 1]) o.caja("madera", mezcla(hex, "#000000", 0.2), x + a * (w / 2 - 0.12), 0, z + b * (d / 2 - 0.12), 0.1, 0.7, 0.1); o.solido(x, 0, z, w, 0.78, d, 0, true); }
/** Silla de madera con cojín. Se mira hacia +z antes de girarla. */
function sillaDe(o: Obra, x: number, z: number, g: number, hex: string, cojin: string) { o.en(x, 0, z, g, () => { for (const a of [-1, 1]) { o.caja("madera", hex, a * 0.19, 0, 0.18, 0.05, 0.43, 0.05); o.caja("madera", hex, a * 0.19, 0, -0.2, 0.05, 0.95, 0.05); } o.caja("madera", hex, 0, 0.42, 0, 0.45, 0.04, 0.45); o.caja("liso", cojin, 0, 0.46, 0.02, 0.38, 0.035, 0.36); for (const y of [0.62, 0.8]) o.caja("madera", hex, 0, y, -0.2, 0.36, 0.09, 0.035); }); o.asiento(x, 0.47, z, g); }
function sillon(o: Obra, x: number, z: number, g: number, hex: string) { o.en(x, 0, z, g, () => { o.caja("liso", hex, 0, 0.1, 0, 0.8, 0.3, 0.75); o.caja("liso", mezcla(hex, "#ffffff", 0.14), 0, 0.4, 0.06, 0.56, 0.08, 0.6); o.caja("liso", hex, 0, 0.4, -0.31, 0.8, 0.55, 0.16); for (const a of [-1, 1]) { o.caja("liso", hex, a * 0.34, 0.4, 0.02, 0.14, 0.2, 0.7); for (const b of [-1, 1]) o.caja("madera", OSCURA, a * 0.32, 0, b * 0.28, 0.06, 0.1, 0.06); } }); o.asiento(x, 0.5, z, g); }
/** Tetera, tazas y unos papeles: en esa mesa se trabaja con quien venga. */
function sobreMesa(o: Obra, x: number, z: number, semilla: number) {
  const r = azar(semilla); o.torno("liso", "#5c7f8a", x, z, [[0.07, 0.78], [0.12, 0.84], [0.1, 0.95], [0.03, 0.99], [0.035, 1.02], [0.01, 1.04]], 10); o.barra("liso", "#5c7f8a", [x + 0.1, 0.87, z], [x + 0.2, 0.97, z], 0.03); for (let i = 0; i < 3; i++) o.torno("liso", ["#e9d9b8", "#c9694c", "#8fb0a0"][i]!, x - 0.35 + i * 0.13, z + 0.28, [[0.032, 0.78], [0.044, 0.86]], 8);
  for (let i = 0; i < 7; i++) o.caja("liso", i % 3 ? "#fbf4e2" : "#dfe9ee", x - 0.6 + r() * 1.2, 0.782 + i * 0.002, z - 0.5 + r() * 0.4, 0.21, 0.003, 0.29, { ry: r() * 3 });
}
function cuadernos(o: Obra, x: number, z: number, g: number) { o.copia("librero", x, 0, z, g, 0.95, 0.95, 0.95, { w: 1.9, h: 2.3, d: 0.4 }); }
/** Una casa entera. El origen es el centro de su suelo; la puerta mira al camino (−x) y el ventanal al lago (+x). */
export function casa(o: Obra, s: Sitio) {
  const h = s.h, w = h.ancho, d = h.fondo, a = h.alto, X = w / 2, Z = d / 2, x0 = -X - h.porche, x1 = X + h.terraza, L = largoRampa(s);
  o.losa("madera", MADERA, x0, -Z, x1, Z, 0, { grosor: 0.16, canto: OSCURA, techo: OSCURA }); o.caja("piedra", h.zocalo, 0, -3.4, 0, w + 0.3, 3.24, d + 0.3); for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [-Z + 0.2, 0, Z - 0.2]) o.caja("madera", OSCURA, x, -3.4, z, 0.24, 3.24, 0.24); o.solido((x0 + x1) / 2, -3.4, 0, x1 - x0 - 0.3, 3.3, d - 0.1);
  o.rampa("madera", MADERA, x0 - L, 0, 1.7, L, -s.baja, 0, 90, false); if (!o.lejos) for (let i = 1; i < L / 0.4; i++) { const t = (i * 0.4) / L; o.caja("madera", OSCURA, x0 - L + i * 0.4, -s.baja * (1 - t) - 0.005, 0, 0.05, 0.03, 1.7); }
  // Paredes: puerta abierta al camino, ventanal al lago y una ventana a cada lado.
  const g = 0.24, muro = (ax: number, az: number, bx: number, bz: number, v: Parameters<Obra["muro"]>[8]) => o.muro(h.material, h.pared, ax, az, bx, bz, 0, a, v, { grosor: g });
  muro(-X, -Z, -X, Z, [{ en: Z, ancho: 1.35, alto: 2.25 }, { en: Z - 2.3, ancho: 1, alto: 1.1, base: 1, cristal: true }, { en: Z + 2.3, ancho: 1, alto: 1.1, base: 1, cristal: true }]); muro(X, Z, X, -Z, [{ en: Z + 0.9, ancho: d * 0.56, alto: 1.75, base: 0.7, cristal: true }, { en: 1.05, ancho: 1.2, alto: 2.25 }]);
  muro(X, -Z, -X, -Z, [{ en: X, ancho: 1.5, alto: 1.1, base: 1.05, cristal: true }]); muro(-X, Z, X, Z, [{ en: X, ancho: 1.5, alto: 1.1, base: 1.05, cristal: true }]);
  if (h.zocalo && !o.lejos) for (const k of [-1, 1]) { o.caja("piedra", h.zocalo, 0, 0, k * (Z + 0.14), w + 0.5, 0.75, 0.16); for (const q of [-1, 1]) o.caja("piedra", h.zocalo, q * (X + 0.13), 0, k * (Z - 0.32), 0.18, a, 0.7); }
  const sube = d * h.cae; tejado(o, s, sube);
  if (h.chimenea) { const x = 1.6, z = -Z * 0.55, y = a + sube * 0.3; o.caja("piedra", h.zocalo, x, y, z, 0.8, sube * 0.75 + 0.9, 0.8); o.caja("piedra", "#6d6a68", x, y + sube * 0.75 + 0.9, z, 0.96, 0.16, 0.96); }
  // Una ventana redonda en lo alto del tejado, a los dos lados, si cabe.
  if (sube > 2.4 && !o.lejos) for (const k of [-1, 1]) for (let i = 0; i < 12; i++) { const q = (i / 12) * Math.PI * 2, q2 = ((i + 1) / 12) * Math.PI * 2, X1 = k * (X + 0.03), y = a + sube * 0.36; o.barra("madera", OSCURA, [X1, y + Math.sin(q) * 0.42, Math.cos(q) * 0.42], [X1, y + Math.sin(q2) * 0.42, Math.cos(q2) * 0.42], 0.09, 0.09); o.doble("luz", [X1, y, 0], [X1, y, 0], [X1, y + Math.sin(q2) * 0.4, Math.cos(q2) * 0.4], [X1, y + Math.sin(q) * 0.4, Math.cos(q) * 0.4], "#ffe6ad"); }
  if (!o.lejos) { // La hoja de la puerta, siempre abierta contra la pared, y un cartel con el nombre.
    o.caja("madera", h.puerta, -X - 0.17, 0.02, 1.2, 0.07, 2.2, 1.0); o.bola("liso", C.oro, -X - 0.23, 1.05, 1.58, 0.045); o.caja("madera", OSCURA, x0 - L - 0.6, -s.baja - 0.4, -1.6, 0.12, 1.9, 0.12); o.caja("madera", OSCURA, x0 - L - 0.68, -s.baja + 0.95, -1.6, 0.07, 0.5, 1.5); o.letrero(h.nombre, x0 - L - 0.73, -s.baja + 1.2, -1.6, -90, 0.34, "#fff3d6"); o.farol(-X - 0.4, 2.3, -1.2, 4); o.caja("luz", "#ffd98a", -X - 0.24, 2.05, -1.2, 0.16, 0.26, 0.16); o.caja("liso", C.grafito, -X - 0.24, 2.31, -1.2, 0.2, 0.05, 0.2);
  }
  // Barandillas: dejan libre la rampa.
  for (const k of [-1, 1]) { baranda(o, x0 + 0.08, k * (Z - 0.08), -X - 0.3, k * (Z - 0.08)); baranda(o, x0 + 0.08, k * 0.95, x0 + 0.08, k * (Z - 0.08)); baranda(o, X + 0.3, k * (Z - 0.08), x1 - 0.08, k * (Z - 0.08)); } baranda(o, x1 - 0.08, -Z + 0.08, x1 - 0.08, Z - 0.08);
  if (h.id === "gpt" && !o.lejos) { for (const k of [-1, 1]) o.caja("madera", OSCURA, x0 + 0.2, 0, k * (Z - 0.2), 0.18, 2.5, 0.18); } if (h.id === "gpt") { o.doble("teja", [x0 - 0.4, 2.45, Z + 0.3], [x0 - 0.4, 2.45, -Z - 0.3], [-X, 2.95, -Z - 0.3], [-X, 2.95, Z + 0.3], h.tejado); }
  if (h.seta) { const x = 1.2, z = Z + 3.6, y = -s.baja - 0.8; o.torno("liso", "#efe2cc", x, z, [[1, y], [0.72, y + 1.2], [0.6, y + 4.4]], 14, { tapa: false }); o.torno("liso", "#c4553f", x, z, [[2.9, y + 4.1], [3, y + 4.5], [2.4, y + 5.4], [1.2, y + 6], [0.05, y + 6.15]], 20, { hex2: "#e07a55" }); o.torno("liso", "#f3e6d2", x, z, [[0.6, y + 4.3], [2.9, y + 4.12]], 20, { tapa: false, k: 0.8 }); for (let i = 0; i < 9; i++) { const b = i * 2.4, r = 0.8 + (i % 3) * 0.72; o.bola("liso", "#fff6e6", x + Math.cos(b) * r, y + 6 - r * r * 0.19, z + Math.sin(b) * r, 0.3, 0.12, 0.3, { lados: 8, pisos: 4 }); } o.cilindro(x, y, z, 0.95, 4); }
  if (h.arbol) { // Un árbol de hojas claras que no se parece a ninguno del campus.
    const x = 0.4, z = Z + 4.4, y = -s.baja - 0.8, r = azar(15); const ramas: V3[] = [[1.9, 4.6, 0.6], [-1.7, 4.9, 0.9], [0.4, 5.7, -1.5], [-0.6, 5.4, 1.8], [1.1, 6.4, 0.2]]; o.torno("liso", "#6e5a4a", x, z, [[0.62, y], [0.36, y + 0.9], [0.3, y + 3.4]], 10, { tapa: false }); o.cilindro(x, y, z, 0.42, 4);
    for (const [a1, b1, c1] of ramas) { o.barra("liso", "#6e5a4a", [x, y + 3, z], [x + a1, y + b1, z + c1], 0.2); for (let i = 0; i < (o.lejos ? 2 : 6); i++) o.bola("hoja", i % 2 ? "#cfe88a" : "#9fd0a0", x + a1 + (r() - 0.5) * 1.9, y + b1 + 0.4 + r() * 1.1, z + c1 + (r() - 0.5) * 1.9, 0.85 + r() * 0.35, 0.7, 0.85 + r() * 0.35, { hex2: "#f4f2b0", lados: 7, pisos: 5, bulto: 0.14 }); }
  }
  if (o.lejos) return; o.interior = true; const silla = (o1: Obra, x: number, z: number, g1: number) => sillaDe(o1, x, z, g1, h.id === "elia" ? "#6b4630" : "#8a6242", h.puerta);
  o.caja("liso", mezcla(h.tejado, "#ffffff", 0.45), -0.3, 0.012, -0.4, w * 0.5, 0.012, d * 0.42);
  const lampara = (x: number, z: number) => { o.caja("liso", C.grafito, x, 2, z, 0.02, a - 2.05, 0.02); o.torno("luz", "#ffdf9c", x, z, [[0.2, 1.8], [0.14, 2], [0.03, 2.05]], 12); };
  const cocina = (x: number, z: number, g0: number) => o.en(x, 0, z, g0, () => { o.copia("encimera", 0, 0, 0, 0, 1); o.solido(0, 0, 0, 1, 0.95, 0.6, 0, true); });
  if (h.id === "claude") { mesa(o, 0.75, 0.75, 1.5, 4.2); sobreMesa(o, 0.75, 1.1, 4); for (const z of [-0.6, 0.7, 2]) { silla(o, 1.85, z, -90); if (z > 0.2) silla(o, -0.35, z, 90); } cuadernos(o, -1.6, -Z + 0.4, 0); cocina(1.6, -Z + 0.45, 0); // La pared de las correcciones: se escribirá cuando toque.
    const r = azar(33); for (let i = 0; i < 9; i++) o.caja("liso", ["#fff3c4", "#fbf4e2", "#dbeaf0"][i % 3]!, -2.6 + (i % 5) * 0.32 + r() * 0.06, 1.2 + Math.floor(i / 5) * 0.4 + r() * 0.08, Z - 0.13, 0.2, 0.26, 0.01); }
  else if (h.id === "muse") { mesa(o, 1.55, 0.7, 1.3, 2.8); sobreMesa(o, 1.55, 0.7, 7); silla(o, 0.55, 0.3, 90); silla(o, 0.55, 1.3, 90); cuadernos(o, -2.2, Z - 0.4, 180); cuadernos(o, 2.2, Z - 0.4, 180); cuadernos(o, -2.2, -Z + 0.4, 0); cocina(1.8, -Z + 0.45, 0); }
  else if (h.id === "gpt") { mesa(o, 0.6, 0.6, 1.6, 3.4); sobreMesa(o, 0.6, 0.8, 9); for (const z of [-0.3, 0.8, 1.7]) silla(o, 1.75, z, -90); silla(o, -0.55, 1.2, 90); for (const x of [-3.1, 3.1]) cuadernos(o, x, Z - 0.4, 180); cuadernos(o, -3.1, -Z + 0.4, 0); mesa(o, 2.5, -Z + 0.6, 2.4, 0.8, "#9a7048"); o.copia("caja", 1.8, 0.78, -Z + 0.6, 12, 0.6); o.copia("lampara-mesa", 3.3, 0.78, -Z + 0.5, 0, 1); o.asiento(x0 + 1.3, 0.45, 2.2, -90); o.copia("banco", x0 + 1.3, 0, 2.2, -90); }
  else if (h.id === "gemini") { mesa(o, 0.9, 0.7, 1.3, 2.4); sobreMesa(o, 0.9, 0.7, 12); silla(o, 1.95, 0.3, -90); silla(o, 1.95, 1.2, -90); silla(o, -0.1, 0.9, 90); cuadernos(o, -2.2, -Z + 0.4, 0); cocina(1.7, -Z + 0.45, 0); sillon(o, x1 - 1.5, 1.4, 90, "#6f7044"); }
  else { mesa(o, 0.9, 0.6, 1.2, 2.2); sobreMesa(o, 0.9, 0.6, 21); silla(o, 1.9, 0.6, -90); silla(o, -0.05, 0.9, 90); cuadernos(o, -1.7, Z - 0.4, 180); sillon(o, 1.6, Z - 0.9, 200, "#7a2436"); cocina(-1.6, -Z + 0.45, 0); }
  lampara(0.8, 0.7); o.copia("plantita", X - 0.35, 0.72, 0.3, 0, 1); o.copia("maceta", -X - 0.55, 0, -Z + 0.6, 30, 1.2); o.interior = false;
}
/** El muelle de una casa: baja de la orilla y entra en el lago, con su barca si la tiene. */
function muelle(o: Obra, s: Sitio, alto: (x: number, z: number) => number) {
  const z = s.z - ORIGEN.z, X = (x: number) => x - ORIGEN.x, y = 0.85; let x0 = s.orilla; while (alto(x0, s.z) < y && x0 > s.orilla - 30) x0 -= 0.5; const x1 = s.orilla + 14;
  o.losa("madera", MADERA, X(x0), z - 1.1, X(x1), z + 1.1, y, { grosor: 0.18, canto: OSCURA, techo: OSCURA }); if (!o.lejos) for (let x = x0 + 0.5; x < x1; x += 0.5) o.caja("madera", OSCURA, X(x), y - 0.005, z, 0.03, 0.012, 2.2); for (let x = x0 + 2; x <= x1; x += 4) for (const k of [-1, 1]) o.caja("madera", OSCURA, X(Math.min(x, x1 - 0.2)), -4, z + k * 1.05, 0.22, 5.3, 0.22);
  if (o.lejos) return; o.farol(X(x1 - 0.4), 2.2, z + 0.9, 4); o.caja("madera", OSCURA, X(x1 - 0.4), y, z + 0.9, 0.12, 1.3, 0.12); o.caja("luz", "#ffd98a", X(x1 - 0.4), y + 1.3, z + 0.9, 0.24, 0.32, 0.24);
  o.asiento(X(x1 - 0.5), y + 0.05, z - 0.3, 90); if (s.h.barca) o.copia("canoa", X(x1 - 5), 0.05, z - 2.1, 90, 1.5);
}
interface Alzada { s: Sitio; lejos: { e: pc.Entity; suelta(): void }; cerca: { e: pc.Entity; hecho: Hecho; asientos: Asiento[]; suelta(): void } | null }
export class Orilla {
  readonly sitios: Sitio[]; private readonly casas: Alzada[]; private readonly arboles: Hecho; private readonly losas: Hecho; readonly faroles: Farol[] = [];
  private readonly pasos: { x: number; z: number }[] = []; private readonly caja: { x0: number; x1: number; z0: number; z1: number };
  constructor(private readonly app: pc.Application, private readonly pintor: Pintor, private readonly raiz: pc.Entity, private readonly indice: Indice, private readonly alto: (wx: number, wz: number) => number, puerto: { x: number; z: number }, evita: readonly { x: number; z: number }[]) {
    this.sitios = sitios(alto, [puerto, ...evita]); this.casas = this.sitios.map((s) => ({ s, lejos: this.obra(s, "lejos"), cerca: null }));
    const xs = this.sitios.flatMap((s) => [s.x - 40, s.orilla + 18]), zs = this.sitios.map((s) => s.z); this.caja = { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs) - 40, z1: Math.max(...zs) + 40 };
    // El camino: losas que siguen el terreno.
    const l = new Obra("cerca", "camino", true), p = camino(this.sitios, puerto), r = azar(5); for (let i = 0; i < p.length - 1; i++) { const a = p[i]!, b = p[i + 1]!, L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.round(L / 1.25); for (let k = 0; k < n; k++) { const t = k / n, on = Math.sin(t * Math.PI) * Math.sin(t * 9 + i) * 3, x = a.x + (b.x - a.x) * t + on, z = a.z + (b.z - a.z) * t; this.pasos.push({ x, z }); } }
    for (const s of this.sitios) for (let x = s.paso - 3; x < s.paso; x += 1.2) this.pasos.push({ x, z: s.z }); for (const q of this.pasos) { const y = alto(q.x, q.z), w = 0.5 + r() * 0.16; l.torno("liso", mezcla("#cfc3ae", "#a79c8b", r()), q.x - ORIGEN.x + (r() - 0.5) * 0.3, q.z - ORIGEN.z + (r() - 0.5) * 0.3, [[w * 1.06, y - 0.5], [w, y + 0.09]], 7, { giro: r() * 3 }); }
    this.losas = pintor.entidad(l, "camino"); raiz.addChild(this.losas.e);
    // Los árboles que rodean cada casa: nunca delante del ventanal, ni en el camino, ni encima de otra casa.
    const b = new Obra("cerca", "arboles", true), azul = azar(77), puestos: { x: number; z: number }[] = []; for (const s of this.sitios) for (let i = 0, van = 0; i < 400 && van < s.h.bosque; i++) { const g = azul() * Math.PI * 2, q = 11 + azul() * 26, x = s.x + Math.cos(g) * q, z = s.z + Math.sin(g) * q; if ((x > s.x + 4 && Math.abs(z - s.z) < 9) || alto(x, z) < 2.2 || !this.libre(x, z, 3.4) || puestos.some((t) => Math.hypot(t.x - x, t.z - z) < 4.6)) continue; van++; puestos.push({ x, z }); b.copia(["platano", "manzano", "cipres", "platano", "ginkgo"][van % 5]!, x - ORIGEN.x, alto(x, z) - 0.15, z - ORIGEN.z, g * 57, 0.75 + azul() * 0.45, undefined, undefined, 0.4); }
    this.arboles = pintor.entidad(b, "arboles-orilla", true); raiz.addChild(this.arboles.e); indice.poner("orilla|arboles", b.solidos, b.suelos);
  }
  private obra(s: Sitio, capa: Capa) {
    const o = new Obra(capa, `casa-${s.h.id}`, true); o.en(s.x - ORIGEN.x, s.y, s.z - ORIGEN.z, 0, () => casa(o, s)); if (s.h.muelle) muelle(o, s, this.alto);
    const hecho = this.pintor.entidad(o, `casa-${s.h.id}-${capa}`), l = capa === "lejos" ? null : ponLetras(this.app, o.letreros), k = `orilla|${s.h.id}`; if (l) hecho.e.addChild(l.e); this.raiz.addChild(hecho.e); if (capa !== "lejos") this.indice.poner(k, o.solidos, o.suelos);
    return { e: hecho.e, hecho, asientos: o.asientos, faroles: o.faroles, suelta: () => { l?.suelta(); hecho.suelta(); if (capa !== "lejos") this.indice.quitar(k); } };
  }
  /** ¿Puede crecer algo aquí? Ni dentro de una casa ni en el camino. */
  libre(wx: number, wz: number, m = 1): boolean {
    for (const s of this.sitios) if (m > 1.5 && wx > s.paso - 13 && wx < s.x && Math.abs(wz - s.z) < 5.5) return false; else if (m > 1.5 && wx > s.x && wx < s.orilla && Math.abs(wz - s.z) < 7) return false; else if (wx > s.paso - 1 - m && wx < s.x + s.h.ancho / 2 + s.h.terraza + 1 + m && Math.abs(wz - s.z) < s.h.fondo / 2 + 1 + m + (s.h.seta || s.h.arbol ? 5 : 0)) return false; else if (s.h.muelle && Math.abs(wz - s.z) < 1.6 + m && wx > s.x) return false;
    return !this.pasos.some((p) => Math.abs(p.x - wx) < 0.9 + m && Math.abs(p.z - wz) < 0.9 + m);
  }
  /** Zona donde hay paredes y suelos que mirar. */
  dentro(wx: number, wz: number) { const c = this.caja; return wx > c.x0 && wx < c.x1 && wz > c.z0 && wz < c.z1; }
  donde(wx: number, wz: number) { const s = this.sitios.find((q) => Math.hypot(q.x - wx, q.z - wz) < 15); return s ? txt("Casa de {nombre}", { nombre: s.h.nombre }) : null; }
  get asientos(): Asiento[] { return this.casas.flatMap((c) => c.cerca?.asientos ?? []); }
  /** Levanta la casa de una vez: al llegar de golpe nadie se cae por el suelo. */
  carga(c: Alzada) { if (c.cerca || !this.pintor.listo) return; c.cerca = this.obra(c.s, "cerca"); c.lejos.e.enabled = false; }
  cargaYa(wx: number, wz: number) { for (const c of this.casas) if (Math.hypot(c.s.x - wx, c.s.z - wz) < 40) this.carga(c); }
  mira(wx: number, wy: number, wz: number, radio: number) {
    const x = wx - ORIGEN.x, z = wz - ORIGEN.z; this.arboles.reparte(x, wy, z, 30, radio * 3); let hecho = false;
    for (const c of this.casas) { const d = Math.hypot(c.s.x - wx, c.s.z - wz); if (!c.cerca && d < radio && !hecho) { this.carga(c); hecho = !!c.cerca; } else if (c.cerca && d > radio * 1.3) { c.cerca.suelta(); c.cerca = null; c.lejos.e.enabled = true; } c.cerca?.hecho.reparte(x, wy, z, 30, 90); }
  }
  /** Delante de su casa, para llegar desde el mapa. */
  llegar(id: string) { const s = this.sitios.find((q) => q.h.id === id); return s ? { x: s.paso - 2, z: s.z, ry: 90 } : null; }
  destroy() { for (const c of this.casas) { c.lejos.suelta(); c.cerca?.suelta(); } this.arboles.suelta(); this.losas.suelta(); this.indice.quitar("orilla|arboles"); }
}
