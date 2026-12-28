// Datos y reglas puras del mundo Nácar / Aérea: coordenadas, terreno, islas, puentes, tirolinas, corrientes y zonas.
import type { V3 } from '../motor/geometria.ts';

export const NIVEL_MAR = 0;
export const ZONA_AEREA_DESDE = 140;

export type Ambiente = 'costa' | 'marClaro' | 'marMedio' | 'abismo' | 'umbral' | 'transito' | 'aerea';

export interface Zona {
  id: string;
  nombre: string;
  centro: V3;
  radio: number;
  ambiente: Ambiente;
  /** Punto seguro al entrar o reaparecer. */
  spawn: V3;
  yaw: number;
}

export const ZONAS: Zona[] = [
  { id: 'N01', nombre: 'Ensenada de la Aguja', centro: [0, 1, 18], radio: 34, ambiente: 'costa', spawn: [0, 2.6, 24], yaw: Math.PI },
  { id: 'N02', nombre: 'Jardín de los Faroles', centro: [0, -12, -34], radio: 27, ambiente: 'marClaro', spawn: [0, -9.5, -24], yaw: Math.PI },
  { id: 'N03', nombre: 'El Desfiladero del Canto', centro: [-26, -27, -72], radio: 30, ambiente: 'marMedio', spawn: [-25.5, -28, -66], yaw: Math.PI },
  { id: 'N04', nombre: 'Nácar · Plaza de las Mareas Menores', centro: [26, -44, -120], radio: 40, ambiente: 'abismo', spawn: [26, -48, -112], yaw: Math.PI },
  { id: 'N05', nombre: 'Archivo de la Ballena', centro: [60, -51, -168], radio: 23, ambiente: 'abismo', spawn: [60, -49, -154], yaw: Math.PI },
  { id: 'N06', nombre: 'La Sima del Umbral', centro: [20, -59, -214], radio: 30, ambiente: 'umbral', spawn: [20, -57.5, -198], yaw: Math.PI },
  { id: 'N07', nombre: 'El Barrio del Revés', centro: [-24, -38, -144], radio: 23, ambiente: 'abismo', spawn: [-18, -38, -132], yaw: Math.PI },
  { id: 'N08', nombre: 'Bazar de las Cosas Inútiles', centro: [4, -44, -150], radio: 16, ambiente: 'abismo', spawn: [4, -45, -146], yaw: Math.PI },
  { id: 'N09', nombre: 'El Comedor de las Tres Mareas', centro: [54, -44, -110], radio: 17, ambiente: 'abismo', spawn: [57.5, -34, -98.5], yaw: Math.PI },
  { id: 'N10', nombre: 'Jardines del Pulso Lento', centro: [-24, -17, -46], radio: 21, ambiente: 'marClaro', spawn: [-22, -16, -38], yaw: Math.PI },
  { id: 'N11', nombre: 'Clínica de las Aletas', centro: [-44, -22, -62], radio: 18, ambiente: 'marMedio', spawn: [-42, -21, -54], yaw: Math.PI },
  { id: 'N12', nombre: 'El Arrecife de los Resonadores', centro: [-46, -31, -98], radio: 21, ambiente: 'marMedio', spawn: [-44, -29, -88], yaw: Math.PI },
  { id: 'N13', nombre: 'Talleres de la Luz Tenaz', centro: [62, -41, -136], radio: 18, ambiente: 'abismo', spawn: [58, -40, -130], yaw: Math.PI },
  { id: 'N14', nombre: 'Mercado Vertical de las Corrientes', centro: [40, -52, -178], radio: 21, ambiente: 'abismo', spawn: [38, -50, -170], yaw: Math.PI },
  { id: 'N15', nombre: 'Cementerio de las Formas', centro: [58, -59, -206], radio: 22, ambiente: 'abismo', spawn: [56, -58, -196], yaw: Math.PI },
  { id: 'N16', nombre: 'El Umbral de Agua Doble', centro: [78, -62, -226], radio: 19, ambiente: 'abismo', spawn: [76, -61, -216], yaw: Math.PI },
  { id: 'N17', nombre: 'La Asamblea de los Tres Anillos', centro: [78, -50, -150], radio: 19, ambiente: 'abismo', spawn: [74, -49, -144], yaw: Math.PI },
  { id: 'N18', nombre: 'El Refugio de las Lámparas Lejanas', centro: [-56, -44, -176], radio: 23, ambiente: 'abismo', spawn: [-54, -43, -168], yaw: Math.PI },
  { id: 'A01', nombre: 'Aérea · Dársena del Alisio', centro: [20, 272, -200], radio: 26, ambiente: 'aerea', spawn: [20, 275.2, -204], yaw: Math.PI },
  { id: 'A02', nombre: 'El Arco de las Cuerdas', centro: [48, 268, -228], radio: 25, ambiente: 'aerea', spawn: [46, 270.2, -224], yaw: 2.6 },
  { id: 'A03', nombre: 'Jardín de las Semillas Huecas', centro: [58, 271, -190], radio: 24, ambiente: 'aerea', spawn: [56, 273.4, -194], yaw: 2.0 },
  { id: 'A04', nombre: 'La Aguja de Asteria', centro: [4, 275, -174], radio: 24, ambiente: 'aerea', spawn: [11.5, 279, -182.5], yaw: -0.74 },
  { id: 'A05', nombre: 'El refugio de Horizonte', centro: [150, 292, -320], radio: 30, ambiente: 'aerea', spawn: [150, 294, -320], yaw: 0 },
];

export const ZONA_POR_ID = new Map(ZONAS.map((z) => [z.id, z]));

const limitar = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const suave = (t: number): number => {
  const x = limitar(t, 0, 1);
  return x * x * (3 - 2 * x);
};
export const distancia2D = (ax: number, az: number, bx: number, bz: number): number => Math.hypot(ax - bx, az - bz);

function bump(x: number, z: number, cx: number, cz: number, r: number): number {
  const d = Math.hypot(x - cx, z - cz) / r;
  return d >= 1 ? 0 : (1 - d) * (1 - d);
}

export function costaZ(x: number): number {
  return 12 + 2.5 * Math.sin(x * 0.055) + 0.8 * Math.sin(x * 0.17);
}

/** Altura del terreno de Nácar y la costa: playa por encima de 0, fondo marino por debajo. */
export function alturaTerrenoNacar(x: number, z: number): number {
  const shore = costaZ(x);
  if (z > shore) {
    const t = z - shore;
    return Math.min(5.4, t * 0.16) + 0.22 * Math.sin(x * 0.22) * Math.min(1, t / 4) + 0.16 * Math.sin(z * 0.35);
  }
  const d = shore - z;
  let y = -0.35 - d * 0.30;
  y += 3.0 * bump(x, z, 0, -34, 26);
  y -= 7.5 * bump(x, z, -26, -72, 30);
  y += 2.4 * bump(x, z, 60, -168, 22);
  y += 6.8 * bump(x, z, 20, -214, 30);
  y += 2.0 * bump(x, z, -24, -46, 20);
  y += 1.5 * bump(x, z, 40, -178, 20);
  y += 9.5 * bump(x, z, 78, -226, 24);
  const plaza = 1 - Math.min(1, Math.hypot(x - 26, z + 120) / 26);
  const relieve = 0.85 * Math.sin(x * 0.14) * Math.sin(z * 0.11) + 0.4 * Math.sin(x * 0.31 + z * 0.17);
  y += relieve * (1 - plaza * 0.9);
  // Explanada de la ciudad: el terreno se aquieta hasta el nivel de la plaza (evita la hoya y deja verla desde el sur).
  const dPlaza = Math.hypot(x - 26, z + 120);
  if (dPlaza < 40) {
    const m = 1 - dPlaza / 40;
    const k = m * m * (3 - 2 * m);
    const yPlaza = -0.35 - (costaZ(26) + 120) * 0.30 - 7.0;
    y = y * (1 - k) + yPlaza * k;
  }
  return y;
}

/** Altura mínima del cuerpo en el agua (suelo marino más un margen). */
export function fondoNacar(x: number, z: number): number {
  return alturaTerrenoNacar(x, z) + 0.95;
}

export function enAerea(pos: V3): boolean {
  return pos[1] > ZONA_AEREA_DESDE;
}

/* ------------------------------- Aérea ------------------------------- */

export interface Isla {
  id: string;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  y: number;
  semilla: number;
  tono: string;
}

export const ISLAS: Isla[] = [
  { id: 'A01', cx: 20, cz: -200, rx: 13, rz: 14, y: 272, semilla: 11, tono: '#8fc38a' },
  { id: 'A02', cx: 48, cz: -228, rx: 14, rz: 12, y: 268, semilla: 23, tono: '#a7c98f' },
  { id: 'A03', cx: 58, cz: -190, rx: 14, rz: 12, y: 271, semilla: 37, tono: '#96c68f' },
  { id: 'A04', cx: 4, cz: -174, rx: 13, rz: 11, y: 275, semilla: 51, tono: '#a9c99a' },
  { id: 'A05', cx: 150, cz: -320, rx: 20, rz: 16, y: 292, semilla: 77, tono: '#b5c6b0' },
];

export const ISLA_POR_ID = new Map(ISLAS.map((i) => [i.id, i]));

export interface Plataforma {
  id: string;
  cx: number;
  cz: number;
  r: number;
  y: number;
  /** Solo estos tipos son pisables; los decorados no. */
  pisable?: boolean;
}

export const PLATAFORMAS: Plataforma[] = [
  { id: 'muelle-ascensor', cx: 20, cz: -214, r: 7.5, y: 272, pisable: true },
  { id: 'a01-practica-1', cx: 24.5, cz: -204, r: 2.6, y: 273.0, pisable: true },
  { id: 'a01-practica-2', cx: 25.2, cz: -203.2, r: 2.3, y: 274.1, pisable: true },
  { id: 'a01-practica-3', cx: 26.2, cz: -204.4, r: 2.6, y: 275.0, pisable: true },
  { id: 'a02-entreno', cx: 42.5, cz: -233.5, r: 4.2, y: 268.9, pisable: true },
  { id: 'a02-paso-1', cx: 49.2, cz: -219.6, r: 2.3, y: 269.3, pisable: true },
  { id: 'a02-paso-2', cx: 50.4, cz: -221.2, r: 2.2, y: 270.3, pisable: true },
  { id: 'a02-tirolina', cx: 52, cz: -223.6, r: 3.0, y: 271.5, pisable: true },
  { id: 'a03-aterrizaje', cx: 53.5, cz: -200.4, r: 3.0, y: 270.4, pisable: true },
  { id: 'a03-terraza-1', cx: 52.5, cz: -186, r: 4.0, y: 271.9, pisable: true },
  { id: 'a03-terraza-2', cx: 64, cz: -192, r: 3.8, y: 272.2, pisable: true },
  { id: 'a04-dais', cx: 4, cz: -174, r: 5.2, y: 276.0, pisable: true },
  { id: 'a04-anillo-1', cx: 10.6, cz: -174, r: 1.8, y: 275.5, pisable: true },
  { id: 'a04-anillo-2', cx: 12.1, cz: -174, r: 1.7, y: 276.3, pisable: true },
];

export interface Puente {
  id: string;
  desde: string;
  hasta: string;
  ancho: number;
  /** Flecha del arco: positivo cuelga, negativo se eleva. */
  flecha: number;
  tipo: 'estable' | 'flexible' | 'textil';
}

export const PUENTES: Puente[] = [
  { id: 'A01-A02', desde: 'A01', hasta: 'A02', ancho: 3.0, flecha: 0.4, tipo: 'estable' },
  { id: 'A02-A03', desde: 'A02', hasta: 'A03', ancho: 2.4, flecha: 0.7, tipo: 'flexible' },
  { id: 'A03-A04', desde: 'A03', hasta: 'A04', ancho: 2.6, flecha: -0.6, tipo: 'textil' },
  { id: 'A04-A01', desde: 'A04', hasta: 'A01', ancho: 3.0, flecha: 0.35, tipo: 'estable' },
];

export interface Extremos {
  a: V3;
  b: V3;
}

/** Extremos de un puente sobre los bordes de las dos islas. */
export function extremosPuente(p: Puente, margen = 0.86): Extremos {
  const A = ISLA_POR_ID.get(p.desde)!;
  const B = ISLA_POR_ID.get(p.hasta)!;
  const dx = B.cx - A.cx;
  const dz = B.cz - A.cz;
  const L = Math.hypot(dx, dz) || 1;
  const ux = dx / L, uz = dz / L;
  const ra = 1 / Math.hypot(ux / (A.rx * margen), uz / (A.rz * margen));
  const rb = 1 / Math.hypot(ux / (B.rx * margen), uz / (B.rz * margen));
  const a: V3 = [A.cx + ux * ra, A.y, A.cz + uz * ra];
  const b: V3 = [B.cx - ux * rb, B.y, B.cz - uz * rb];
  return { a, b };
}

export interface PasoPuente {
  puente: Puente;
  t: number;
  y: number;
  distanciaLateral: number;
}

export function sobrePuente(x: number, z: number): PasoPuente | null {
  for (const p of PUENTES) {
    const { a, b } = extremosPuente(p);
    const dx = b[0] - a[0], dz = b[2] - a[2];
    const L2 = dx * dx + dz * dz;
    const t = limitar(((x - a[0]) * dx + (z - a[2]) * dz) / L2, 0, 1);
    const px = a[0] + dx * t, pz = a[2] + dz * t;
    const lateral = Math.hypot(x - px, z - pz);
    if (lateral <= p.ancho / 2 + 0.05) {
      const base = a[1] + (b[1] - a[1]) * t;
      const arco = p.flecha * Math.sin(Math.PI * t);
      return { puente: p, t, y: base - arco, distanciaLateral: lateral };
    }
  }
  return null;
}

/** Altura pisable en Aérea: islas, muelle, plataformas y puentes. */
export function alturaSueloAerea(x: number, z: number): { y: number; lugar: string } | null {
  let mejor: { y: number; lugar: string } | null = null;
  for (const isla of ISLAS) {
    if (isla.id === 'A05') continue;
    const d = Math.hypot((x - isla.cx) / isla.rx, (z - isla.cz) / isla.rz);
    if (d < 0.96) {
      const domo = 0.25 * (1 - d * d);
      const micro = 0.08 * Math.sin(x * 0.7) * Math.cos(z * 0.6) * (d > 0.6 ? 1 : 0.3);
      const y = isla.y + domo + micro;
      if (!mejor || y > mejor.y) mejor = { y, lugar: isla.id };
    }
  }
  for (const p of PLATAFORMAS) {
    if (!p.pisable) continue;
    if (Math.hypot(x - p.cx, z - p.cz) <= p.r) {
      if (!mejor || p.y > mejor.y) mejor = { y: p.y, lugar: p.id };
    }
  }
  const pp = sobrePuente(x, z);
  if (pp && (!mejor || pp.y > mejor.y - 0.4)) {
    // El puente manda si se está sobre su tablero.
    mejor = { y: pp.y, lugar: pp.puente.id };
  }
  return mejor;
}

export interface Tirolina {
  id: string;
  nombre: string;
  zona: string;
  inicio: V3;
  fin: V3;
  radioUso: number;
}

export const TIROLINAS: Tirolina[] = [
  { id: 'tirolina-a01', nombre: 'Tirolina de práctica', zona: 'A01', inicio: [26.2, 276.0, -204.4], fin: [16.5, 273.2, -194.5], radioUso: 3.4 },
  { id: 'tirolina-a02', nombre: 'Tirolina del Alisio', zona: 'A02', inicio: [52, 272.9, -223.6], fin: [54, 271.6, -199.5], radioUso: 3.6 },
];

/** Punto de la tirolina en función del avance 0..1 (catenaria sencilla). */
export function puntoTirolina(t: Tirolina, avance: number): V3 {
  const x = t.inicio[0] + (t.fin[0] - t.inicio[0]) * avance;
  const z = t.inicio[2] + (t.fin[2] - t.inicio[2]) * avance;
  const yBase = t.inicio[1] + (t.fin[1] - t.inicio[1]) * avance;
  const caida = 1.1 * Math.sin(Math.PI * avance);
  return [x, yBase - caida, z];
}

export const PUNTOS_SEGUROS: { id: string; pos: V3 }[] = [
  { id: 'muelle', pos: [20, 272.3, -211] },
  { id: 'a01', pos: [20, 272.3, -202] },
  { id: 'a01-tirolina', pos: [18, 272.3, -195.5] },
  { id: 'a02', pos: [46, 268.3, -224] },
  { id: 'a02-arco', pos: [52, 271.7, -223] },
  { id: 'a03', pos: [56, 271.4, -196] },
  { id: 'a03-aterrizaje', pos: [54, 270.6, -199.5] },
  { id: 'a04', pos: [8, 275.4, -176] },
  { id: 'a04-dais', pos: [4, 276.2, -174] },
];

/* ----------------------------- Corrientes ---------------------------- */

export interface Corriente {
  id: string;
  nombre: string;
  a: V3;
  b: V3;
  radio: number;
  velocidad: number;
}

export const CORRIENTES: Corriente[] = [
  { id: 'c01', nombre: 'Corriente de la Ensenada', a: [0, -3, -4], b: [0, -10, -24], radio: 7, velocidad: 3.4 },
  { id: 'c02', nombre: 'Corriente del Jardín', a: [0, -12, -50], b: [-21, -22, -63], radio: 6, velocidad: 3.6 },
  { id: 'c03', nombre: 'Atajo del Canto', a: [-25, -32, -92], b: [-6, -38, -106], radio: 5.5, velocidad: 5.5 },
  { id: 'c04', nombre: 'Corriente de la Custodia', a: [24, -42, -146], b: [20, -55, -197], radio: 6.5, velocidad: 5.2 },
  { id: 'c05', nombre: 'Corriente del Mercado', a: [34, -48, -150], b: [40, -52, -170], radio: 5, velocidad: 4.2 },
  { id: 'c06', nombre: 'Corriente del Archivo', a: [38, -47, -142], b: [58, -50, -158], radio: 5, velocidad: 4.0 },
  { id: 'c07', nombre: 'Corriente del Abismo', a: [40, -54, -186], b: [56, -59, -198], radio: 5, velocidad: 4.2 },
];

/** Devuelve el empuje de la corriente en un punto, o cero. */
export function empujeCorriente(pos: V3): V3 {
  let out: V3 = [0, 0, 0];
  for (const c of CORRIENTES) {
    const dx = c.b[0] - c.a[0], dy = c.b[1] - c.a[1], dz = c.b[2] - c.a[2];
    const L2 = dx * dx + dy * dy + dz * dz;
    const t = limitar(((pos[0] - c.a[0]) * dx + (pos[1] - c.a[1]) * dy + (pos[2] - c.a[2]) * dz) / L2, 0, 1);
    const px = c.a[0] + dx * t, py = c.a[1] + dy * t, pz = c.a[2] + dz * t;
    const d = Math.hypot(pos[0] - px, pos[1] - py, pos[2] - pz);
    if (d < c.radio) {
      const f = (1 - d / c.radio) * (1 - d / c.radio);
      const L = Math.sqrt(L2) || 1;
      out = [out[0] + (dx / L) * c.velocidad * f, out[1] + (dy / L) * c.velocidad * f, out[2] + (dz / L) * c.velocidad * f];
    }
  }
  return out;
}

/* ------------------------------- Zonas ------------------------------- */

export function detectarZona(pos: V3): Zona | null {
  const aerea = enAerea(pos);
  let mejor: Zona | null = null;
  let mejorPuntaje = Infinity;
  for (const z of ZONAS) {
    if (z.id === 'A05') continue;
    const esAerea = z.id.startsWith('A');
    if (esAerea !== aerea) continue;
    const d = Math.hypot(pos[0] - z.centro[0], pos[1] - z.centro[1], pos[2] - z.centro[2]);
    const puntaje = d / z.radio;
    if (puntaje < mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = z;
    }
  }
  return mejor;
}

export function ambienteDe(pos: V3, forzado?: Ambiente): Ambiente {
  if (forzado) return forzado;
  if (enAerea(pos)) return 'aerea';
  if (Math.hypot(pos[0] - 20, pos[2] + 214) < 46 && pos[1] < -42) return 'umbral';
  if (pos[1] > -0.6) return 'costa';
  if (pos[1] > -16) return 'marClaro';
  if (pos[1] > -34) return 'marMedio';
  return 'abismo';
}

/** Utilidad para pruebas y editor: vector desde la cámara según yaw. */
export function direccionYaw(yaw: number): V3 {
  return [Math.sin(yaw), 0, Math.cos(yaw)];
}
