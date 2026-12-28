// Piezas visuales originales de Nácar y Aérea: paletas, algas, corales, faroles, conchas y arquitectura orgánica.
import { Malla, normaliza, polar, restar, type Color, type V3 } from '../../motor/geometria.ts';
import type { FocoDef } from '../../motor/focos.ts';

export const PAL = {
  petroleo: '#0c2a36', abismo: '#071a24', basalto: '#161b26', basaltoClaro: '#242b3a',
  jade: '#2fb39a', jadeOscuro: '#17665c', jadeClaro: '#7fe0c4',
  nacar: '#f1e5cf', nacarSombra: '#cbb9a4', perla: '#e9def0', perlaRosa: '#f3d4cf',
  ambar: '#ffb45c', ambarCalido: '#ffd28a', coral: '#ff7d6b', coralOscuro: '#b5483f',
  aguamarina: '#7ff2e6', turquesa: '#2fc7cf', violeta: '#8b6fd6', nieve: '#f7f3ea',
  arena: '#e6cf9f', arenaClara: '#f5e6c2', hierba: '#7fbf7a', hierbaOscura: '#4f8f58',
  cobre: '#c07a4e', ocre: '#d7a25c', rosa: '#ff9fb2', crema: '#ffe9c7',
};

export function rndSemilla(semilla: number): () => number {
  let s = semilla * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export interface EscenaVisual {
  id: string;
  malla: Malla;
  luces: FocoDef[];
  dinamicos?: Record<string, { malla: Malla; luces?: FocoDef[]; oculto?: boolean }>;
}

/** Alga alta de cinta, con nervio luminoso. Devuelve la punta. */
export function algaAlta(m: Malla, base: V3, alto: number, ancho: number, color: Color, luz: Color, semilla: number, o: { capa?: 'mate' | 'brillo'; fase?: number } = {}): V3 {
  const pts: V3[] = [];
  const n = 9;
  const fase = o.fase ?? semilla * 1.7;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([
      base[0] + Math.sin(t * 3.1 + fase) * ancho * 1.1 * t,
      base[1] + t * alto,
      base[2] + Math.cos(t * 2.2 + fase * 0.7) * ancho * 0.8 * t,
    ]);
  }
  const anchos = [0.12, 0.5, 0.85, 1, 0.95, 0.8, 0.6, 0.35, 0.15, 0.03].map((k) => k * ancho);
  m.cinta(pts, anchos, color, { capa: o.capa ?? 'mate', normalRef: normaliza([Math.cos(fase), 0.15, Math.sin(fase)]), colorFin: luz, doble: true });
  const nervio: V3[] = pts.map((p) => [p[0] + 0.03, p[1], p[2] + 0.03]);
  m.cinta(nervio, anchos.map((a) => Math.max(0.04, a * 0.12)), luz, { capa: 'brillo', normalRef: normaliza([Math.cos(fase), 0.15, Math.sin(fase)]), doble: true });
  return pts[n]!;
}

/** Hoja ancha bioluminiscente: lámina mate con borde y nervio encendidos. */
export function algaAncha(m: Malla, base: V3, largo: number, ancho: number, giro: number, color: Color, luz: Color, inclina = 0.5): V3 {
  const dir: V3 = [Math.cos(giro), 0, Math.sin(giro)];
  const pts: V3[] = [];
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const arco = Math.sin(t * Math.PI) * inclina * largo;
    pts.push([base[0] + dir[0] * t * largo, base[1] + arco * 0.75 + t * largo * 0.35, base[2] + dir[2] * t * largo]);
  }
  const anchos = [0.1, 0.55, 0.9, 1, 0.95, 0.7, 0.4, 0.08].map((k) => k * ancho);
  m.cinta(pts, anchos, color, { capa: 'mate', normalRef: [0, 1, 0.001], colorFin: luz, doble: true });
  const vein: V3[] = pts.map((p) => [p[0], p[1] + 0.03, p[2]]);
  m.cinta(vein, anchos.map((a) => Math.max(0.05, a * 0.1)), luz, { capa: 'brillo', normalRef: [0, 1, 0.001], doble: true });
  // Borde luminoso: dos cintas finas por los lados.
  for (const lado of [1, -1]) {
    const borde: V3[] = [];
    for (let i = 0; i <= n; i++) {
      const prev = pts[Math.max(0, i - 1)]!, next = pts[Math.min(n, i + 1)]!;
      const t = normaliza(restar(next, prev));
      const side = normaliza([t[2], 0, -t[0]]);
      const an = (anchos[i] ?? 0.3) / 2;
      borde.push([pts[i]![0] + side[0] * an * lado, pts[i]![1] + 0.02, pts[i]![2] + side[2] * an * lado]);
    }
    m.cinta(borde, 0.07, luz, { capa: 'brillo', normalRef: [0, 1, 0.001], doble: true });
  }
  return pts[n]!;
}

/** Farol vivo: tallo curvo, cápsula de nácar y núcleo encendido. Devuelve la posición de la luz. */
export function farolPlanta(m: Malla, base: V3, alto: number, giro: number, colorLuz: Color, o: { inclina?: number; apagado?: boolean } = {}): V3 {
  const inc = o.inclina ?? 0.35;
  const top: V3 = [base[0] + Math.cos(giro) * alto * inc, base[1] + alto, base[2] + Math.sin(giro) * alto * inc];
  const pts: V3[] = [
    base,
    [base[0] + Math.cos(giro) * alto * inc * 0.2, base[1] + alto * 0.35, base[2] + Math.sin(giro) * alto * inc * 0.2],
    [base[0] + Math.cos(giro) * alto * inc * 0.65, base[1] + alto * 0.72, base[2] + Math.sin(giro) * alto * inc * 0.65],
    top,
  ];
  m.tubo(pts, [0.16, 0.12, 0.09, 0.07], PAL.jadeOscuro, { lados: 6 });
  // Cápsula: pétalos de nácar alrededor de un núcleo brillante (o apagado).
  m.esfera(top, 0.5, o.apagado ? PAL.nacarSombra : PAL.nacar, { det: 6, seg: 8, escala: [1.15, 0.9, 1.15] });
  if (!o.apagado) m.esfera([top[0], top[1] + 0.05, top[2]], 0.62, colorLuz, { capa: 'brillo', det: 5, seg: 8, escala: [1.1, 0.55, 1.1] });
  else m.esfera([top[0], top[1] + 0.05, top[2]], 0.5, '#3d4e5c', { det: 5, seg: 8, escala: [1.0, 0.5, 1.0] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    m.caja([top[0] + Math.cos(a) * 0.56, top[1] - 0.02, top[2] + Math.sin(a) * 0.56], [0.2, 0.62, 0.08], PAL.nacarSombra, { giro: [0, -a, 0.35] });
  }
  return [top[0], top[1] - 0.05, top[2]];
}

/** Rama de coral orgánica con tres bifurcaciones y puntas luminosas. */
export function coralRama(m: Malla, base: V3, alto: number, radio: number, color: Color, luz: Color, semilla: number, nivel = 2): void {
  const r = rndSemilla(semilla);
  const crecer = (p: V3, dir: V3, largo: number, rad: number, n: number): void => {
    const pts: V3[] = [p];
    let cur = p;
    const pasos = 3;
    for (let i = 0; i < pasos; i++) {
      const d: V3 = normaliza([dir[0] + (r() - 0.5) * 0.5, dir[1] + 0.25, dir[2] + (r() - 0.5) * 0.5]);
      cur = [cur[0] + d[0] * largo / pasos, cur[1] + d[1] * largo / pasos, cur[2] + d[2] * largo / pasos];
      pts.push(cur);
    }
    m.tubo(pts, pts.map((_, i) => rad * (1 - (i / (pts.length - 1)) * 0.55)), color, { lados: 6, colorFin: luz });
    if (n > 0) {
      const ramas = 2 + Math.floor(r() * 2);
      for (let i = 0; i < ramas; i++) {
        const a = r() * Math.PI * 2;
        const d: V3 = normaliza([Math.cos(a) * 0.9, 0.55 + r() * 0.5, Math.sin(a) * 0.9]);
        crecer(cur, d, largo * (0.55 + r() * 0.2), rad * 0.6, n - 1);
      }
    } else {
      m.esfera(cur, rad * 0.75, luz, { capa: 'brillo', det: 4, seg: 6 });
    }
  };
  crecer(base, [0, 1, 0], alto, radio, nivel);
}

/** Concha o pabellón: cúpula acanalada con costillas y ventanas encendidas. */
export function pabellonConcha(m: Malla, base: V3, radio: number, alto: number, giro: number, color: Color, acento: Color, luz: Color, costillas = 9): void {
  const rx = Math.cos(giro), rz = Math.sin(giro);
  const baseC: V3 = [base[0], base[1] + alto * 0.5, base[2]];
  m.esfera(baseC, 1, color, { det: 8, seg: 14, escala: [radio, alto * 0.56, radio * 0.86], giro: [0.08, giro, 0.1] });
  // Costillas de nácar recorriendo la cúpula.
  for (let i = 0; i < costillas; i++) {
    const t = i / (costillas - 1);
    const x0 = (t - 0.5) * radio * 1.82;
    const pts: V3[] = [];
    for (let k = 0; k <= 7; k++) {
      const a = -0.25 + (k / 7) * 2.1;
      const r = Math.cos(a) * radio * 0.92;
      pts.push([
        base[0] + rx * x0 * Math.cos(a * 0.25) - rz * Math.sin(a) * r * 0.82 * Math.abs(x0) / radio,
        base[1] + alto * 0.5 + Math.sin(a) * alto * 0.52,
        base[2] + rz * x0 * Math.cos(a * 0.25) + rx * Math.sin(a) * r * 0.82 * Math.abs(x0) / radio,
      ]);
    }
    m.tubo(pts, 0.16, acento, { lados: 5, colorFin: color });
  }
  // Ventanas cálidas.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + giro;
    const wx = base[0] + Math.cos(a) * radio * 0.9;
    const wz = base[2] + Math.sin(a) * radio * 0.76;
    m.esfera([wx, base[1] + alto * 0.5, wz], 0.42, luz, { capa: 'brillo', det: 4, seg: 6, escala: [0.8, 1.25, 0.35], giro: [0, -a + Math.PI / 2, 0] });
    m.toro([wx, base[1] + alto * 0.5, wz], 0.5, 0.08, acento, { eje: 'z', seg: 14, segMenor: 5, giro: [0, -a + Math.PI / 2, 0] });
  }
  // Entrada en arco.
  const ex = base[0] + rx * radio * 0.98;
  const ez = base[2] + rz * radio * 0.82;
  m.toro([ex, base[1] + alto * 0.32, ez], alto * 0.28, 0.32, acento, { eje: 'z', seg: 14, segMenor: 6, arco: [0, Math.PI], giro: [0, -giro + Math.PI / 2, 0] });
  m.caja([ex + rx * 0.4, base[1] + alto * 0.2, ez + rz * 0.4], [1.8, alto * 0.35, 0.5], luz, { capa: 'brillo', giro: [0, -giro, 0] });
}

/** Arco orgánico de nácar con nervaduras. */
export function arcoNacar(m: Malla, base: V3, radio: number, giro: number, color: Color, acento: Color, luz?: Color): void {
  const rx = Math.cos(giro), rz = Math.sin(giro);
  const pts: V3[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    const x = Math.cos(a) * radio;
    pts.push([base[0] + rx * x, base[1] + Math.sin(a) * radio * 1.25, base[2] + rz * x]);
  }
  m.tubo(pts, pts.map((_, i) => 0.35 + 0.28 * Math.sin((i / 10) * Math.PI)), color, { lados: 7, colorFin: acento });
  if (luz) {
    const enh: V3[] = pts.map((p) => [p[0], p[1] - 0.55, p[2]]);
    m.tubo(enh, 0.1, luz, { capa: 'brillo', lados: 5 });
  }
}

/** Ventana luminosa a lo largo de una pared, útil en viviendas y talleres. */
export function ventana(m: Malla, pos: V3, tam: V3, giro: number, colorLuz: Color, marco: Color = PAL.nacarSombra): void {
  m.caja(pos, tam, colorLuz, { capa: 'brillo', giro: [0, giro, 0] });
  m.caja([pos[0], pos[1] + tam[1] * 0.55, pos[2]], [tam[0] * 1.15, tam[1] * 0.16, tam[2] * 0.4], marco, { giro: [0, giro, 0] });
  m.caja([pos[0], pos[1] - tam[1] * 0.55, pos[2]], [tam[0] * 1.15, tam[1] * 0.16, tam[2] * 0.4], marco, { giro: [0, giro, 0] });
}

/** Escalera curva de peldaños flotantes (decorativa, con función de altura para caminar). */
export function peldanos(m: Malla, centro: V3, radio: number, y0: number, y1: number, pasos: number, giro: number, color: Color, acento: Color): void {
  for (let i = 0; i < pasos; i++) {
    const t = i / (pasos - 1);
    const a = giro + t * Math.PI * 0.9;
    const p = polar(centro, radio * (0.75 + 0.25 * t), a, y0 + (y1 - y0) * t);
    m.disco(p, 0.62, i % 2 ? color : acento, { lados: 10, doble: true });
  }
}

/** Iluminación general de una sala: halos repartidos alrededor de un centro. */
export function lucesCirculo(luces: FocoDef[], centro: V3, radio: number, n: number, alto: number, tam: number, color: V3 | string, grupo?: string, fase = 0): void {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    luces.push({ pos: polar(centro, radio, a, alto), tam, color, pulso: 0.05, fase: fase + i * 0.7, grupo });
  }
}

/** Cable o cuerda tensada entre dos puntos con leve caída. */
export function cuerda(m: Malla, a: V3, b: V3, caida: number, color: Color, radio = 0.06, capa: 'mate' | 'brillo' = 'mate'): void {
  const pts: V3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - caida * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t]);
  }
  m.tubo(pts, radio, color, { lados: 5, capa });
}
