// CAMPUS_V1 - el plano del Campus AgntiaPro: dónde está, a qué altura y qué hay en cada sitio.
// Solo datos y matemáticas, sin motor: lo usan el terreno, los edificios, el mapa y las pruebas.
// Coordenadas del campus: x crece hacia el lago (este), z hacia el sur. (0,0) es el centro del edificio principal.
export const ORIGEN = { x: -730, z: 370 } as const;
/** Lo que ocupa el campus. Fuera de aquí el gran mundo no cambia. */
export const LIMITE = { x0: -338, x1: 338, z0: -238, z1: 318 } as const;
/** Franja en la que el suelo del campus se funde con el prado. */
export const BORDE = 26;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const suave = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Las terrazas: de la entrada a la plaza, arriba al edificio principal y bajando en jardines hasta el lago. */
export const TERRAZAS: readonly { desde: number; hasta: number; y0: number; y1: number }[] = [
  { desde: -204, hasta: -192, y0: 8.4, y1: 9.6 },
  { desde: -72, hasta: -58, y0: 9.6, y1: 12 },
  { desde: 150, hasta: 160, y0: 12, y1: 9.4 },
  { desde: 206, hasta: 216, y0: 9.4, y1: 6.8 },
  { desde: 262, hasta: 272, y0: 6.8, y1: 4.2 },
  { desde: 308, hasta: 318, y0: 4.2, y1: 2 },
];
export function nivel(x: number): number {
  let y = TERRAZAS[0]!.y0;
  for (const t of TERRAZAS) { if (x >= t.hasta) y = t.y1; else if (x > t.desde) return t.y0 + ((t.y1 - t.y0) * (x - t.desde)) / (t.hasta - t.desde); else break; }
  return y;
}
/** Cuánto manda el campus en un punto del mundo: 1 dentro, 0 fuera. */
export function pesoCampus(wx: number, wz: number): number {
  const x = wx - ORIGEN.x, z = wz - ORIGEN.z;
  if (x < LIMITE.x0 - BORDE || x > LIMITE.x1 + 14 || z < LIMITE.z0 - BORDE || z > LIMITE.z1 + BORDE) return 0;
  return Math.min(suave(LIMITE.x0 - BORDE, LIMITE.x0, x), suave(LIMITE.x1 + 14, LIMITE.x1, x), suave(LIMITE.z0 - BORDE, LIMITE.z0, z), suave(LIMITE.z1 + BORDE, LIMITE.z1, z));
}
/** Altura del suelo contando el campus. `h` es la del gran mundo. */
export function alturaCampus(wx: number, wz: number, h: number): number {
  const p = pesoCampus(wx, wz); if (p <= 0) return h;
  return h + (nivel(wx - ORIGEN.x) - h) * p;
}
/** El terreno del gran mundo se dibuja hundido bajo el campus, que pinta su propio suelo encima. */
export function hundido(wx: number, wz: number): number {
  const x = wx - ORIGEN.x, z = wz - ORIGEN.z, d = Math.min(x - LIMITE.x0, LIMITE.x1 - x, z - LIMITE.z0, LIMITE.z1 - z);
  return d <= 0 ? 0 : Math.min(1.6, d * 0.25);
}
export const dentroCampus = (wx: number, wz: number, margen = 0) => { const x = wx - ORIGEN.x, z = wz - ORIGEN.z; return x > LIMITE.x0 - margen && x < LIMITE.x1 + margen && z > LIMITE.z0 - margen && z < LIMITE.z1 + margen; };
/** ¿Cabe el campus en este mundo? Si alguien ya construyó en ese prado, sus piezas mandan y el campus no se pone. */
export const cabeCampus = (piezas: readonly { x: number; z: number }[]) => !piezas.some((p) => dentroCampus(p.x, p.z, BORDE));

export type TipoZona = "edificio" | "patio" | "jardin" | "exterior" | "plaza";
export interface Zona { id: string; nombre: string; corto: string; tipo: TipoZona; x: number; z: number; w: number; d: number; color: string; /** Dónde se queda uno al llegar. */ llegada: { x: number; z: number; ry: number } }
const z = (id: string, nombre: string, corto: string, tipo: TipoZona, x: number, zz: number, w: number, d: number, color: string, lx: number, lz: number, ry: number): Zona => ({ id, nombre, corto, tipo, x, z: zz, w, d, color, llegada: { x: lx, z: lz, ry } });
/** Todas las zonas, con su centro y su tamaño en metros. */
export const ZONAS: readonly Zona[] = [
  z("entrada", "Puerta y avenida de entrada", "Entrada", "plaza", -262, 0, 140, 44, "#b48be0", -334, 0, 90),
  z("plaza", "Plaza Central", "Plaza", "plaza", -132, 0, 120, 130, "#d9b75a", -184, 0, 90),
  z("torre", "Torre AgntiaPro", "Torre", "edificio", -86, -92, 24, 24, "#7a3fd0", -110, -68, 130),
  z("principal", "Edificio Principal", "Principal", "edificio", 0, 0, 92, 108, "#7a3fd0", -64, 0, 90),
  z("biblioteca", "Biblioteca", "Biblioteca", "edificio", -138, 112, 96, 60, "#b8862a", -138, 72, 0),
  z("auditorio", "Auditorio y salas de charlas", "Auditorio", "edificio", -148, -112, 80, 64, "#c4566f", -148, -72, 180),
  z("ferias", "Pabellón de Ferias", "Ferias", "edificio", -272, -96, 100, 62, "#e0803c", -272, -56, 180),
  z("comedor", "Cafetería, comedor y terrazas", "Comedor", "edificio", 184, 116, 40, 66, "#3f9b7a", 158, 116, 90),
  z("tecnologia", "Facultad de Tecnología", "Tecnología", "edificio", 4, -128, 72, 72, "#7a3fd0", 4, -86, 180),
  z("creacion", "Facultad de Creación", "Creación", "edificio", 96, -128, 72, 72, "#e2607f", 96, -86, 180),
  z("empresa", "Facultad de Empresa", "Empresa", "edificio", 4, 128, 72, 72, "#d19a2c", 4, 86, 0),
  z("vida", "Facultad de Ciencia y Vida", "Ciencia", "edificio", 96, 128, 72, 72, "#2fa38f", 96, 86, 0),
  z("estanque", "Patio del Estanque", "Estanque", "patio", 84, 0, 68, 52, "#4d9fc4", 50, 0, 90),
  z("fuente", "Patio de la Fuente", "Fuente", "patio", 134, 0, 30, 52, "#4d9fc4", 119, 0, 90),
  z("jardines", "Jardines en terrazas", "Jardines", "jardin", 232, 0, 150, 120, "#6fae4f", 164, 0, 90),
  z("mirador", "Mirador del Lago", "Mirador", "jardin", 326, 0, 30, 60, "#4d9fc4", 306, 0, 90),
  z("anfiteatro", "Anfiteatro y plaza de eventos", "Anfiteatro", "exterior", 226, -124, 92, 84, "#c4566f", 176, -124, 90),
  z("deporte", "Pistas de pádel y baloncesto", "Deporte", "exterior", 20, -208, 150, 44, "#3d7fd0", -40, -182, 0),
  z("calistenia", "Parque de calistenia", "Calistenia", "exterior", -98, -206, 56, 40, "#e0803c", -98, -184, 180),
  z("picnic", "Pícnic y barbacoa", "Pícnic", "exterior", 158, -206, 100, 44, "#8a9f3c", 112, -190, 90),
  z("huerto", "Huerto e invernadero", "Huerto", "exterior", 116, 226, 120, 80, "#6fae4f", 100, 184, 0),
  z("granja", "Granja", "Granja", "exterior", -12, 246, 110, 104, "#b5653a", -12, 188, 0),
  z("caballos", "Cuadras y picadero", "Caballos", "exterior", -166, 244, 150, 110, "#8a5f3a", -150, 184, 0),
  // Las esquinas del campus son de las criaturas que se montan.
  z("dinosaurios", "Valle de los Dinosaurios", "Dinosaurios", "exterior", -272, -190, 116, 84, "#5d8a3a", -211, -176, -90),
  z("dragones", "Nido de Dragones", "Dragones", "exterior", 250, -206, 72, 52, "#8a3fd8", 250, -176, 180),
  z("safari", "Pradera de los Gigantes", "Gigantes", "exterior", -294, 240, 76, 120, "#d08a34", -255, 200, -90),
  z("aves", "Atalaya de las Aves", "Aves", "exterior", 236, 244, 88, 106, "#e23b32", 185, 230, 90),
];
export const zona = (id: string): Zona => { const r = ZONAS.find((q) => q.id === id); if (!r) throw new Error(`No hay zona ${id}`); return r; };
/** En qué zona del campus está un punto del mundo. */
export function zonaEn(wx: number, wz: number): Zona | null {
  const x = wx - ORIGEN.x, zz = wz - ORIGEN.z; let mejor: Zona | null = null, area = Infinity;
  for (const q of ZONAS) if (Math.abs(x - q.x) <= q.w / 2 && Math.abs(zz - q.z) <= q.d / 2 && q.w * q.d < area) { mejor = q; area = q.w * q.d; }
  return mejor;
}

/** Los caminos: rectas anchas entre zonas. Se dibujan, se ven en el mapa y por ellos van los carteles. */
export interface Camino { x0: number; z0: number; x1: number; z1: number; ancho: number; tipo: "piedra" | "tierra" }
const c = (x0: number, z0: number, x1: number, z1: number, ancho: number, tipo: Camino["tipo"] = "piedra"): Camino => ({ x0, z0, x1, z1, ancho, tipo });
export const CAMINOS: readonly Camino[] = [
  c(-338, 0, -192, 0, 30),
  // Paseos largos, al norte y al sur, de la entrada al lago.
  c(-330, -58, -196, -58, 7), c(-196, -74, 322, -74, 8), c(-330, 58, -196, 58, 7), c(-196, 74, 322, 74, 8),
  c(-206, -76, -206, 76, 8),
  c(-54, -170, -54, 172, 8), c(50, -170, 50, 172, 8), c(150, -170, 150, 172, 8),
  c(-206, -170, 200, -170, 7), c(-250, 172, 200, 172, 7), c(-206, -170, -206, -76, 7), c(-206, 76, -206, 172, 7),
  c(-228, -58, -228, 58, 6),
  // Cruces de los jardines y paseo del lago.
  c(150, 0, 330, 0, 12), c(182, -74, 182, 60, 5), c(238, -62, 238, 62, 5), c(290, -190, 290, 180, 6), c(326, -150, 326, 150, 9),
  c(200, -170, 290, -170, 6), c(200, 172, 290, 172, 6),
  // Caminos de tierra: granja, caballos, huerto y pícnic.
  c(-150, 172, -150, 196, 5, "tierra"), c(-12, 172, -12, 200, 5, "tierra"), c(100, 172, 100, 262, 4, "tierra"), c(-76, 172, -76, 306, 5, "tierra"), c(50, 172, 50, 306, 5, "tierra"),
  c(-250, 306, 180, 306, 5, "tierra"), c(-250, 172, -250, 306, 5, "tierra"), c(180, 172, 180, 306, 5, "tierra"),
];
export const mundo = (x: number, zz: number) => ({ x: x + ORIGEN.x, z: zz + ORIGEN.z });
/** La zona en la que estás o, si estás en su puerta, la que tienes delante. */
export function zonaCerca(wx: number, wz: number, margen = 16): Zona | null {
  const dentro = zonaEn(wx, wz); if (dentro) return dentro;
  const x = wx - ORIGEN.x, zz = wz - ORIGEN.z; let mejor: Zona | null = null, d0 = margen;
  for (const q of ZONAS) { const d = Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w / 2), Math.max(0, Math.abs(zz - q.z) - q.d / 2)); if (d <= d0) { mejor = q; d0 = d; } }
  return mejor;
}
