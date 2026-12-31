// CAMPUS_V1 - el suelo del campus: césped, paseos, plazas y huecos de agua, sin capas encimadas (así no parpadea).
import { AGUAS } from "./aguas";
import { CAMINOS, LIMITE, nivel, TERRAZAS, zona } from "./plano";
import { C, type Material, type Obra } from "./taller";

const COLORES: readonly (readonly [Material, string])[] = [["hierba", C.hierba], ["hierba", C.hierba2], ["piedra", C.losa], ["piedra", C.losa2], ["tierra", C.tierra], ["liso", "#000000"], ["tierra", "#e8d3a2"], ["piedra", C.blanco], ["piedra", C.lila], ["liso", "#3f86b8"], ["liso", "#c9764a"], ["hierba", "#a4c65c"], ["liso", "#6f5fa8"], ["liso", "#000000"]];
/** 5 es agua: no se pinta suelo. 13 lo pinta el edificio o la escalera de esa zona. */
export const S = { cesped: 0, cesped2: 1, losa: 2, borde: 3, tierra: 4, agua: 5, arena: 6, blanco: 7, lila: 8, azul: 9, naranja: 10, pasto: 11, goma: 12, nada: 13 } as const;
const W = LIMITE.x1 - LIMITE.x0, D = LIMITE.z1 - LIMITE.z0;
let hoja: Uint8Array | null = null;
/** El plano pintado: una casilla por metro. También lo usan el mapa y las pisadas. */
export function plano(): Uint8Array {
  if (hoja) return hoja; const g = new Uint8Array(W * D), R = (k: number, x0: number, z0: number, x1: number, z1: number) => { for (let z = Math.max(0, Math.round(z0) - LIMITE.z0); z < Math.min(D, Math.round(z1) - LIMITE.z0); z++) for (let x = Math.max(0, Math.round(x0) - LIMITE.x0); x < Math.min(W, Math.round(x1) - LIMITE.x0); x++) g[z * W + x] = k; };
  const O = (k: number, cx: number, cz: number, r: number, r0 = 0) => { for (let z = Math.floor(cz - r); z < cz + r; z++) for (let x = Math.floor(cx - r); x < cx + r; x++) { const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz); if (d < r && d >= r0) R(k, x, z, x + 1, z + 1); } };
  for (let z = LIMITE.z0; z < LIMITE.z1; z += 14) for (let x = LIMITE.x0; x < LIMITE.x1; x += 14) if ((((x - LIMITE.x0) / 14) + ((z - LIMITE.z0) / 14)) % 2) R(S.cesped2, x, z, x + 14, z + 14);
  for (const id of ["granja", "caballos"]) { const q = zona(id); R(S.pasto, q.x - q.w / 2, q.z - q.d / 2, q.x + q.w / 2, q.z + q.d / 2); }
  const caja = (c: (typeof CAMINOS)[number], e: number) => [Math.min(c.x0, c.x1) - (c.x0 === c.x1 ? c.ancho / 2 + e : 0), Math.min(c.z0, c.z1) - (c.z0 === c.z1 ? c.ancho / 2 + e : 0), Math.max(c.x0, c.x1) + (c.x0 === c.x1 ? c.ancho / 2 + e : 0), Math.max(c.z0, c.z1) + (c.z0 === c.z1 ? c.ancho / 2 + e : 0)] as const;
  for (const c of CAMINOS) if (c.tipo === "tierra") R(S.tierra, ...caja(c, 0)); for (const c of CAMINOS) if (c.tipo === "piedra") R(S.borde, ...caja(c, 1)); for (const c of CAMINOS) if (c.tipo === "piedra") R(S.losa, ...caja(c, 0));
  // Bases de edificios y plazas.
  const base = (id: string, m: number, k: number = S.losa) => { const q = zona(id); R(S.borde, q.x - q.w / 2 - m - 1, q.z - q.d / 2 - m - 1, q.x + q.w / 2 + m + 1, q.z + q.d / 2 + m + 1); R(k, q.x - q.w / 2 - m, q.z - q.d / 2 - m, q.x + q.w / 2 + m, q.z + q.d / 2 + m); };
  for (const id of ["torre", "biblioteca", "auditorio", "ferias", "comedor", "tecnologia", "creacion", "empresa", "vida"]) base(id, 3); base("principal", 6);
  for (const [id, z0, z1] of [["biblioteca", 78, 82], ["auditorio", -80, -78], ["ferias", -65, -61], ["tecnologia", -92, -78], ["creacion", -92, -78], ["empresa", 78, 92], ["vida", 78, 92]] as const) { const q = zona(id); R(S.losa, q.x - 9, z0, q.x + 9, z1); }
  // Plaza Central: gran alfombra de piedra con estrella y cuatro jardines.
  R(S.borde, -192, -66, -72, 66); R(S.losa, -191, -65, -72, 65); 
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { R(S.cesped, -132 + (sx > 0 ? 16 : -52), sz > 0 ? 30 : -54, -132 + (sx > 0 ? 52 : -16), sz > 0 ? 54 : -30); }
  R(S.losa, -192, -9, -154, 9); R(S.losa, -110, -9, -72, 9); R(S.nada, -72, -30, -58, 30); R(S.losa, -58, -60, -46, 60);
  // Patios y jardines.
  R(S.borde, 50, -26, 118, 26); R(S.losa, 51, -25, 117, 25); R(S.cesped, 60, -17, 108, -9); R(S.cesped, 60, 9, 108, 17); R(S.borde, 118, -26, 150, 26); R(S.losa, 119, -25, 150, 25);
   R(S.losa, 311, -30, 338, 30); R(S.blanco, 312, -1, 338, 1);
  // Deporte, pícnic, huerto, granja y caballos.
  R(S.goma, -55, -229, 95, -187); for (const x of [-42, -18, 6]) R(S.azul, x - 5, -218, x + 5, -198); R(S.naranja, 22, -218, 50, -198); R(S.lila, 58, -218, 86, -198); R(S.arena, -124, -224, -72, -188);
  R(S.losa, 110, -200, 206, -198); R(S.arena, 140, -228, 176, -214);
  R(S.tierra, 60, 190, 172, 262); R(S.tierra, -30, 200, 8, 216); R(S.arena, -140, 236, -92, 294); R(S.arena, -236, 236, -150, 294); R(S.losa, -236, 192, -96, 222); R(S.tierra, -236, 222, -96, 228);
  // Anfiteatro.
   R(S.losa, 176, -128, 200, -120);
  for (const a of AGUAS) if (a.r) O(S.agua, a.x0, a.z0, a.r); else R(S.agua, a.x0, a.z0, a.x1, a.z1);
  hoja = g; return g;
}
export const enPlano = (x: number, z: number) => { const i = Math.floor(x) - LIMITE.x0, j = Math.floor(z) - LIMITE.z0; return i < 0 || j < 0 || i >= W || j >= D ? 0 : plano()[j * W + i]!; };
/** Cortes en x: donde cambia la pendiente no se pueden juntar casillas. */
const CORTES = new Set(TERRAZAS.flatMap((t) => [t.desde - LIMITE.x0, t.hasta - LIMITE.x0]));
export function suelo(o: Obra) {
  const g = plano(), hecho = new Uint8Array(W * D);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const i = z * W + x; if (hecho[i]) continue; const k = g[i]!; if (k === S.agua || k === S.nada) { hecho[i] = 1; continue; }
    let w = 1; while (x + w < W && !CORTES.has(x + w) && g[i + w] === k && !hecho[i + w]) w++; let d = 1; fila: while (z + d < D) { for (let q = 0; q < w; q++) if (g[i + d * W + q] !== k || hecho[i + d * W + q]) break fila; d++; }
    for (let a = 0; a < d; a++) hecho.fill(1, i + a * W, i + a * W + w);
    const x0 = x + LIMITE.x0, z0 = z + LIMITE.z0, x1 = x0 + w, z1 = z0 + d, ya = nivel(x0 + 0.001), yb = nivel(x1 - 0.001), [m, hex] = COLORES[k]!; o.cara(m, [x0, ya, z1], [x1, yb, z1], [x1, yb, z0], [x0, ya, z0], hex);
  }
  // Paredes del borde, para que nunca se vea un hueco con el prado.
  for (let x = LIMITE.x0; x < LIMITE.x1; x += 13) { const a = nivel(x + 0.01), b = nivel(x + 12.99); for (const [z, s] of [[LIMITE.z1, 1], [LIMITE.z0, -1]] as const) if (s > 0) o.cara("hierba", [x, a - 4, z], [x + 13, b - 4, z], [x + 13, b, z], [x, a, z], C.hierba2, 0.9); else o.cara("hierba", [x + 13, b - 4, z], [x, a - 4, z], [x, a, z], [x + 13, b, z], C.hierba2, 0.9); }
  for (const [x, s] of [[LIMITE.x0, -1], [LIMITE.x1, 1]] as const) { const y = nivel(x); if (s > 0) o.cara("hierba", [x, y - 4, LIMITE.z1], [x, y - 4, LIMITE.z0], [x, y, LIMITE.z0], [x, y, LIMITE.z1], C.hierba2, 0.9); else o.cara("hierba", [x, y - 4, LIMITE.z0], [x, y - 4, LIMITE.z1], [x, y, LIMITE.z1], [x, y, LIMITE.z0], C.hierba2, 0.9); }
}
