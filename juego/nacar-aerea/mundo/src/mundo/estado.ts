// Estado persistente del mundo Nácar / Aérea: capacidades, sucesos, memorias de habitantes y posición segura.
import type { V3 } from '../motor/geometria.ts';

export const CLAVE_ESTADO = 'nacar-aerea-v1';
export const VERSION_ESTADO = 1;

export interface MemoriaHabitante {
  encuentros: number;
  temas: string[];
  recuerdos: string[];
  confianza: number;
}

export interface EstadoMundo {
  version: number;
  flags: Record<string, boolean | string>;
  capacidades: string[];
  memorias: Record<string, MemoriaHabitante>;
  descubiertas: string[];
  pos: V3;
  yaw: number;
  zona: string;
  seguro: V3;
  nombreBrote: string;
  tiempoJugado: number;
}

export function estadoInicial(): EstadoMundo {
  return {
    version: VERSION_ESTADO,
    flags: {},
    capacidades: [],
    memorias: {},
    descubiertas: [],
    pos: [0, 2.6, 24],
    yaw: Math.PI,
    zona: 'N01',
    seguro: [0, 2.6, 24],
    nombreBrote: 'Brote de marea',
    tiempoJugado: 0,
  };
}

export function normalizarEstado(bruto: unknown): EstadoMundo {
  const base = estadoInicial();
  if (!bruto || typeof bruto !== 'object') return base;
  const x = bruto as Partial<EstadoMundo>;
  if (x.version !== VERSION_ESTADO) return base;
  const vec = (v: unknown, alt: V3): V3 => {
    if (Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n))) return [v[0], v[1], v[2]] as V3;
    return alt;
  };
  return {
    version: VERSION_ESTADO,
    flags: x.flags && typeof x.flags === 'object' ? { ...x.flags } : {},
    capacidades: Array.isArray(x.capacidades) ? x.capacidades.filter((c): c is string => typeof c === 'string') : [],
    memorias: x.memorias && typeof x.memorias === 'object' ? { ...x.memorias } : {},
    descubiertas: Array.isArray(x.descubiertas) ? x.descubiertas.filter((c): c is string => typeof c === 'string') : [],
    pos: vec(x.pos, base.pos),
    yaw: typeof x.yaw === 'number' && Number.isFinite(x.yaw) ? x.yaw : base.yaw,
    zona: typeof x.zona === 'string' ? x.zona : base.zona,
    seguro: vec(x.seguro, base.seguro),
    nombreBrote: typeof x.nombreBrote === 'string' ? x.nombreBrote : base.nombreBrote,
    tiempoJugado: typeof x.tiempoJugado === 'number' && Number.isFinite(x.tiempoJugado) ? x.tiempoJugado : 0,
  };
}

export function cargarEstado(almacen: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): EstadoMundo {
  if (!almacen) return estadoInicial();
  try {
    const raw = almacen.getItem(CLAVE_ESTADO);
    return raw ? normalizarEstado(JSON.parse(raw)) : estadoInicial();
  } catch {
    return estadoInicial();
  }
}

export function guardarEstado(estado: EstadoMundo, almacen: Pick<Storage, 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): void {
  if (!almacen) return;
  try {
    almacen.setItem(CLAVE_ESTADO, JSON.stringify(estado));
  } catch {
    // Sin almacenamiento: el mundo sigue funcionando en esta sesión.
  }
}

export function tiene(estado: EstadoMundo, flag: string): boolean {
  return Boolean(estado.flags[flag]);
}

export function valor(estado: EstadoMundo, flag: string): string {
  const v = estado.flags[flag];
  return typeof v === 'string' ? v : '';
}

export function marcar(estado: EstadoMundo, flag: string, v: boolean | string = true): void {
  estado.flags[flag] = v;
}

export function darCapacidad(estado: EstadoMundo, capacidad: string): boolean {
  if (estado.capacidades.includes(capacidad)) return false;
  estado.capacidades.push(capacidad);
  return true;
}

export function descubrir(estado: EstadoMundo, zona: string): boolean {
  if (estado.descubiertas.includes(zona)) return false;
  estado.descubiertas.push(zona);
  return true;
}

export function memoria(estado: EstadoMundo, id: string): MemoriaHabitante {
  let m = estado.memorias[id];
  if (!m) {
    m = { encuentros: 0, temas: [], recuerdos: [], confianza: 0 };
    estado.memorias[id] = m;
  }
  return m;
}

export function recordar(estado: EstadoMundo, id: string, recuerdo: string): void {
  const m = memoria(estado, id);
  if (!m.recuerdos.includes(recuerdo)) m.recuerdos.push(recuerdo);
  if (m.recuerdos.length > 12) m.recuerdos.shift();
}

export function anotarTema(estado: EstadoMundo, id: string, tema: string): void {
  const m = memoria(estado, id);
  m.encuentros += 1;
  m.temas.push(tema);
  if (m.temas.length > 8) m.temas.shift();
}
