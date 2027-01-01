// CAMPUS_V1 - entrada, plaza, torre, edificio principal y los dos primeros patios.
import { txt } from "../../../../i18n";
import { agua } from "./aguas";
import { arcada, banco, chorro, colgante, estanque, farola, FLORES, fuente, hilera, macizo, mesaReunion, puestoOficina, reunion, rincon, seto, soportal } from "./partes";
import { nivel } from "./plano";
import { C, mezcla, Obra, type V3 } from "./taller";

/** La A de AgntiaPro, de pie en el plano z=0: dos patas, el ángulo de dentro y un filo dorado. */
export function letraA(o: Obra, alto: number, media: number, grueso: number, fondo: number, hex: string = C.blanco, filo: string = C.oro, brillo = false) {
  const m = brillo ? "luz" : "liso", F = (a: readonly [number, number], b: readonly [number, number], g: number, c: string, mm: "luz" | "liso", f: number, dz = 0) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = (-dy / l) * g / 2, ny = (dx / l) * g / 2, h = f / 2, P = (p: readonly [number, number], s: number, z: number): V3 => [p[0] + nx * s, p[1] + ny * s, z + dz]; o.cara(mm, P(a, -1, h), P(b, -1, h), P(b, 1, h), P(a, 1, h), c); o.cara(mm, P(b, -1, -h), P(a, -1, -h), P(a, 1, -h), P(b, 1, -h), c, 0.95); o.doble(mm, P(a, 1, h), P(b, 1, h), P(b, 1, -h), P(a, 1, -h), c, 0.9); o.doble(mm, P(b, -1, h), P(a, -1, h), P(a, -1, -h), P(b, -1, -h), c, 0.86); o.doble(mm, P(a, -1, h), P(a, 1, h), P(a, 1, -h), P(a, -1, -h), c, 0.9); o.doble(mm, P(b, -1, h), P(b, 1, h), P(b, 1, -h), P(b, -1, -h), c, 1); };
  const cu = alto * 0.34; for (const s of [-1, 1]) { F([s * media, 0], [0, alto], grueso, hex, m, fondo); F([s * media * 0.93, alto * 0.04], [0, cu], grueso * 0.72, hex, m, fondo * 0.86); if (filo) { F([s * media * 1.0, 0], [0, alto], grueso * 0.16, filo, "luz", fondo + 0.12); } }
  o.bola(m, hex, 0, alto, 0, grueso * 0.55, grueso * 0.55, fondo * 0.5, { lados: 10, pisos: 6 }); o.bola(m, hex, 0, cu, 0, grueso * 0.42, grueso * 0.42, fondo * 0.44, { lados: 10, pisos: 6 });
}

export function entrada(o: Obra) {
  const y = nivel(-330);
  // La puerta: una A monumental de 34 m. Se entra por debajo.
  o.en(-326, y, 0, 90, () => letraA(o, 34, 17, 3, 4)); for (const s of [-1, 1]) { o.solido(-326, y, s * 16.5, 5, 6, 4.2); o.caja("piedra", C.blanco, -326, y, s * 17, 7, 1.4, 6); o.caja("liso", C.oro, -326, y + 1.4, s * 17, 6.4, 0.12, 5.4); }
  // Muros curvos que abrazan la llegada, con el nombre.
  for (const s of [-1, 1]) {
    let p: [number, number] = [-326, s * 20]; for (let i = 1; i <= 7; i++) { const a = (i / 7) * 1.25, q: [number, number] = [-326 - Math.sin(a) * 9, s * (20 + (1 - Math.cos(a)) * 9 + i * 2.6)]; if (q[0] < -337) q[0] = -337; o.muro("liso", C.blanco, p[0], p[1], q[0], q[1], y, 5.2 - i * 0.25, [], { grosor: 0.8, cornisa: C.piedra }); { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; o.copia("cipres", mx + 4, y, mz + s * 1.5, i * 40, 0.8 + (i % 3) * 0.12); } p = q; }
    o.letrero(s > 0 ? "CAMPUS" : "AGNTIAPRO", -328.6, y + 3.1, s * 23.6, -90 - s * 8, 1.15, C.violeta);
    // Pabellón de bienvenida, con su mapa.
    o.en(-306, y, s * 29, s > 0 ? 180 : 0, () => { arcada(o, -6, 5, 6, 5, 0, { vano: 4, arranque: 2.8, alto: 5 }); o.muro("liso", C.blanco, 6, -4, -6, -4, 0, 5, [{ en: 6, ancho: 5, alto: 2.6, base: 1, arco: 1, cristal: true }]); for (const e of [-1, 1]) o.muro("liso", C.blanco, e * 6, e > 0 ? 5 : -4, e * 6, e > 0 ? -4 : 5, 0, 5, [{ en: 4.5, ancho: 4, alto: 3.6, arco: 1.4 }]); o.tejado(C.teja, -6, -4, 6, 5, 5, 2.4, 0.9); o.hueco("cartel", `mapa-${s > 0 ? "sur" : "norte"}`, txt("Mapa del campus"), 0, 2.3, -3.7, 0, 3.4, 2.6); if (o.cerca) { o.copia("jarron", -4.9, 0, 6.6); o.copia("jarron", 4.9, 0, 6.6); } for (const e of [-3.8, 3.8]) banco(o, e, -2.4, 0); });
  }
  // La avenida: canal largo con reflejo, surtidores y cuatro filas de jacarandas.
  const a = agua("entrada"); estanque(o, a.x0, a.z0, a.x1, a.z1, y, { borde: 0.8 }); hilera(a.x0 + 5, 0, a.x1 - 5, 0, 9.5, (x) => { for (const s of [-1, 1]) chorro(o, x, y - 0.1, s * 2.6, 1.7, 0.25, 4); });
  for (const s of [-1, 1]) {
    hilera(-312, s * 11.5, -206, s * 11.5, 10.6, (x, z, i) => { o.copia("jacaranda", x, y, z, i * 77, 0.95 + (i % 3) * 0.12, 1.02 + (i % 2) * 0.13); o.cilindro(x, y, z, 0.42, 3); if (!o.lejos) o.torno("piedra", C.blanco, x, z, [[1.15, y], [1.15, y + 0.28], [0.95, y + 0.28]], 12, { tapa: false }); });
    hilera(-318, s * 19, -204, s * 19, 11.4, (x, z, i) => { o.copia("jacaranda", x, y, z, i * 41 + 20, 1.12 + (i % 2) * 0.18); o.cilindro(x, y, z, 0.42, 3); });
    hilera(-306.7, s * 7.4, -211, s * 7.4, 21.2, (x, z) => farola(o, x, z, y)); hilera(-296, s * 12.6, -217, s * 12.6, 21.2, (x, z) => banco(o, x + 5.3, z, s > 0 ? 180 : 0, y)); hilera(-301.4, s * 15.8, -216.6, s * 15.8, 21.2, (x, z) => o.copia("estandarte", x, y, z, 0));
    seto(o, -320, s * 22.6, -200, s * 22.6, 1, y); macizo(o, -312, s * 17.3 - 0.9, -206, s * 17.3 + 0.9, y, ["lavanda", "lavanda", "flor-morada", "flor-oro"], 1.35);
  }
}

export function plaza(o: Obra) {
  const y = nivel(-132); o.en(-132, y, 0, 0, () => {
    fuente(o, 0, 0, 0, 10.5, 3); if (!o.lejos) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const c = Math.cos(a), s = Math.sin(a); let p: V3 = [c * 9.8, 0.75, s * 9.8]; for (let k = 1; k <= 6; k++) { const t = k / 6, r = 9.8 - t * 6.2, q: V3 = [c * r, 0.75 + 3.3 * 4 * t * (1 - t) * 0.9, s * r]; o.barra("agua", "#effaff", p, q, 0.075); p = q; } }
    if (!o.lejos) for (const [r, r0, c] of [[34, 31.6, C.blanco], [31.6, 30.4, C.lila], [30.4, 24, C.losa2], [23, 21.6, C.blanco], [21.4, 21, C.oro]] as const) o.disco("piedra", c, 0, 0.018, 0, r, 72, 0, r0);
    // Estrella de piedra alrededor de la fuente.
    if (!o.lejos) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16, d = a - Math.PI / 16, R = i % 2 ? 17.5 : 20; o.cara("liso", [Math.cos(d) * 12, 0.02, Math.sin(d) * 12], [Math.cos(b) * 12, 0.02, Math.sin(b) * 12], [Math.cos(a) * R, 0.02, Math.sin(a) * R], [Math.cos(a) * R, 0.02, Math.sin(a) * R], i % 2 ? C.oroClaro : C.lila); o.cara("liso", [Math.cos(a) * R, 0.02, Math.sin(a) * R], [Math.cos(a) * R, 0.02, Math.sin(a) * R], [Math.cos(b) * 12, 0.02, Math.sin(b) * 12], [Math.cos(d) * 12, 0.02, Math.sin(d) * 12], i % 2 ? C.oro : "#9f7fd8"); }
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * Math.PI * 2, x = Math.cos(a) * 27, z = Math.sin(a) * 27; if (i % 3 === 1) farola(o, x, z); else banco(o, x, z, (Math.atan2(-Math.cos(a), -Math.sin(a)) * 180) / Math.PI + 180); }
    // Cuatro jardines con setos, flores y árboles dorados.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x0 = sx > 0 ? 24 : -52, x1 = x0 + 28, z0 = sz > 0 ? 33 : -54, z1 = z0 + 21; seto(o, x0, z0, x1, z0, 0.7); seto(o, x0, z1, x1, z1, 0.7); seto(o, x0, z0, x0, z1, 0.7); seto(o, x1, z0, x1, z1, 0.7);
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; for (const [dx, dz] of [[-9, -5.5], [9, -5.5], [-9, 5.5], [9, 5.5]] as const) { o.copia("ginkgo", cx + dx, 0, cz + dz, dx * 30, 1.05 + (dx > 0 ? 0.12 : 0)); o.cilindro(cx + dx, 0, cz + dz, 0.35, 3); } o.copia("platano", cx, 0, cz, sx * 50, 1.15); o.cilindro(cx, 0, cz, 0.5, 4);
      macizo(o, x0 + 1.4, z0 + 1.2, x1 - 1.4, z0 + 3, 0, ["flor-morada", "flor-lila", "lavanda"], 1.05); macizo(o, x0 + 1.4, z1 - 3, x1 - 1.4, z1 - 1.2, 0, ["flor-oro", "flor-amarilla", "rosal"], 1.05); if (!o.lejos) for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28; o.copia("boj", cx + Math.cos(a) * 4, 0, cz + Math.sin(a) * 4, 0, 0.9); }
    }
    // Dos soportales de 116 m a los lados, con terraza encima.
    for (const s of [-1, 1]) { const Z = s * 57.5; soportal(o, -58, Z, 58, Z, 0, 6.5, s > 0 ? 1 : -1, { vano: 5.8, arranque: 4, flecha: 2.6, alto: 7.8, doble: true, marco: C.oro }); arcada(o, -58, s * 64, 58, s * 64, 0, { vano: 5.8, arranque: 4, flecha: 2.6, alto: 7.8 }); hilera(-55, s * 61, 55, s * 61, 11.6, (x, z, i) => { if (!o.lejos) { if (i % 2) banco(o, x + 2.9, z + s * 1.4, s > 0 ? 180 : 0); else o.copia("jarron", x, 0, z); o.interior = true; colgante(o, x, 6.6, z, 0.55, 0.8); o.interior = false; } });
      for (const a of [[-58, -58], [58, 58]] as const) o.baranda(a[0], Math.min(Z, s * 64), a[1], Math.max(Z, s * 64), 7.8); o.baranda(-58, Z, 58, Z, 8.14); o.baranda(-58, s * 64, 40.5, s * 64, 8.14); o.baranda(43, s * 64, 58, s * 64, 8.14); o.escalera("piedra", C.losa, 57, s * 66.2, 2.6, 14, 0, 7.8, { ry: -90, borde: C.oro }); o.losa("piedra", C.losa, 40.5, s > 0 ? 64 : -67.5, 43, s > 0 ? 67.5 : -64, 7.8, { grosor: 0.4 }); o.baranda(40.5, s * 64, 40.5, s * 67.5, 7.8); o.baranda(40.5, s * 67.5, 43, s * 67.5, 7.8); for (const x of [40.8, 42.8]) o.caja("liso", C.blanco, x, 0, s * 67.2, 0.4, 7.4, 0.4, { solido: true }); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { o.copia("palmera", sx * 55, 0, sz * 24, sx * 33, 1.25); o.cilindro(sx * 55, 0, sz * 24, 0.45, 3); o.copia("palmera", sx * 55, 0, sz * 16, sx * 70, 1.1); o.cilindro(sx * 55, 0, sz * 16, 0.45, 3); }
  });
  // La gran escalinata: 60 m de ancho hasta el edificio principal.
  const n = o.lejos ? 5 : 14, y0 = nivel(-72), dy = (nivel(-58) - y0) / n, dx = 14 / n; for (let i = 0; i < n; i++) { const x0 = -72 + dx * i, yy = y0 + dy * (i + 1); o.cara("piedra", [x0, yy, 30], [x0 + dx, yy, 30], [x0 + dx, yy, -30], [x0, yy, -30], C.blanco); o.cara("liso", [x0, yy - dy, -30], [x0, yy - dy, 30], [x0, yy, 30], [x0, yy, -30], C.piedra, 0.86); if (!o.lejos && i % 2 === 0) o.cara("liso", [x0 - 0.01, yy - 0.04, -30], [x0 - 0.01, yy - 0.04, 30], [x0 - 0.01, yy, 30], [x0 - 0.01, yy, -30], C.oro); }
  for (const s of [-1, 1]) for (const z of [30.6, 11]) { o.caja("piedra", C.blanco, -65, y0 - 0.2, s * z, 14.4, 3.2, 1.2, { solido: true }); if (!o.lejos) { o.copia("jarron", -71, y0 + 3, s * z, 0, 1.2); o.copia("jarron", -59, y0 + 3, s * z, 0, 1.2); } }
}

/** Ascensores: el botón único sube o baja. Coordenadas del campus. */
export const ASCENSORES: { x: number; z: number; y0: number; y1: number; nombre: string; dx: number; dz: number }[] = [];
export function torre(o: Obra) {
  const y = nivel(-86), H = 64; if (o.cerca) { ASCENSORES.splice(0, ASCENSORES.length, ...ASCENSORES.filter((q) => q.nombre !== "mirador")); ASCENSORES.push({ x: -86, z: -92, y0: y + 0.1, y1: y + H + 0.1, nombre: "mirador", dx: 0, dz: 4.6 }); }
  o.en(-86, y, -92, 0, () => {
    const a = 9, b = 5.6, r = (h: number) => a + (b - a) * Math.pow(h / H, 0.8);
    // Cuatro costillas blancas que se afinan, celosía de oro y cristal entre ellas.
    const n = o.lejos ? 4 : 16; for (let i = 0; i < n; i++) { const h0 = (H * i) / n, h1 = (H * (i + 1)) / n, r0 = r(h0), r1 = r(h1); for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) o.barra("liso", C.blanco, [sx * r0, h0, sz * r0], [sx * r1, h1, sz * r1], 2.1, 2.1);
      if (h0 < 7.5) continue; for (let k = 0; k < 4; k++) o.en(0, 0, 0, k * 90, () => { o.cara("cristal", [-r0, h0, r0 - 0.5], [r0, h0, r0 - 0.5], [r1, h1, r1 - 0.5], [-r1, h1, r1 - 0.5], C.lila); if (!o.lejos) { o.barra("liso", C.oro, [-r0, h0, r0], [0, h1, r1], 0.2); o.barra("liso", C.oro, [r0, h0, r0], [0, h1, r1], 0.2); } o.barra("liso", C.blanco, [-r1, h1, r1], [r1, h1, r1], 0.5); }); }
    o.caja("liso", mezcla(C.violeta, C.blanco, 0.25), 0, 0.1, 0, 5, H, 5, { sinFondo: true }); o.solido(0, 0, 0, 5.2, H - 0.5, 5.2);
    // Vestíbulo abierto con cuatro arcos.
    for (let k = 0; k < 4; k++) o.en(0, 0, 0, k * 90, () => o.muro("liso", C.blanco, -8.4, 8.6, 8.4, 8.6, 0, 8, [{ en: 8.4, ancho: 9, alto: 6.6, arco: 4, marco: C.oro }], { grosor: 0.7, cornisa: C.piedra }));
    o.cara("piedra", [-9, 0.06, 9], [9, 0.06, 9], [9, 0.06, -9], [-9, 0.06, -9], C.blanco); if (!o.lejos) { o.caja("liso", C.oro, 0, 0.1, 2.56, 2.4, 2.9, 0.1); o.caja("luz", C.luz, 0, 3.2, 2.6, 2.4, 0.12, 0.12); o.letrero(txt("Ascensor al mirador"), 0, 3.75, 2.7, 0, 0.42, C.blanco); for (const s of [-1, 1]) { o.copia("maceta", s * 5.6, 0.06, 5.6, 0, 1.8); banco(o, s * 5.5, -3, s * -90, 0.06); } o.hueco("pantalla", "vestibulo", txt("Pantalla de la torre"), 0, 2.4, -2.72, 180, 3.2, 1.9); }
    // Mirador: terraza volada a 64 m y la gran A encendida.
    o.torno("liso", C.blanco, 0, 0, [[8, H - 4], [12.2, H - 0.4], [12.4, H]], 4, { giro: Math.PI / 4, tapa: false }); const d = 8.6; o.losa("madera", C.roble, -d, -d, d, d, H + 0.05, { grosor: 0.4 }); for (const [p, q, u, v] of [[-d, -d, d, -d], [-d, d, d, d], [-d, -d, -d, d], [d, -d, d, d]] as const) o.baranda(p, q, u, v, H + 0.05, H + 0.05, { alto: 1.15 });
    o.caja("liso", C.blanco, 0, H, 0, 4.4, 3.4, 4.4, { solido: true }); if (!o.lejos) { o.caja("liso", C.oro, 0, H + 0.05, 2.25, 2, 2.6, 0.08); for (const s of [-1, 1]) banco(o, s * 6.6, 0, s * -90, H + 0.05); }
    for (const g of [0, 90]) o.en(0, H + 3.4, 0, g, () => letraA(o, 25, 6.4, 1.15, 1.15, C.blanco, C.oroClaro, false)); o.farol(0, H + 14, 0, 26);
  });
}

/** Los 12 despachos del Edificio Principal, por orden. */
export const DESPACHOS: readonly { id: string; nombre: string; x: number; z: number; norte: boolean }[] = (() => {
  const l = [["laia", "Laia"], ["marcos", "Marcos"], ["pedro", "Pedro"], ["ana-publicista", "Ana"], ["carla", "Carla"], ["antonio", "Antonio"], ["juan", "Juan"], ["lucas", "Gonzo"], ["muse", "Muse"], ["claude", "Bruma"], ["gemini", "Vértice"], ["gpt", "Umbral"]] as const;
  return l.map(([id, nombre], i) => ({ id, nombre, x: -31 + (i % 6) * 14, z: i < 6 ? -48.2 : 48.2, norte: i < 6 }));
})();
export function principal(o: Obra) {
  const y = nivel(0), F = 0.1, P = 7, T = 13.6, X0 = -38, X1 = 46, ZN = 54, N = 16; if (o.cerca) { ASCENSORES.splice(0, ASCENSORES.length, ...ASCENSORES.filter((q) => q.nombre !== "planta alta")); for (const s of [-1, 1]) ASCENSORES.push({ x: 40, z: s * 18.6, y0: y + F, y1: y + P, nombre: "planta alta", dx: -2.4, dz: 0 }); }
  o.en(0, y, 0, 0, () => {
    // ── Fachada de la plaza: pórtico de columnas de 12 m, arcos y la A en lo alto ──
    const col = Array.from({ length: 13 }, (_, i) => -51 + i * 8.5).filter((z) => Math.abs(z) > 0.1); for (const z of col) { o.copia("columnon", -44, 0, z, 0, 1, 11.6, 1); o.cilindro(-44, 0, z, 0.8, 11); }
    o.losa("piedra", C.losa, -46, -ZN, X0, ZN, T, { grosor: 1.6, techo: C.roble }); o.caja("liso", C.blanco, -45.4, T - 2, 0, 1.4, 2.6, ZN * 2 + 1.2); o.caja("liso", C.oro, -46.14, T - 0.5, 0, 0.1, 0.22, ZN * 2 + 1.2); o.caja("liso", C.piedra, -45.6, T + 0.6, 0, 2.2, 0.4, ZN * 2 + 2);
    o.letrero("AGNTIAPRO", -46.2, T - 1.15, 0, -90, 1.5, C.violeta); o.en(-43, T + 0.9, 0, 90, () => letraA(o, 17, 9.4, 1.7, 1.8)); if (!o.lejos) hilera(-43.8, -ZN + 2, -43.8, ZN - 2, 4.2, (_x, z) => { if (Math.abs(z) > 11) o.barra("madera", C.nogal, [-46, T - 1.75, z], [X0, T - 1.75, z], 0.3, 0.35); });
    const arcos = [-47, -38.5, -30, -21.5, -12.5, 0, 12.5, 21.5, 30, 38.5, 47]; o.muro("liso", C.blanco, X0, -ZN, X0, ZN, 0, T, arcos.map((z) => ({ en: z + ZN, ancho: Math.abs(z) < 1 ? 11 : 5.4, alto: Math.abs(z) < 1 ? 11 : 8.6, arco: Math.abs(z) < 1 ? 5 : 2.7, marco: C.oro, ...(Math.abs(z) < 13 ? (z ? { puerta: C.violeta } : {}) : { cristal: true }) })), { grosor: 0.7, zocalo: C.losa2 });
    if (!o.lejos) for (const s of [-1, 1]) for (const z of [6.2, 17, 34, 51]) { o.copia("jarron", -41, 0.05, s * z, 0, 1.35, 1.35, 1.35, 0.6); }
    // ── Muros de fuera ──
    const ven = (L: number, paso: number) => Array.from({ length: Math.floor(L / paso) }, (_, i) => i).flatMap((i) => { const en = (L - Math.floor(L / paso) * paso) / 2 + paso * (i + 0.5); return [{ en, ancho: 3.6, alto: 5, base: 0.9, arco: 1.8, cristal: true, marco: C.oro }]; });
    for (const s of [-1, 1]) { const m = (y0: number, alto: number, v: ReturnType<typeof ven>, c?: string) => (s < 0 ? o.muro("liso", C.blanco, X0, -ZN, X1, -ZN, y0, alto, v, { grosor: 0.6, ...(c ? { cornisa: c } : { zocalo: C.losa2 }) }) : o.muro("liso", C.blanco, X1, ZN, X0, ZN, y0, alto, v, { grosor: 0.6, ...(c ? { cornisa: c } : { zocalo: C.losa2 }) })); m(0, P - 0.4, ven(84, 7)); m(P - 0.4, T - P + 1.2, ven(84, 7).map((v) => ({ ...v, alto: 4, base: 1.3 })), C.piedra); }
    for (const s of [-1, 1]) { o.muro("liso", C.blanco, X1, s > 0 ? ZN : -N, X1, s > 0 ? N : -ZN, 0, P - 0.4, ven(38, 7.6), { grosor: 0.6, zocalo: C.losa2 }); o.muro("liso", C.blanco, X1, s > 0 ? ZN : -N, X1, s > 0 ? N : -ZN, P - 0.4, T - P + 1.2, ven(38, 7.6).map((v) => ({ ...v, alto: 4, base: 1.3 })), { grosor: 0.6, cornisa: C.piedra }); }
    // Este: tres arcos altísimos que enmarcan el estanque.
    o.muro("liso", C.blanco, X1, N, X1, -N, 0, 17.4, [{ en: 5.6, ancho: 8, alto: 13, arco: 5, marco: C.oro }, { en: 16, ancho: 9.6, alto: 15, arco: 6.4, marco: C.oro }, { en: 26.4, ancho: 8, alto: 13, arco: 5, marco: C.oro }], { grosor: 1, cornisa: C.piedra });
    // ── Cubiertas ──
    for (const s of [-1, 1]) { o.losa("piedra", C.losa, X0, s > 0 ? N : -ZN, X1, s > 0 ? ZN : -N, T, { grosor: 0.4, techo: C.blanco }); for (const [a, b] of [[X0, -12], [-8, 18], [22, X1]] as const) o.tejado(C.teja, a + 2, s > 0 ? 26 : -ZN + 2, b - 2, s > 0 ? ZN - 2 : -26, T + 0.8, 5, 1.1); if (!o.lejos) hilera(X0 + 5, s * 21.5, X1 - 5, s * 21.5, 9.4, (x, z) => o.copia("boj", x, T, z, 0, 1.2)); }
    // Bóveda de cristal sobre el gran vestíbulo: 27 m de alto.
    const bov = (t: number): [number, number] => [t * (N + 0.4), 17.4 + 9.6 * Obra.arco(t)], k = o.lejos ? 8 : 14; for (const s of [-1, 1]) o.muro("liso", C.blanco, s > 0 ? X1 : X0, s * N, s > 0 ? X0 : X1, s * N, T, 3.8, Array.from({ length: 12 }, (_, i) => ({ en: 3.5 + i * 7, ancho: 4.6, alto: 2.6, base: 0.5, arco: 1.2, cristal: true })), { grosor: 0.5, cornisa: C.piedra });
    for (let i = 0; i < k; i++) { const a = bov((i / k) * 2 - 1), b = bov(((i + 1) / k) * 2 - 1); o.doble("cristal", [X0, a[1], a[0]], [X1, a[1], a[0]], [X1, b[1], b[0]], [X0, b[1], b[0]], "#d5ecf4"); if (!o.lejos && i) o.barra("liso", C.blanco, [X0, a[1], a[0]], [X1, a[1], a[0]], 0.12); hilera(X0, 0, X1, 0, 7, (x, _z, j) => { if (!o.lejos || j % 2 === 0) o.barra("liso", j % 2 ? C.oro : C.blanco, [x, a[1], a[0]], [x, b[1], b[0]], 0.42, 0.55); }); }
    for (const x of [X0, X1]) for (let i = 0; i < k; i++) { const a = bov((i / k) * 2 - 1), b = bov(((i + 1) / k) * 2 - 1); o.doble("cristal", [x, 17.4, a[0]], [x, 17.4, b[0]], [x, b[1], b[0]], [x, a[1], a[0]], C.lavanda); }
    if (o.lejos) { o.cara("piedra", [X0, F, ZN], [X1, F, ZN], [X1, F, -ZN], [X0, F, -ZN], C.losa); return; }

    // ── Por dentro ──
    o.interior = true; o.losa("piedra", C.blanco, X0, -N, X1, N, F, { grosor: 0 }); for (const s of [-1, 1]) o.losa("madera", C.roble, X0, s > 0 ? N : -ZN, X1, s > 0 ? ZN : -N, F, { grosor: 0 });
    if (o.cerca) {
      // Dibujo del suelo del vestíbulo: rombos de la marca hacia el estanque.
      for (let i = 0; i < 9; i++) { const x = -32 + i * 9, q = (dx: number, dz: number, h: number): V3 => [x + dx, F + h, dz]; o.cara("piedra", q(-3.8, 0, 0.012), q(0, 5.4, 0.012), q(3.8, 0, 0.012), q(0, -5.4, 0.012), i % 2 ? C.lavanda : C.lila); o.cara("liso", q(-1.6, 0, 0.02), q(0, 2.3, 0.02), q(1.6, 0, 0.02), q(0, -2.3, 0.02), C.oro); }
      for (const s of [-1, 1]) for (const e of [-1, 1]) o.caja("liso", C.oro, 4, F, s * (7.4 + e * 0.35), 82, 0.012, 0.09);
      for (const s of [-1, 1]) {
        // Arcadas a los lados y galería alta con barandilla.
        arcada(o, X0 + 1, s * N, X1 - 1, s * N, F, { vano: 6.8, arranque: 3.7, flecha: 2.1, alto: 6.5, doble: true, marco: C.oro, cornisa: false }); const zi = s > 0 ? N : -ZN, zf = s > 0 ? ZN : -N; o.losa("madera", C.roble, X0, zi, X1, zf, P, { grosor: 0.5, techo: C.blanco });
        // Pasarela a la escalera y barandillas.
        o.losa("madera", C.roble, 18, s > 0 ? 10 : -N, 23, s > 0 ? N : -10, P, { grosor: 0.4 }); o.escalera("piedra", C.blanco, 4, s * 12.8, 4.6, 14, F, P, { ry: 90, borde: C.oro }); o.baranda(X0, s * N, 18, s * N, P); o.baranda(23, s * N, X1, s * N, P); o.baranda(23, s * 10.05, 23, s * N, P); o.baranda(18, s * 10.05, 23, s * 10.05, P); 
        hilera(X0 + 3.5, 0, X1 - 3.5, 0, 7, (x) => { o.caja("madera", C.nogal, x, P - 0.86, s * 35, 0.36, 0.38, 37.6); o.caja("madera", C.nogal, x, T - 0.75, s * 35, 0.36, 0.38, 37.6); }); for (const zz of [22, 30, 38, 46]) o.caja("madera", C.roble, 4, P - 0.62, s * zz, 83, 0.14, 0.2);
        arcada(o, X0 + 1, s * N, X1 - 1, s * N, P, { vano: 6.8, arranque: 3.4, flecha: 2, alto: 6.4, cornisa: false });
        // Despachos: uno por agente, con pared de cristal, puerta y nombre.
        o.muro("liso", C.blanco, X0, s * 42, X1, s * 42, P, 6.2, Array.from({ length: 6 }, (_, i) => [{ en: 3.2 + i * 14, ancho: 1.9, alto: 2.7 }, { en: 8.7 + i * 14, ancho: 7.4, alto: 2.7, cristal: true }]).flat(), { grosor: 0.2 }); for (let i = 1; i < 6; i++) o.muro("liso", C.blanco, X0 + i * 14, s > 0 ? 42 : -ZN, X0 + i * 14, s > 0 ? ZN : -42, P, 6.2, [], { grosor: 0.24 });
        // Ascensor.
        o.caja("liso", C.blanco, 42.6, F, s * 18.6, 2.6, T - 0.5, 3, { solido: true }); for (const h of [F, P]) { o.caja("liso", C.oro, 41.26, h, s * 18.6, 0.08, 2.5, 1.7); o.letrero(txt("Ascensor"), 41.18, h + 2.85, s * 18.6, -90, 0.3, C.violeta); }
        // Salas de reuniones abajo.
        const q = (a: number, b: number) => (s > 0 ? [a, b] : [-b, -a]) as [number, number]; const W = s > 0 ? "sur" : "norte"; for (const [i, x0, x1, za, zb] of [[1, 14, 28, 24, 37], [2, 31, 45, 24, 37], [3, 14, 28, 40, 53], [4, 31, 45, 40, 53]] as const) { const [z0, z1] = q(za, zb); reunion(o, `reunion-${W}-${i}`, txt("Sala {norte} {i}", { norte: W === "sur" ? txt("Sur") : txt("Norte"), i }), x0, z0, x1, z1, F, 3.6, i % 2 ? "o" : i === 2 ? (s > 0 ? "n" : "s") : (s > 0 ? "n" : "s")); }
        // Y arriba, tres peceras entre la galería y los despachos.
        for (const [i, x0, x1] of [[5, -30, -18], [6, -4, 8], [7, 26, 38]] as const) { const [z0, z1] = q(25, 35); reunion(o, `reunion-${W}-${i}`, txt("Sala {norte} {i}", { norte: W === "sur" ? txt("Sur") : txt("Norte"), i }), x0, z0, x1, z1, P, 3.6, s > 0 ? "n" : "s"); }
        o.letrero(s > 0 ? txt("Espacio de trabajo · Personas") : txt("Oficina abierta · Agentes"), -20, 5.7, s * (N - 0.3), s > 0 ? 180 : 0, 0.55, C.violeta); o.letrero(txt("Despachos"), 20.5, P + 5.55, s * (N - 0.3), s > 0 ? 180 : 0, 0.5, C.violeta);
      }
      for (const d of DESPACHOS) { o.letrero(d.nombre, d.x + (d.norte ? -3.8 : -3.8), P + 3.15, (d.norte ? -1 : 1) * 41.82, d.norte ? 0 : 180, 0.5, C.violeta); o.hueco("despacho", `despacho-${d.id}`, txt("Despacho de {nombre}", { nombre: d.nombre }), d.x, P, d.z, d.norte ? 0 : 180); o.hueco("pantalla", `despacho-${d.id}-pantalla`, txt("Pantalla de {nombre}", { nombre: d.nombre }), d.x + 6.7, P + 1.9, d.z, -90, 2.8, 1.6); }
      // Escultura colgante: la constelación de AgntiaPro.
      const pts: V3[] = Array.from({ length: 26 }, (_, i) => { const a = i * 2.39996, h = 1 - (i / 25) * 2, r = Math.sqrt(1 - h * h) * 5.4; return [-10 + Math.cos(a) * r * 1.3, 15.4 + h * 3.6, Math.sin(a) * r]; }); pts.forEach((p, i) => { o.bola(i % 4 ? "liso" : "luz", i % 4 === 1 ? C.violeta : i % 4 === 2 ? C.lila : i % 4 === 3 ? C.oro : C.luz, p[0], p[1], p[2], i % 4 ? 0.34 : 0.42, i % 4 ? 0.34 : 0.42, i % 4 ? 0.34 : 0.42, { lados: 10, pisos: 7 }); for (const j of [i + 3, i + 5]) if (pts[j]) o.barra("liso", C.oro, p, pts[j]!, 0.05); if (i % 6 === 0) o.barra("liso", C.grafito, p, [p[0], 25, p[2] * 0.5], 0.02); });
      // Recepción.
      o.caja("liso", C.blanco, -24, F, 0, 2.2, 1.1, 9, { solido: true, claro: true }); o.caja("madera", C.nogal, -24, F + 1.1, 0, 2.6, 0.09, 9.4); o.caja("liso", C.violeta, -25.12, F + 0.25, 0, 0.06, 0.6, 8.6); o.letrero(txt("Recepción"), -25.2, F + 0.55, 0, -90, 0.42, C.blanco); o.hueco("cartel", "mapa-vestibulo", txt("Mapa del campus"), -30, 2.4, 9.5, -90, 3, 2.3); o.hueco("pantalla", "bienvenida", txt("Pantalla de bienvenida"), -30, 2.4, -9.5, -90, 3.4, 2); for (const s of [-1, 1]) o.caja("liso", C.grafito, -29.9, F, s * 9.5, 0.2, 1.4, 0.2);
    }
    if (o.dentro) {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const e of [-1, 1]) puestoOficina(o, -31 + i * 11 + (j % 2) * 1.2, s * (27 + j * 7) + e * 0.85, e > 0 ? 0 : 180, F); hilera(-32, s * 23.4, 6, s * 23.4, 9.5, (x, z, i) => { if (i % 2) o.copia("maceta", x, F, z, i * 30, 1.8); else rincon(o, x, z - s * 0.6, F, s > 0 ? 180 : 0); }); hilera(-31, s * 53.2, 8, s * 53.2, 4.4, (x, z, i) => o.copia(i % 3 ? "estanteria-ancha" : "maceta", x, F, z, s > 0 ? 180 : 0, i % 3 ? 1.1 : 1.7));
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = -31 + i * 11 + (j % 2) * 1.2, z = s * (27 + j * 7), c = [C.lila, "#f1d9a8", "#cfe3d2", "#f3cfd6"][(i + j * 3) % 4]!; o.caja("liso", c, x, F + 0.005, z, 5.4, 0.02, 4.8); o.caja("liso", mezcla(c, C.violeta, 0.25), x, F, z, 1.9, 1.25, 0.07); colgante(o, x, 5.2, z, 0.75, 1.3); if ((i + j) % 3 === 0) { o.torno("liso", C.blanco, x + 4.6, z, [[0.75, F], [0.9, F + 0.6], [0.8, F + 0.6]], 12); o.copia((i + j) % 2 ? "ginkgo" : "naranjo", x + 4.6, F + 0.5, z, x * 13, (i + j) % 2 ? 0.52 : 1.25); o.cilindro(x + 4.6, F, z, 0.9, 1.2); } else if ((i + j) % 3 === 1) { o.copia("estanteria-ancha", x + 4.4, F, z, 90, 1.15); o.copia("maceta", x + 4.4, F, z + 1.7, 0, 1.6); } } hilera(-34, s * 19, 34, s * 19, 8.5, (x, z, i) => { if (i % 2) banco(o, x, z + s * 1.6, s > 0 ? 180 : 0, F); });
        // Planta alta: salón común con libros y café.
        for (const [x, g] of [[-12, 0], [14, 0]] as const) { rincon(o, x, s * 30, P, g + (s > 0 ? 180 : 0)); rincon(o, x + 6, s * 27.5, P, 90); } hilera(-35, s * 39.4, 42, s * 39.4, 7.7, (x, z, i) => o.copia(i % 2 ? "maceta" : "librero", x, P, z - s * (i % 2 ? 0 : 0.4), s > 0 ? 0 : 180, i % 2 ? 1.6 : 1, i % 2 ? 1.6 : 1, i % 2 ? 1.6 : 1, i % 2 ? 0.3 : { w: 2, h: 2.4, d: 0.4 }));
      }
      const acento = ["#e08a5a", "#3f5f9a", "#7d7a84", "#8a2f4c", "#e0607f", "#c9a13a", "#5f7f9a", "#3fae6a", "#b06ad8", "#d9825b", "#4f86e0", "#2f9f8a"]; DESPACHOS.forEach((d, i) => { const g = d.norte ? 0 : 180; o.en(d.x, P, d.z, g, () => { const c = acento[i]!; o.caja("liso", mezcla(c, "#ffffff", 0.55), 0, 0.01, 0.4, 6.4, 0.02, 5); o.copia("mesa-esquina", 0.6, 0, -1.6, 0, 1.05, 1, 1.05, { w: 2, h: 0.78, d: 1 }); o.copia("pantalla", 0.2, 0.77, -2.2, 0, 1.1); o.copia("portatil", 1.3, 0.77, -1.6, -60, 0.9); o.copia("silla-oficina", 0.1, 0, -3.1, 0, 1.05); o.asiento(0.1, 0.52, -3.1, 0); for (const s of [-1, 1]) { o.copia("butaca", s * 1.3, 0, 1.6, 180, 1); o.asiento(s * 1.3, 0.45, 1.6, 180); } o.copia("librero", -5.4, 0, -5.4, 0, 1, 1, 1, { w: 2, h: 2.4, d: 0.4 }); o.copia("librero", -3.3, 0, -5.4, 0, 1, 1, 1, { w: 2, h: 2.4, d: 0.4 }); o.copia("maceta", 5.6, 0, -4.8, i * 50, 1.7); o.copia("lampara-pie", -5.9, 0, 3.6, 0, 1.1); o.caja("liso", mezcla(c, "#ffffff", 0.78), 0, 0.022, 0.4, 5.6, 0.01, 4.2); o.caja("liso", mezcla(c, "#ffffff", 0.4), 0, 0.034, 0.4, 5.3, 0.01, 3.9); o.en(d.norte ? -6.6 : 6.6, 0, 0.6, d.norte ? 90 : -90, () => { o.caja("madera", C.nogal, 0, 1.2, 0, 3, 1.9, 0.06); o.caja("liso", mezcla(c, "#ffffff", 0.82), 0, 1.28, 0.03, 2.84, 1.74, 0.05); o.caja("liso", c, -0.55, 1.5, 0.06, 0.9, 1.2, 0.04); o.caja("liso", C.oro, 0.35, 1.9, 0.07, 0.75, 0.75, 0.04); o.caja("liso", C.violeta, 0.85, 1.45, 0.08, 0.42, 1, 0.04); o.caja("madera", C.nogal, 0, 0, 0.35, 2.6, 0.55, 0.45); for (let k = 0; k < 7; k++) o.caja("liso", [c, C.oro, C.violeta, C.blanco][(k + i) % 4]!, -1 + k * 0.13, 0.55, 0.35, 0.1, 0.28 + ((k * 7 + i) % 4) * 0.03, 0.22); o.copia("maceta", 0.9, 0.55, 0.35, i * 40, 0.8); }); colgante(o, 0.4, 5.6, -0.6, 0.6, 1.2); }); });
      // Vestíbulo: jardineras con árboles y sofás.
      for (const x of [-6, 12, 30]) for (const s of [-1, 1]) if (x < 10 || s) { const z = s * (x > 0 && x < 25 ? 4.6 : 8.2); if (x === 12) continue; o.torno("liso", C.blanco, x, z, [[1.6, F], [1.8, F + 0.65], [1.6, F + 0.65]], 16, { tapa: false }); o.disco("tierra", "#6f4d34", x, F + 0.6, z, 1.6, 16); o.copia("naranjo", x, F + 0.55, z, x * 9, 1.5); o.cilindro(x, F, z, 1.8, 0.8); } for (const x of [2, 20]) for (const s of [-1, 1]) rincon(o, x, s * 5.4, F, s > 0 ? 180 : 0); for (const s of [-1, 1]) { o.copia("silla-oficina", -22.2, F, s * 2.2, -90, 1); o.copia("pantalla", -24, F + 1.19, s * 2.2, 90, 0.8); }
    }
    o.interior = false;
  });
}

export function patioEstanque(o: Obra) {
  const y = nivel(84), a = agua("estanque"); estanque(o, a.x0, a.z0, a.x1, a.z1, y, { borde: 0.9 }); for (const x of [a.x0 + 2, a.x1 - 2]) chorro(o, x, y - 0.1, 0, 1.3, 0.5, 6);
  for (const s of [-1, 1]) { soportal(o, 52, s * 19.5, 116, s * 19.5, y, 5.5, s > 0 ? 1 : -1, { vano: 4.27, arranque: 3.4, flecha: 2.1, alto: 6.6, doble: true, marco: C.oro }); o.muro("liso", C.blanco, s > 0 ? 116 : 52, s * 25.2, s > 0 ? 52 : 116, s * 25.2, y, 6.6, Array.from({ length: 8 }, (_, i) => i === 3 || i === 4 ? { en: 4 + i * 8, ancho: 5, alto: 4.8, arco: 2 } : { en: 4 + i * 8, ancho: 4.2, alto: 3.2, base: 1.4, arco: 1.4, celosia: C.roble }), { grosor: 0.4 }); o.baranda(52, s * 19.5, 116, s * 19.5, y + 6.9);
    // Setos de arrayán, naranjos y flores.
    seto(o, 60, s * 8.6, 108, s * 8.6, 0.75, y, 1.2); hilera(63, s * 13, 105, s * 13, 7, (x, z, i) => { o.copia("naranjo", x, y, z, i * 50, 1.15); o.cilindro(x, y, z, 0.25, 2); }); macizo(o, 60.5, s > 0 ? 15 : -16.6, 107.5, s > 0 ? 16.6 : -15, y, ["lavanda", "flor-lila", "rosal", "lavanda"], 1.15); for (const x of [57, 111]) farola(o, x, s * 13, y); for (const x of [70, 84, 98]) { banco(o, x, s * 23.6, s > 0 ? 180 : 0, y); } }
  // Pórticos en los extremos, con celosía y cupulín.
  for (const [x, s] of [[116.6, 1], [51.6, -1]] as const) { if (s > 0) { arcada(o, x, -19.5, x, 19.5, y, { vano: 6.5, arranque: 4.6, flecha: 3.2, alto: 9.4, doble: true, marco: C.oro }); o.en(x, y + 9.4, 0, 90, () => { o.torno("teja", C.teja, 0, 0, [[4.4, 0.3], [3.7, 1.9], [2, 3.4], [0, 4.2]], o.lejos ? 8 : 16, { tapa: false }); o.bola("liso", C.oro, 0, 4.6, 0, 0.35); }); } }
}
/** Patio de la Fuente: un bosque de columnas finas alrededor del agua. */
export function patioFuente(o: Obra) {
  const y = nivel(134); fuente(o, 134, 0, y, 4.4, 2); if (!o.lejos) for (const g of [0, 90, 180, 270]) o.en(134, y, 0, g, () => { o.cara("agua", [-0.35, 0.03, 13], [0.35, 0.03, 13], [0.35, 0.03, 4.9], [-0.35, 0.03, 4.9], "#6fc4dc"); for (const s of [-1, 1]) o.caja("liso", C.oro, s * 0.42, 0, 9, 0.1, 0.05, 8.2); });
  const op = { vano: 2.6, arranque: 3.1, flecha: 1.5, alto: 5.6, doble: true, marco: C.oro } as const; for (const s of [-1, 1]) { soportal(o, 120.5, s * 13.5, 147.5, s * 13.5, y, 5.5, s > 0 ? 1 : -1, op); arcada(o, 120.5, s * 19, 147.5, s * 19, y, { ...op, vano: 3.9 }); arcada(o, 134 + s * 13.5, -13.5, 134 + s * 13.5, 13.5, y, op);
    o.en(134, y, s * 16.2, 0, () => { arcada(o, -4, s * -5, 4, s * -5, 0, { ...op, cornisa: false }); for (const e of [-1, 1]) arcada(o, e * 4, s * -5, e * 4, s * -2.7, 0, { ...op, vano: 2.3, cornisa: false }); o.tejado(C.teja, -4, s > 0 ? -5 : -2.7, 4, s > 0 ? 2.7 : 5, 5.9, 2.6, 0.6); }); for (const x of [124, 144]) { o.copia("naranjo", x, y, s * 9.5, x, 1.1); o.cilindro(x, y, s * 9.5, 0.25, 2); banco(o, x, s * 17.4, s > 0 ? 180 : 0, y); } if (!o.lejos) { o.copia("jarron", 128, y, s * 11.8); o.copia("jarron", 140, y, s * 11.8); } o.interior = true; hilera(123, s * 16.3, 145, s * 16.3, 5.5, (x, z) => colgante(o, x, y + 5, z, 0.4, 0.6)); o.interior = false; macizo(o, 120.5, s * 23.4 - 1.4, 147.5, s * 23.4 + 1.4, y, [...FLORES, "lavanda"], 1.1); }
}
export { mesaReunion };
