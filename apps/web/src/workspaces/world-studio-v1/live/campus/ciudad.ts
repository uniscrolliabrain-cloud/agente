// CIUDAD_V1 - la ciudad: calles, locales en los que se entra, pisos, parque, autobús y lo que cambia según cómo la cuidéis.
import { txt } from "../../../../i18n";
import * as pc from "playcanvas";
import { SITIOS_VIDA } from "../vida-textos";
import { CIUDAD, EN_PARQUE, enCiudad, FUENTE, type Local, L_ALTO, L_ANCHO, L_FONDO, LOCALES, PARQUE, paradas, PISOS } from "./ciudad-datos";
import { ponLetras } from "./letras";
import type { Hecho, Pintor } from "./pintor";
import { ORIGEN } from "./plano";
import type { Indice } from "./solidos";
import { azar, C, mezcla, Obra, type Asiento, type Capa } from "./taller";

const ASFALTO = "#5a5a66", ACERA = "#a59e94", RAYA = "#f4efe2", VERDE = "#84b54d", OX = CIUDAD.x - ORIGEN.x, OZ = CIUDAD.z - ORIGEN.z;
/** El anillo por el que da vueltas el autobús. */
const AX = 80, AZ = 64;

function calles(o: Obra) {
  const tramo = (x0: number, z0: number, x1: number, z1: number, hex: string, y: number) => { o.caja("liso", hex, (x0 + x1) / 2, y - 0.5, (z0 + z1) / 2, x1 - x0, 0.5, z1 - z0, { sinFondo: true }); o.suelo((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y); };
  tramo(-90, -74, 90, 74, ACERA, 0.1);
  for (const z of [-AZ, AZ]) tramo(-AX - 4, z - 4, AX + 4, z + 4, ASFALTO, 0.13); for (const x of [-AX, AX]) tramo(x - 4, -AZ + 4, x + 4, AZ - 4, ASFALTO, 0.13); tramo(-AX + 4, -5, AX - 4, 5, ASFALTO, 0.13); tramo(-5, -AZ + 4, 5, -5, ASFALTO, 0.13); tramo(-5, 5, 5, AZ - 4, ASFALTO, 0.13);
  tramo(PARQUE.x - PARQUE.w / 2, PARQUE.z - PARQUE.d / 2, PARQUE.x + PARQUE.w / 2, PARQUE.z + PARQUE.d / 2, VERDE, 0.17);
  for (const [x, z] of [[-47, -36], [47, -36], [-47, 36]] as const) tramo(x - 26, z - 3.5, x + 26, z + 3.5, "#9cc46a", 0.15);
  const raya = (x: number, z: number, w: number, d: number) => o.caja("liso", RAYA, x, 0.13, z, w, 0.025, d, { sinFondo: true });
  for (let x = -72; x <= 72; x += 6) if (Math.abs(x) > 9) raya(x, 0, 2.6, 0.18); for (let z = -56; z <= 56; z += 6) if (Math.abs(z) > 9) raya(0, z, 0.18, 2.6); for (let x = -72; x <= 72; x += 6) for (const z of [-AZ, AZ]) raya(x, z, 2.6, 0.18);
  for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) { raya(s * 7.2, i, 2.4, 0.5); raya(i, s * 7.2, 0.5, 2.4); }
  // Caminos del parque.
  for (const [x, z, w, d] of [[FUENTE.x, PARQUE.z, 3.4, PARQUE.d], [PARQUE.x, FUENTE.z, PARQUE.w, 3.4]] as const) o.caja("piedra", "#e6d8bd", x, 0.17, z, w, 0.03, d, { sinFondo: true });
}
function localDe(o: Obra, l: Local) {
  const X = L_ANCHO / 2, Z = L_FONDO / 2, h = L_ALTO; o.losa("madera", mezcla(C.roble, l.toldo, 0.12), -X, -Z, X, Z, 0.16, { grosor: 0.1 });
  const muro = (a: number, b: number, c: number, d: number, v: Parameters<Obra["muro"]>[8] = []) => o.muro("liso", l.pared, a, b, c, d, 0.1, h, v, { grosor: 0.3 });
  muro(-X, Z, X, Z, [{ en: 3.1, ancho: 3.8, alto: 2, base: 0.75, cristal: true }, { en: X, ancho: 2.3, alto: 2.75 }, { en: L_ANCHO - 3.1, ancho: 3.8, alto: 2, base: 0.75, cristal: true }]); muro(X, -Z, -X, -Z); muro(-X, -Z, -X, Z, [{ en: Z, ancho: 2.4, alto: 1.3, base: 1.3, cristal: true }]); muro(X, Z, X, -Z, [{ en: Z, ancho: 2.4, alto: 1.3, base: 1.3, cristal: true }]);
  o.losa("liso", mezcla(l.pared, "#6a6470", 0.25), -X - 0.25, -Z - 0.25, X + 0.25, Z + 0.25, h + 0.45, { grosor: 0.4, techo: C.blanco }); o.caja("liso", l.toldo, 0, h - 0.85, Z + 0.2, L_ANCHO - 0.4, 0.95, 0.14);
  // Toldo a rayas, y en el tejado placas solares.
  for (let i = 0; i < 12; i++) { const a = -X + 0.4 + (i * (L_ANCHO - 0.8)) / 12, b = a + (L_ANCHO - 0.8) / 12; o.doble("liso", [a, h - 1.35, Z + 1.7], [b, h - 1.35, Z + 1.7], [b, h - 0.85, Z + 0.25], [a, h - 0.85, Z + 0.25], i % 2 ? "#fbf7ee" : l.toldo); }
  for (const x of [-4.2, 0, 4.2]) o.cara("liso", [x - 1.8, h + 0.6, -0.4], [x + 1.8, h + 0.6, -0.4], [x + 1.8, h + 1.4, -2.6], [x - 1.8, h + 1.4, -2.6], "#2c3f66");
  if (o.lejos) return; o.letrero(SITIOS_VIDA[l.id]!, 0, h - 0.38, Z + 0.29, 0, 0.56, "#ffffff"); o.copia("maceta", -1.9, 0.12, Z + 0.7, 20, 1); o.copia("maceta", 1.9, 0.12, Z + 0.7, 70, 1); o.farol(0, h - 1.2, Z + 1, 5); o.caja("luz", C.luz, 0, h - 1.5, Z + 0.9, 0.3, 0.2, 0.3);
  o.interior = true; const y = 0.16, mesa = (n: string, x: number, z: number, g = 0, s = 1) => o.copia(n, x, y, z, g, s), mostrador = (x: number, z: number, w: number) => { o.caja("madera", C.nogal, x, y, z, w, 0.95, 0.75, { solido: true }); o.caja("liso", l.toldo, x, y + 0.95, z, w + 0.12, 0.06, 0.87); };
  for (const x of [-4, 0, 4]) { o.caja("luz", C.luz, x, h - 0.45, 0, 1.5, 0.08, 0.4); }
  if (l.dentro === "tienda") { mostrador(3.6, -3.4, 5); for (const x of [-6.4, -4.4, -2.4]) mesa("estanteria-ancha", x, -4.9, 0, 1.15); for (const z of [-2, 0.4]) { mesa("mesa", -4.6, z); o.solido(-4.6, y, z, 1.7, 0.7, 0.9, 0, true); } if (l.id === "mercado") { for (const [n, x, z] of [["cajon-tomates", -5, -2], ["cajon-lechugas", -4.2, -2], ["cajon-zanahorias", -5, 0.4], ["calabaza", -4.1, 0.4]] as const) o.copia(n, x, y + 0.68, z, 0, 1); } else { o.copia("libros", -5, y + 0.68, -2, 10, 1.4); o.copia("lampara-mesa", -4.1, y + 0.68, -2, 0, 1); o.copia("caja", -4.8, y + 0.68, 0.4, 20, 0.7); o.copia("plantita", -4, y + 0.68, 0.4, 0, 1.3); } o.copia("perchero", 6.4, y, 2.6, 0, 1); }
  else if (l.dentro === "taller") { mostrador(4.4, -3.6, 3.8); for (const x of [-5.4, -1.6]) { mesa("mesa-oficina", x, -4.3, 0, 1.5); o.solido(x, y, -4.3, 2.2, 1, 1.1, 0, true); } o.copia("caja", -5.4, y + 1.15, -4.3, 15, 0.7); for (const x of [-5, -1.6]) bici(o, x, y, 0.4, 25); for (let i = 0; i < 5; i++) o.caja("liso", ["#c4566f", "#8a93a0", "#d19a2c", "#5a6470", "#3d7fd0"][i]!, -6 + i * 0.9, 2.1, -5.25, 0.12, 0.8, 0.06); }
  else if (l.dentro === "cafe") { mostrador(0, -3.3, 9); o.copia("cafetera", 2.8, y + 1.01, -3.3, 0, 1); mesa("nevera", -6.2, -4.6); mesa("horno", 6.2, -4.7); for (const x of [-5, 5]) for (const z of [-0.2, 3]) { mesa("mesa-cafe", x, z); o.solido(x, y, z, 0.8, 0.8, 0.8, 0, true); for (const s of [-1, 1]) { mesa("silla-cafe", x + s * 0.95, z, s < 0 ? 90 : -90); o.asiento(x + s * 0.95, y + 0.46, z, s < 0 ? 90 : -90); } } }
  else if (l.dentro === "salud") { mostrador(-4.6, -1, 4); o.caja("liso", "#ffffff", 4, y, -3.4, 2.2, 0.75, 1, { solido: true }); o.caja("liso", "#bfe3dc", 4, y + 0.75, -3.4, 2.2, 0.12, 1); mesa("armario", 6.6, -4.6); for (const x of [1.4, 2.3, 3.2]) { mesa("silla", x, 3.6, 180); o.asiento(x, y + 0.46, 3.6, 180); } for (const [w, a] of [[1.3, 0.4], [0.4, 1.3]] as const) o.caja("liso", "#2fa38f", 0, 2.6 - a / 2, -5.3, w, a, 0.06); }
  else if (l.dentro === "sala") { mesa("mesa-reunion", 0, -0.6, 0, 2); o.solido(0, y, -0.6, 3.4, 1.2, 1.8, 0, true); for (const x of [-1.2, 0, 1.2]) for (const s of [-1, 1]) { mesa("silla", x, -0.6 + s * 1.5, s < 0 ? 0 : 180); o.asiento(x, y + 0.46, -0.6 + s * 1.5, s < 0 ? 0 : 180); } mesa("estanteria-ancha", -5.4, -4.9); mesa("sofa", 5.3, 2.4, -90); o.hueco("pizarra", "actividades", txt("Qué hay esta semana"), 0, 2.4, -5.3, 0, 4, 1.6); }
  else { for (const x of [-4.6, 0, 4.6]) { mesa("mesa-oficina", x, -2.6, 180, 1.2); o.solido(x, y, -2.6, 1.8, 0.9, 0.9, 0, true); mesa("silla-oficina", x, -3.7); o.copia("portatil", x, y + 0.93, -2.6, 0, 1); mesa("silla", x, -1.3, 180); o.asiento(x, y + 0.46, -1.3, 180); } mesa("estanteria", 6.7, 2.4, -90); }
  o.interior = false;
}
function bici(o: Obra, x: number, y: number, z: number, g: number) { o.en(x, y, z, g, () => { for (const a of [-0.55, 0.55]) for (let i = 0; i < 10; i++) { const p = (i / 10) * Math.PI * 2, q = ((i + 1) / 10) * Math.PI * 2; o.barra("liso", "#2b2734", [a + Math.cos(p) * 0.34, 0.36 + Math.sin(p) * 0.34, 0], [a + Math.cos(q) * 0.34, 0.36 + Math.sin(q) * 0.34, 0], 0.05); } for (const [a, b] of [[[-0.55, 0.36, 0], [-0.15, 0.82, 0]], [[-0.15, 0.82, 0], [0.42, 0.84, 0]], [[0.42, 0.92, 0], [0.55, 0.36, 0]], [[-0.05, 0.38, 0], [-0.15, 0.9, 0]], [[-0.05, 0.38, 0], [0.42, 0.84, 0]], [[-0.55, 0.36, 0], [-0.05, 0.38, 0]]] as const) o.barra("liso", "#2fa38f", a, b, 0.05); o.caja("liso", "#2b2734", -0.15, 0.9, 0, 0.26, 0.05, 0.14); o.caja("liso", "#2b2734", 0.42, 0.92, 0, 0.05, 0.05, 0.5); }); }
function pisos(o: Obra, q: (typeof PISOS)[number]) {
  const w = 20, d = 12, alto = q.n * 3.2 + 0.6; o.caja("liso", q.c, 0, 0.1, 0, w, alto, d, { solido: true }); o.caja("liso", mezcla(q.c, "#4a3a4a", 0.35), 0, alto + 0.1, 0, w + 0.6, 0.4, d + 0.6); o.caja("piedra", mezcla(q.c, "#4a3a4a", 0.25), 0, 0.1, 0, w + 0.2, 0.8, d + 0.2);
  for (const s of [-1, 1]) for (let p = 0; p < q.n; p++) for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) { if (!p && !x) continue; const y = 1.2 + p * 3.2, z = s * (d / 2 + 0.02); o.caja("cristal", C.cristal, x, y, z, 1.6, 1.6, 0.06); if (o.lejos) continue; o.caja("liso", C.blanco, x, y - 0.12, z, 1.9, 0.12, 0.22); if (p && Math.abs(x) === 3.8) { o.losa("liso", C.blanco, x - 1.3, Math.min(z, z + s * 1.1), x + 1.3, Math.max(z, z + s * 1.1), y - 0.35, { grosor: 0.12, pisar: false }); o.caja("liso", mezcla(q.c, "#ffffff", 0.4), x, y - 0.35, z + s * 1.1, 2.6, 0.75, 0.07); o.bola("hoja", "#5f9e4a", x - 0.7, y + 0.5, z + s * 1.05, 0.35, 0.28, 0.25, { hex2: "#e2607f" }); } }
  for (const s of [-1, 1]) o.caja("madera", C.nogal, 0, 0.1, s * (d / 2 + 0.04), 1.6, 2.5, 0.1); if (!o.lejos) for (let i = 0; i < 4; i++) o.copia("mata", -7.5 + i * 5, alto + 0.5, 0, i * 40, 1.4);
}
function parque(o: Obra) {
  const y = 0.17, en = (id: keyof typeof EN_PARQUE) => EN_PARQUE[id];
  // La fuente: taza, columna y agua.
  o.torno("piedra", C.piedra, FUENTE.x, FUENTE.z, [[3.4, y], [3.4, 0.75], [3, 0.8], [3, 0.55]], 24, { tapa: false }); o.disco("agua", C.agua, FUENTE.x, 0.62, FUENTE.z, 3, 24); o.torno("piedra", C.blanco, FUENTE.x, FUENTE.z, [[0.5, y], [0.35, 1.5], [1.3, 1.9], [1.3, 2.05], [0.2, 2.1], [0.15, 2.7], [0.02, 2.8]], 16); o.cilindro(FUENTE.x, 0, FUENTE.z, 3.45, 1);
  // Baños públicos.
  o.en(en("banos").x, 0.1, en("banos").z, 0, () => { o.muro("liso", "#d9ebe6", -3.5, 2, 3.5, 2, 0, 3, [{ en: 1.8, ancho: 1.2, alto: 2.2 }, { en: 5.2, ancho: 1.2, alto: 2.2 }], { grosor: 0.25 }); o.caja("liso", "#d9ebe6", 0, 0, -1.9, 7, 3, 0.25, { solido: true }); for (const x of [-3.4, 0, 3.4]) o.caja("liso", "#d9ebe6", x, 0, 0, 0.25, 3, 3.9, { solido: true }); o.losa("liso", "#2fa38f", -3.9, -2.4, 3.9, 2.6, 3.25, { grosor: 0.25 }); if (!o.lejos) { o.letrero(txt("Baños"), 0, 2.65, 2.2, 0, 0.5, C.ciruela); o.interior = true; for (const s of [-1, 1]) { o.caja("liso", "#ffffff", s * 1.7, 0, -1.4, 0.5, 0.45, 0.6); o.caja("liso", "#ffffff", s * 2.9, 0.75, -0.2, 0.5, 0.15, 0.6); } o.interior = false; } });
  // Punto limpio: un contenedor de cada color.
  for (const [i, [hex, n]] of ([["#8a5a34", txt("Orgánico")], ["#e8c22c", txt("Envases")], ["#3d7fd0", txt("Papel")], ["#4f9e5a", txt("Vidrio")]] as const).entries()) { const x = en("punto-limpio").x - 3 + i * 2, z = en("punto-limpio").z; o.caja("liso", hex, x, y, z, 1.5, 1.35, 1.2, { solido: true }); o.caja("liso", mezcla(hex, "#ffffff", 0.2), x, y + 1.35, z, 1.6, 0.14, 1.3); if (!o.lejos) { o.caja("liso", "#2b2734", x, y + 0.95, z + 0.61, 0.8, 0.2, 0.03); o.letrero(n, x, y + 0.6, z + 0.64, 0, 0.2, "#ffffff"); } }
  // Huerto del barrio.
  for (const dx of [-4.5, 0, 4.5]) for (const dz of [-1.8, 1.8]) { const x = en("huerto-barrio").x + dx, z = en("huerto-barrio").z + dz; o.caja("madera", C.madera, x, y, z, 3.6, 0.42, 1.8, { solido: true }); o.caja("tierra", "#7a5236", x, y + 0.4, z, 3.3, 0.06, 1.5); if (!o.lejos) for (let i = 0; i < 4; i++) o.copia(["mata", "zanahoria", "hojas", "calabaza"][(i + (dx > 0 ? 1 : 0)) % 4]!, x - 1.2 + i * 0.8, y + 0.46, z, i * 60, 1); }
  // La Mesa Común: una cubierta de madera, una mesa larga y sitio para todos.
  o.en(en("mesa-comun").x, y, en("mesa-comun").z, 0, () => { for (const a of [-4.5, 4.5]) for (const b of [-2.8, 2.8]) o.caja("madera", C.nogal, a, 0, b, 0.28, 3, 0.28, { solido: true }); o.tejado("#c4566f", -5, -3.2, 5, 3.2, 3, 1.5, 0.5); o.caja("madera", C.roble, 0, 0.72, 0, 7, 0.1, 1.1); o.solido(0, 0, 0, 7, 0.82, 1.1, 0, true); for (const s of [-1, 1]) { o.caja("madera", C.madera, 0, 0.42, s * 1.15, 7, 0.08, 0.4); for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) o.asiento(x, 0.5, s * 1.15, s < 0 ? 0 : 180); } if (o.lejos) return; for (const x of [-3, -0.1, 3]) o.caja("madera", C.nogal, x, 0, 0, 0.14, 0.72, 0.8); for (const x of [-2.4, -0.8, 0.8, 2.4]) { o.copia("plato", x, 0.82, 0.3, 0, 1); o.copia("plato", x, 0.82, -0.3, 0, 1); } o.copia("olla", 0, 0.82, 0, 0, 1.3); o.letrero(txt("La Mesa Común"), 0, 2.7, -3.35, 180, 0.45, C.ciruela); });
  for (const [x, z, g] of [[30, 27, 0], [54, 27, 0], [30, 40, 180], [54, 40, 180], [14, 27, 0]] as const) { o.copia("banco", x, y, z, g, 1.15); o.asiento(x, y + 0.45, z, g); }
}
/** Marquesina: poste, banco y techo. Mira hacia +z. */
function parada(o: Obra, nombre: string) { o.caja("liso", "#d8d0c2", 0, -0.6, 0, 4.4, 0.65, 2, {}); for (const x of [-2, 2]) o.caja("liso", C.grafito, x, 0, -0.8, 0.1, 2.5, 0.1); o.doble("cristal", [-2, 0.4, -0.8], [2, 0.4, -0.8], [2, 2.3, -0.8], [-2, 2.3, -0.8], C.cristal); o.caja("liso", "#2fa38f", 0, 2.5, -0.1, 4.5, 0.14, 1.8); o.caja("madera", C.roble, 0, 0.42, -0.45, 3, 0.08, 0.45); if (o.lejos) return; o.asiento(0, 0.5, -0.45, 0); o.caja("liso", C.grafito, 2.7, 0, 0.5, 0.1, 2.6, 0.1); o.caja("liso", "#2fa38f", 2.7, 2.3, 0.5, 1.3, 0.55, 0.08); o.letrero("BUS", 2.7, 2.56, 0.56, 0, 0.34, "#ffffff"); o.letrero(nombre, 0, 2.57, 0.82, 0, 0.26, "#fff3d6"); }
/** El autobús, mirando hacia +z. */
function autobus(o: Obra) { const v = "#2fa38f"; o.caja("liso", v, 0, 0.45, 0, 2.5, 1.05, 9); o.caja("cristal", "#9fd0dc", 0, 1.5, 0, 2.44, 1.05, 8.9); o.caja("liso", "#f7f2ea", 0, 2.55, 0, 2.5, 0.35, 9); for (const x of [-1.24, 1.24]) for (const z of [-4.3, -2.2, 0, 2.2, 4.3]) o.caja("liso", "#f7f2ea", x, 1.5, z, 0.06, 1.05, 0.22); o.caja("liso", "#2c3f66", 0, 2.9, 0, 1.8, 0.08, 6); for (const x of [-1.12, 1.12]) for (const z of [-2.9, 2.9]) for (let i = 0; i < 10; i++) { const p = (i / 10) * Math.PI * 2, q = ((i + 1) / 10) * Math.PI * 2; o.doble("liso", [x * 1.13, 0.45, z], [x * 1.13, 0.45, z], [x * 1.13, 0.45 + Math.sin(p) * 0.45, z + Math.cos(p) * 0.45], [x * 1.13, 0.45 + Math.sin(q) * 0.45, z + Math.cos(q) * 0.45], "#2b2734"); } for (const x of [-0.85, 0.85]) { o.caja("luz", "#fff3c4", x, 0.75, 4.5, 0.4, 0.22, 0.06); o.caja("luz", "#e2503f", x, 0.75, -4.5, 0.4, 0.22, 0.06); } o.letrero(txt("BUS · 100 % ELÉCTRICO"), 1.27, 1.02, 0, 90, 0.36, "#ffffff"); o.letrero(txt("BUS · 100 % ELÉCTRICO"), -1.27, 1.02, 0, -90, 0.36, "#ffffff"); }

interface Trozo { id: string; x: number; z: number; r: number; hace: (o: Obra) => void; lejos: { e: pc.Entity; suelta(): void }; cerca: { hecho: Hecho; asientos: Asiento[]; suelta(): void } | null }
/** Lo que se ve distinto según cómo va la ciudad y a quién se ha ayudado. */
export interface EstadoCiudad { limpieza: number; bien: readonly string[] }
export class Ciudad {
  private readonly trozos: Trozo[] = []; private readonly fijos: { suelta(): void }[] = []; private readonly arboles: Hecho; private readonly bus: pc.Entity; private readonly adornos = new Map<string, pc.Entity>(); private t = 0;
  constructor(private readonly app: pc.Application, private readonly pintor: Pintor, private readonly raiz: pc.Entity, private readonly indice: Indice, private readonly alto: (wx: number, wz: number) => number, seed: number) {
    const suelo = this.obra("calles", "cerca", calles); this.fijos.push(suelo);
    for (const l of LOCALES) this.trozo(l.id, l.x, l.z, 10, (o) => o.en(l.x, 0, l.z, l.sur ? 0 : 180, () => localDe(o, l))); for (const [i, q] of PISOS.entries()) this.trozo(`pisos-${i}`, q.x, q.z, 12, (o) => o.en(q.x, 0, q.z, 0, () => pisos(o, q))); this.trozo("parque", PARQUE.x, PARQUE.z, 32, parque);
    for (const [id, p] of Object.entries(paradas(seed))) this.trozo(`parada-${id}`, p.x - CIUDAD.x, p.z - CIUDAD.z, 3, (o) => o.en(p.x - CIUDAD.x, this.alto(p.x, p.z) - CIUDAD.y + (id === "ciudad" ? 0.1 : 0.06), p.z - CIUDAD.z, p.ry, () => parada(o, { ciudad: txt("Ciudad"), campus: txt("Campus"), prado: txt("Prado"), muelle: txt("Muelle") }[id]!)));
    const b = new Obra("cerca", "arboles-ciudad", true), r = azar(61), planta = (n: string, x: number, z: number, s: number) => b.copia(n, OX + x, CIUDAD.y + 0.1, OZ + z, r() * 360, s, s, s, 0.35);
    for (let x = -70; x <= 70; x += 14) for (const z of [-57, 57]) planta(x % 28 ? "platano" : "jacaranda", x, z, 0.75 + r() * 0.2); for (const [x, z] of [[-72.5, -30], [-72.5, 30], [72.5, -34], [-10, -34], [10, -34], [-10, 34], [-47, 36], [-47, -36], [47, -36]] as const) planta("ginkgo", x, z, 0.75);
    for (const [x, z] of [[15, 20], [36, 17], [70, 28], [70, 42], [48, 54], [34, 55], [13, 38], [47, 44], [38, 44]] as const) planta(r() > 0.5 ? "platano" : "jacaranda", x, z, 0.85 + r() * 0.3);
    for (const x of [-68, -52, -33, -14, 14, 33, 52, 70]) for (const z of [-7.6, 7.6]) b.copia("farola", OX + x, CIUDAD.y + 0.1, OZ + z, z < 0 ? 0 : 180, 0.9);
    this.arboles = pintor.entidad(b, "arboles-ciudad", true); raiz.addChild(this.arboles.e); indice.poner("ciudad|arboles", b.solidos, b.suelos); this.fijos.push({ suelta: () => { this.arboles.suelta(); indice.quitar("ciudad|arboles"); } });
    this.bus = this.suelta("autobus", autobus); this.bus.enabled = true; this.hazAdornos();
  }
  /** Una entidad con el origen en la ciudad. */
  private obra(id: string, capa: Capa, hace: (o: Obra) => void) {
    const o = new Obra(capa, `ciudad-${id}`, true); o.en(OX, CIUDAD.y, OZ, 0, () => hace(o)); const hecho = this.pintor.entidad(o, `ciudad-${id}-${capa}`), l = capa === "lejos" ? null : ponLetras(this.app, o.letreros), k = `ciudad|${id}`; if (l) hecho.e.addChild(l.e); this.raiz.addChild(hecho.e); if (capa !== "lejos") this.indice.poner(k, o.solidos, o.suelos);
    return { e: hecho.e, hecho, asientos: o.asientos, suelta: () => { l?.suelta(); hecho.suelta(); if (capa !== "lejos") this.indice.quitar(k); } };
  }
  private trozo(id: string, x: number, z: number, r: number, hace: (o: Obra) => void) { this.trozos.push({ id, x, z, r, hace, lejos: this.obra(id, "lejos", hace), cerca: null }); }
  /** Algo que se mueve o se enciende: con su origen propio y sin paredes. */
  private suelta(id: string, hace: (o: Obra) => void) { const o = new Obra("cerca", id, true); hace(o); const h = this.pintor.entidad(o, id), l = ponLetras(this.app, o.letreros); if (l) h.e.addChild(l.e); this.raiz.addChild(h.e); h.e.setLocalPosition(OX, CIUDAD.y + 0.13, OZ); this.fijos.push({ suelta: () => { l?.suelta(); h.suelta(); } }); return h.e; }
  private hazAdornos() {
    const pon = (id: string, hace: (o: Obra) => void) => { const e = this.suelta(`adorno-${id}`, hace); e.enabled = false; this.adornos.set(id, e); }, r = azar(9);
    const sucio = (n: number) => (o: Obra) => { for (let i = 0; i < n; i++) { const c = i % 2, x = c ? 14 + r() * 56 : -70 + r() * 140, z = c ? 14 + r() * 42 : (r() > 0.5 ? 1 : -1) * (6 + r() * 4), hex = ["#e8c22c", "#c4566f", "#f4efe2", "#3d7fd0", "#8a5a34"][i % 5]!; if (i % 3) o.caja("liso", hex, x, 0, z, 0.18 + r() * 0.2, 0.1 + r() * 0.12, 0.16 + r() * 0.16, { ry: r() * 6 }); else o.bola("liso", "#3a3a44", x, 0.22, z, 0.32, 0.28, 0.32, { lados: 7, pisos: 4 }); } };
    pon("sucio", sucio(46)); pon("muy-sucio", sucio(90)); pon("flores", (o) => { for (let i = 0; i < 90; i++) { const a = r() * 6.28, q = 4.6 + r() * 2.6, junto = i < 60, x = junto ? FUENTE.x + Math.cos(a) * q : 14 + r() * 56, z = junto ? FUENTE.z + Math.sin(a) * q : 13.5 + r() * 2; if (junto && (Math.abs(x - FUENTE.x) < 2 || Math.abs(z - FUENTE.z) < 2)) continue; o.barra("hoja", "#4f8f3a", [x, 0, z], [x, 0.34, z], 0.04); o.bola("liso", ["#e2607f", "#f2c14b", "#b79be6", "#ffffff", "#ff8f5c"][i % 5]!, x, 0.4, z, 0.13, 0.09, 0.13, { lados: 6, pisos: 4 }); } });
    const puesto = (o: Obra, x: number, z: number, hex: string, rotulo: string) => { o.caja("madera", C.madera, x, 0, z, 3, 0.95, 0.9); for (const s of [-1, 1]) o.caja("madera", C.nogal, x + s * 1.45, 0, z - 0.4, 0.1, 2.4, 0.1); for (let i = 0; i < 6; i++) o.doble("liso", [x - 1.7 + i * 0.57, 2.1, z + 0.8], [x - 1.13 + i * 0.57, 2.1, z + 0.8], [x - 1.13 + i * 0.57, 2.55, z - 0.6], [x - 1.7 + i * 0.57, 2.55, z - 0.6], i % 2 ? "#fbf7ee" : hex); o.letrero(rotulo, x, 0.55, z + 0.47, 0, 0.3, "#fff3d6"); };
    pon("rosa", (o) => { puesto(o, -52.5, -8.3, "#c4566f", txt("Las tartas de Rosa")); for (const dx of [-0.9, 0, 0.9]) o.torno("liso", "#d9a25a", -52.5 + dx, -8.3, [[0.3, 0.96], [0.33, 1.1], [0.28, 1.16]], 14, { hex2: "#f0cf78" }); });
    pon("tomas", (o) => { puesto(o, -14.4, -8.6, "#4a5a6a", txt("Clases de relojería")); o.torno("liso", "#fbf7ee", -14.4, -8.6, [[0.05, 0.96], [0.06, 1.2]], 8); o.bola("liso", "#f0cf78", -14.4, 1.42, -8.6, 0.26, 0.26, 0.1); });
    pon("amina", (o) => { o.caja("madera", C.nogal, 35.4, 0, -9.6, 0.1, 1.3, 0.1); o.caja("liso", "#2fa38f", 35.4, 1.2, -9.6, 2, 0.7, 0.08); o.letrero(txt("Doctora Amina: pasa"), 35.4, 1.55, -9.54, 0, 0.18, "#ffffff"); });
    pon("bruno", (o) => { o.torno("madera", C.roble, 42, 23, [[2.2, 0], [2.2, 0.06]], 20); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; o.bola("luz", ["#ffd98a", "#ff9ecb", "#8fd0e4"][i % 3]!, 42 + Math.cos(a) * 2.3, 0.12, 23 + Math.sin(a) * 2.3, 0.09); } });
    pon("lia", (o) => { o.caja("madera", C.nogal, 54.4, 0, -9.8, 1.6, 1.5, 0.4); for (let i = 0; i < 12; i++) o.caja("liso", ["#c4566f", "#3d7fd0", "#d19a2c", "#4f9e5a"][i % 4]!, 53.8 + (i % 6) * 0.24, 0.25 + Math.floor(i / 6) * 0.65, -9.62, 0.16, 0.45, 0.1); o.letrero(txt("Libros para todos"), 54.4, 1.62, -9.58, 0, 0.2, C.ciruela); });
  }
  /** Cómo está hoy la ciudad. */
  pon(s: EstadoCiudad) { const ve = (id: string, v: boolean) => { const e = this.adornos.get(id); if (e) e.enabled = v; }; ve("sucio", s.limpieza < 45); ve("muy-sucio", s.limpieza < 20); ve("flores", s.limpieza >= 75); for (const id of ["rosa", "tomas", "amina", "bruno", "lia"]) ve(id, s.bien.includes(id)); }
  dentro(wx: number, wz: number) { return enCiudad(wx, wz, 2); }
  donde(wx: number, wz: number) { return enCiudad(wx, wz) ? txt("Ciudad") : null; }
  get asientos(): Asiento[] { return this.trozos.flatMap((t) => t.cerca?.asientos ?? []); }
  private carga(t: Trozo) { if (t.cerca || !this.pintor.listo) return; t.cerca = this.obra(t.id, "cerca", t.hace); t.lejos.e.enabled = false; }
  private lejania(t: Trozo, wx: number, wz: number) { return Math.max(0, Math.hypot(CIUDAD.x + t.x - wx, CIUDAD.z + t.z - wz) - t.r); }
  cargaYa(wx: number, wz: number) { for (const t of this.trozos) if (this.lejania(t, wx, wz) < 30) this.carga(t); }
  mira(wx: number, wy: number, wz: number, radio: number) {
    const x = wx - ORIGEN.x, z = wz - ORIGEN.z; this.arboles.reparte(x, wy, z, 30, radio * 2.4); let hecho = false;
    for (const t of this.trozos) { const d = this.lejania(t, wx, wz), r = Math.min(radio, 95); if (!t.cerca && d < r && !hecho) { this.carga(t); hecho = !!t.cerca; } else if (t.cerca && d > r * 1.35) { t.cerca.suelta(); t.cerca = null; t.lejos.e.enabled = true; } t.cerca?.hecho.reparte(x, wy, z, 26, 70); }
  }
  /** El autobús da la vuelta a la ciudad y se para un momento en cada lado. Si estás delante, espera. */
  actualiza(dt: number, wx: number, wz: number) {
    const v = 8, L = 4 * (AX + AZ), p = vuelta(this.t), cerca = Math.hypot(CIUDAD.x + p.x + p.dx * 6.5 - wx, CIUDAD.z + p.z + p.dz * 6.5 - wz) < 3.2; if (!cerca) this.t = (this.t + dt * v * p.k) % L;
    this.bus.setLocalPosition(OX + p.x, CIUDAD.y + 0.13, OZ + p.z); this.bus.setLocalEulerAngles(0, p.ry, 0);
  }
  destroy() { for (const t of this.trozos) { t.lejos.suelta(); t.cerca?.suelta(); } for (const f of this.fijos) f.suelta(); }
}
/** Dónde va el autobús tras `s` metros de vuelta, por el carril de su derecha. Frena a mitad de cada lado y en las esquinas. */
export function vuelta(s: number): { x: number; z: number; dx: number; dz: number; ry: number; k: number } {
  const lados = [[-AX, -AZ, 1, 0, 2 * AX], [AX, -AZ, 0, 1, 2 * AZ], [AX, AZ, -1, 0, 2 * AX], [-AX, AZ, 0, -1, 2 * AZ]] as const; let q = s % (4 * (AX + AZ)), i = 0; while (q > lados[i]![4]) { q -= lados[i]![4]; i++; }
  const [x, z, dx, dz, l] = lados[i]!, g = (a: number) => (Math.atan2(a % 4 === 0 ? 1 : a % 4 === 2 ? -1 : 0, a % 4 === 1 ? 1 : a % 4 === 3 ? -1 : 0) * 180) / Math.PI, borde = Math.min(q, l - q), giro = borde < 5 ? (q < 5 ? -(5 - q) / 10 : (5 - (l - q)) / 10) : 0;
  const parado = Math.abs(q - l / 2), k = parado < 10 ? Math.max(0.05, parado / 10) : borde < 9 ? 0.45 : 1; const actual = g(i); return { x: x + dx * q, z: z + dz * q, dx, dz, ry: actual - giro * 90, k };
}
/** Las paredes y el suelo de un local, para comprobar que se entra sin chocar. */
export function localesSolidos(l: Local) { const o = new Obra("cerca", "prueba", true); o.en(l.x, 0, l.z, l.sur ? 0 : 180, () => localDe(o, l)); return { solidos: o.solidos, suelos: o.suelos }; }
