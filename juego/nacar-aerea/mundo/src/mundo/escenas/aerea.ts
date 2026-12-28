// Aérea: archipiélago celestial con islas flotantes, puentes, plataformas, tirolinas, cascadas, jardines y la Aguja de Asteria.
import { Malla, mezcla, normaliza, polar, restar, type Color, type V3 } from '../../motor/geometria.ts';
import type { FocoDef } from '../../motor/focos.ts';
import { PAL, rndSemilla, type EscenaVisual } from './comun.ts';
import { ISLAS, ISLA_POR_ID, PLATAFORMAS, PUENTES, extremosPuente, TIROLINAS, alturaSueloAerea, type Isla } from '../datos.ts';

function farolAereo(m: Malla, luces: FocoDef[], x: number, y: number, z: number, alto: number, color: Color, tam = 3.2): void {
  m.cilindro([x, y, z], 0.09, 0.06, alto, '#7d6a52', { lados: 5 });
  m.toro([x, y + alto - 0.2, z], 0.34, 0.12, PAL.ambar, { eje: 'y', seg: 10, segMenor: 5 });
  m.esfera([x, y + alto + 0.15, z], 0.3, color, { capa: 'brillo', det: 5, seg: 7 });
  m.cilindro([x, y + alto + 0.45, z], 0.36, 0.04, 0.34, PAL.cobre, { lados: 6 });
  luces.push({ pos: [x, y + alto + 0.18, z], tam, color, fuerza: 1.2, pulso: 0.06, fase: x * 0.4 + z });
}

function arbolAereo(m: Malla, x: number, y: number, z: number, alto: number, semilla: number, copa: Color, copaFin: Color): void {
  const r = rndSemilla(semilla);
  const giro = r() * 6.28;
  const pts: V3[] = [[x, y, z], [x + Math.cos(giro) * 0.5, y + alto * 0.45, z + Math.sin(giro) * 0.5], [x + Math.cos(giro) * 1.1, y + alto * 0.78, z + Math.sin(giro) * 1.1]];
  m.tubo(pts, [0.42, 0.3, 0.16], '#8a6f55', { lados: 7, colorFin: '#b59b7d' });
  const cx = pts[2]![0], cy = pts[2]![1];
  const cz = pts[2]![2];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + giro;
    const largo = alto * (0.55 + r() * 0.25);
    const hoja: V3[] = [[cx, cy, cz], [cx + Math.cos(a) * largo * 0.5, cy + largo * 0.32, cz + Math.sin(a) * largo * 0.5], [cx + Math.cos(a) * largo, cy + largo * 0.08, cz + Math.sin(a) * largo]];
    m.cinta(hoja, [0.24, 1.25 + r() * 0.4, 0.12], k % 3 === 0 ? copaFin : copa, { normalRef: [0, 1, 0], colorFin: copaFin, doble: true });
  }
  m.esfera([cx, cy + 0.45, cz], alto * 0.22, copaFin, { det: 4, seg: 6, escala: [1.3, 0.7, 1.3] });
}

function flores(m: Malla, r: () => number, x: number, y: number, z: number, n: number, colores: Color[]): void {
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, rad = r() * 4.5;
    const fx = x + Math.cos(a) * rad, fz = z + Math.sin(a) * rad;
    const alto = 0.25 + r() * 0.35;
    m.tubo([[fx, y, fz], [fx, y + alto, fz]], [0.035, 0.02], '#4f8a5c', { lados: 4 });
    const c = colores[Math.floor(r() * colores.length)]!;
    m.esfera([fx, y + alto + 0.08, fz], 0.11 + r() * 0.05, c, { capa: 'brillo', det: 4, seg: 5 });
  }
}

function cascada(m: Malla, luces: FocoDef[], x: number, yTop: number, z: number, dir: number, caida: number, ancho: number): void {
  const dx = Math.cos(dir), dz = Math.sin(dir);
  const pts: V3[] = [];
  for (let k = 0; k <= 10; k++) {
    const t = k / 10;
    const salto = Math.min(3.2, t * caida * 0.25) + t * 1.2;
    pts.push([x + dx * salto, yTop + 0.1 - t * caida, z + dz * salto]);
  }
  // Velo de agua y espuma.
  m.cinta(pts, pts.map((_, k) => ancho * (0.55 + (k / 10) * 0.7)), '#8fdbe8', { capa: 'membrana', normalRef: [dz, 0, -dx], colorFin: '#eaf8ff', doble: true });
  m.tubo(pts.map((p, k) => [p[0], p[1] + 0.1, p[2]] as V3), pts.map((_, k) => 0.26 - (k / 10) * 0.14), '#dff8ff', { capa: 'brillo', lados: 5, colorFin: '#ffffff' });
  const fin = pts[10]!;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.28;
    m.esfera([fin[0] + Math.cos(a) * 1.6, fin[1] + 0.4 + (i % 2) * 0.8, fin[2] + Math.sin(a) * 1.6], 1.1 + (i % 2) * 0.6, '#eaf4f8', { det: 4, seg: 7, escala: [1.4, 0.7, 1.2] });
  }
  luces.push({ pos: pts[5]!, tam: 9, color: '#bfeaf5', fuerza: 0.85, pulso: 0.04 });
}

function islaBase(m: Malla, luces: FocoDef[], isla: Isla): void {
  const { cx, cz, y, rx, rz } = isla;
  const r = rndSemilla(isla.semilla);
  // Césped superior y masa rocosa invertida.
  m.esfera([cx, y - 0.36, cz], 1, isla.tono, { det: 8, seg: 20, escala: [rx, 0.64, rz], colorFin: '#6aa76d' });
  m.esfera([cx, y - 0.62, cz], 1, '#6f7d6b', { det: 6, seg: 18, escala: [rx * 1.01, 0.2, rz * 1.01] });
  m.cilindroEntre([cx, y - 0.7, cz], [cx + (r() - 0.5) * rx * 0.6, y - 22 - r() * 12, cz + (r() - 0.5) * rz * 0.6], rx * 0.94, 1.4, '#7b7f77', { lados: 11, colorFin: '#3d4654' });
  // Estratos de roca colgante y raíces.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.5;
    const d = 0.45 + r() * 0.48;
    const px = cx + Math.cos(a) * rx * d * 0.86, pz = cz + Math.sin(a) * rz * d * 0.86;
    const py = y - 2.2 - r() * 8 - (1 - d) * 6;
    m.roca([px, py, pz], [rx * (0.16 + r() * 0.14), 2.4 + r() * 4.2, rz * (0.16 + r() * 0.12)], isla.semilla * 7 + i, i % 3 === 0 ? '#5c6470' : '#7b7f77');
    if (i % 3 === 0) {
      const cyy = py - 3.2 - r() * 2;
      m.esfera([px, cyy, pz], 0.55 + r() * 0.35, i % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7, escala: [0.8, 1.8, 0.8] });
      luces.push({ pos: [px, cyy, pz], tam: 4.6, color: i % 2 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.0, pulso: 0.08, fase: i });
    }
  }
  // Borde de rocas y raíces que tapan la unión del césped.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + r() * 0.2;
    const px = cx + Math.cos(a) * rx * 0.95, pz = cz + Math.sin(a) * rz * 0.95;
    if (i % 3 !== 0) m.roca([px, y - 0.9 - r() * 0.7, pz], [1.3 + r() * 0.9, 1.1 + r() * 0.8, 1.2 + r() * 0.8], isla.semilla * 3 + i, i % 2 ? '#8d8a7c' : '#6d7480');
    else m.tubo([[px, y - 0.4, pz], [px * 0.98, y - 2.6, pz * 0.98], [px * 0.96, y - 5.2, pz * 0.96]], [0.18, 0.1, 0.03], '#5d5546', { lados: 5 });
  }
}

export function construirAerea(): { escenas: EscenaVisual[] } {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const r = rndSemilla(1010);

  // Islas jugables.
  for (const isla of ISLAS) {
    if (isla.id === 'A05') continue;
    islaBase(m, luces, isla);
    const { cx, cz, y, rx, rz } = isla;
    // Caminos de lajas claras desde el centro hacia los extremos.
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      for (let k = 1; k <= 3; k++) {
        const d = k * 0.24;
        const px = cx + Math.cos(a) * rx * d + (r() - 0.5) * 1.2, pz = cz + Math.sin(a) * rz * d + (r() - 0.5) * 1.2;
        if (Math.hypot(px - cx, pz - cz) > Math.min(rx, rz) * 0.82) continue;
        const gy = y + 0.25 * (1 - Math.hypot((px - cx) / rx, (pz - cz) / rz) ** 2) + 0.06;
        m.disco([px, gy, pz], 0.55 + r() * 0.25, r() > 0.5 ? '#e6d9bd' : '#cdbfa2', { lados: 7, doble: true });
      }
    }
    // Jardines base: árboles y flores por isla.
    const arboles: [number, number, number][] = isla.id === 'A01'
      ? [[-8, 6, 4.6], [7, 9, 4.0], [-9, -7, 4.2], [9, -3, 3.6]]
      : isla.id === 'A02'
        ? [[-8, -4, 4.8], [6, 6, 4.2], [-6, 7, 3.8], [9, -2, 4.4]]
        : isla.id === 'A03'
          ? [[-7, 5, 4.4], [6, 8, 4.8], [-8, -4, 4.0], [3, -7, 3.7]]
          : [[-7, 3, 4.6], [6, 5, 4.0], [-4, -6, 3.8], [7, -5, 4.4]];
    arboles.forEach(([ox, oz, alto], i) => {
      const tx = cx + ox, tz = cz + oz;
      const gy = y + 0.25 * (1 - Math.min(0.9, (ox * ox) / (rx * rx) + (oz * oz) / (rz * rz)));
      const paletas: [Color, Color][] = isla.id === 'A03' ? [['#8fc38a', '#ffd0dc'], ['#a7c98f', '#ffe6a8'], ['#96c68f', '#d7b8ff']] : [['#7fb27a', '#cfe7b0'], ['#9cbd7c', '#ffe0a6'], ['#6ea87a', '#b9e6d4']];
      const [c, f] = paletas[i % paletas.length]!;
      arbolAereo(m, tx, gy, tz, alto, isla.semilla * 5 + i, c, f);
    });
    flores(m, r, cx, y + 0.22, cz, 26, isla.id === 'A03' ? [PAL.rosa, PAL.ambarCalido, PAL.aguamarina, PAL.perlaRosa] : [PAL.crema, PAL.rosa, PAL.ambarCalido, PAL.aguamarina]);
    // Faroles repartidos alrededor del borde.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + isla.semilla * 0.3;
      const px = cx + Math.cos(a) * rx * 0.72, pz = cz + Math.sin(a) * rz * 0.72;
      const dd = (px - cx) ** 2 / (rx * rx) + (pz - cz) ** 2 / (rz * rz);
      const gy = y + 0.25 * (1 - Math.min(0.96, dd));
      farolAereo(m, luces, px, gy, pz, 2.8 + (i % 2) * 0.5, i % 3 === 0 ? PAL.aguamarina : PAL.ambarCalido, 3.0);
    }
  }

  // Plataformas pisables (discos de nácar y madera con soporte).
  for (const p of PLATAFORMAS) {
    if (!p.pisable) continue;
    const color = p.id === 'muelle-ascensor' ? PAL.nacarSombra : p.id.includes('entreno') ? '#c9a678' : '#d9c8ae';
    m.cilindro([p.cx, p.y - 0.55, p.cz], p.r * 0.98, p.r * 0.94, 0.52, color, { lados: Math.max(12, Math.round(p.r * 5)), colorFin: '#f1e5cf' });
    m.toro([p.cx, p.y - 0.05, p.cz], p.r * 0.96, 0.16, PAL.nacar, { eje: 'y', seg: Math.max(14, Math.round(p.r * 4)), segMenor: 5 });
    if (p.id !== 'muelle-ascensor') {
      m.cilindroEntre([p.cx, p.y - 0.6, p.cz], [p.cx + 0.4, p.y - 5.5 - (p.r % 2), p.cz - 0.3], p.r * 0.42, 0.35, PAL.basaltoClaro, { lados: 7, colorFin: PAL.basalto });
      m.esfera([p.cx, p.y - 6.4, p.cz], 0.4, p.r > 3 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 5, seg: 7 });
    } else {
      // Muelle del ascensor: barandilla de arcos y faroles.
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const px = p.cx + Math.cos(a) * (p.r - 0.3), pz = p.cz + Math.sin(a) * (p.r - 0.3);
        if (Math.abs(Math.atan2(Math.cos(a), Math.sin(a))) < 0.45) continue; // hueco de entrada al norte
        m.cilindro([px, p.y - 0.05, pz], 0.2, 0.14, 1.25, PAL.nacar, { lados: 6 });
        m.esfera([px, p.y + 1.3, pz], 0.24, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
        if (i % 2 === 0) luces.push({ pos: [px, p.y + 1.32, pz], tam: 3.2, color: PAL.ambarCalido, fuerza: 1.25, pulso: 0.06, fase: i });
      }
    }
  }

  // Puentes entre islas.
  for (const puente of PUENTES) {
    const { a, b } = extremosPuente(puente);
    const dx = b[0] - a[0], dz = b[2] - a[2];
    const L = Math.hypot(dx, dz) || 1;
    const ux = dx / L, uz = dz / L;
    const px = uz, pz = -ux;
    const n = Math.max(5, Math.round(L / 0.95));
    const yaw = Math.atan2(ux, uz);
    const ancho = puente.ancho;
    const baseCol = puente.tipo === 'estable' ? '#c49a6c' : puente.tipo === 'flexible' ? '#b99168' : '#e9dcc4';
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = a[0] + dx * t, z = a[2] + dz * t;
      const y = a[1] + (b[1] - a[1]) * t - puente.flecha * Math.sin(Math.PI * t);
      if (puente.tipo === 'textil') {
        if (k % 2 === 0) m.caja([x, y + 0.02, z], [ancho * 0.94, 0.1, 0.86], k % 4 === 0 ? '#f1e5cf' : '#ffd9c9', { giro: [0, yaw, 0] });
      } else {
        m.caja([x, y + 0.02, z], [ancho * 0.92, 0.16, 0.78], k % 3 === 0 ? mezcla(baseCol, '#f3e3c8', 0.35) : baseCol, { giro: [0, yaw, 0] });
      }
      if (k % 3 === 0) {
        m.esfera([x, y - 0.32, z], 0.2, k % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
      }
    }
    // Cuerdas laterales, pasamanos y péndolas.
    for (const lado of [-1, 1]) {
      const pasamanos: V3[] = [], tablero: V3[] = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        const x = a[0] + dx * t, z = a[2] + dz * t;
        const y = a[1] + (b[1] - a[1]) * t - puente.flecha * Math.sin(Math.PI * t);
        pasamanos.push([x + px * lado * (ancho / 2), y + 1.15 - 0.25 * Math.sin(Math.PI * t), z + pz * lado * (ancho / 2)]);
        tablero.push([x + px * lado * (ancho / 2), y + 0.15, z + pz * lado * (ancho / 2)]);
      }
      const colCuerda = puente.tipo === 'textil' ? PAL.ambar : '#e8d7b5';
      m.tubo(pasamanos, 0.09, colCuerda, { lados: 6 });
      m.tubo(tablero, puente.tipo === 'textil' ? 0.2 : 0.11, puente.tipo === 'textil' ? '#f2c9b6' : '#d8c49a', { lados: 5 });
      if (puente.tipo !== 'textil' || true) {
        for (let k = 1; k < 12; k++) {
          if (k % 2 === 0) {
            m.tubo([tablero[k]!, pasamanos[k]!], 0.035, '#e8d7b5', { lados: 4 });
          }
        }
      }
    }
    // Postes de anclaje en ambos extremos.
    for (const [ex, ey, ez] of [a, b] as V3[]) {
      for (const lado of [-1, 1]) {
        m.cilindro([ex + px * lado * (ancho / 2 + 0.2), ey - 0.2, ez + pz * lado * (ancho / 2 + 0.2)], 0.3, 0.2, 2.0, '#8a6f55', { lados: 7 });
        m.esfera([ex + px * lado * (ancho / 2 + 0.2), ey + 1.85, ez + pz * lado * (ancho / 2 + 0.2)], 0.22, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
      }
      luces.push({ pos: [ex, ey + 2.0, ez], tam: 3.4, color: PAL.ambarCalido, fuerza: 1.15, pulso: 0.05, fase: ex + ez });
    }
  }

  // ------------------------------ A01 ------------------------------
  {
    const isla = ISLA_POR_ID.get('A01')!;
    const { cx, cz, y } = isla;
    // Arco de bienvenida entre el muelle y la isla.
    for (const lado of [-1, 1]) {
      m.cilindro([cx + lado * 3.4, y + 0.05, -207.4], 0.42, 0.3, 5.6, PAL.nacar, { lados: 8, colorFin: PAL.perla });
    }
    const arco: V3[] = [];
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI;
      arco.push([cx - Math.cos(a) * 3.4, y + 5.6 + Math.sin(a) * 3.0, -207.4]);
    }
    m.tubo(arco, 0.34, PAL.nacar, { lados: 7, colorFin: PAL.aguamarina });
    m.tubo(arco.map((p) => [p[0], p[1] - 0.35, p[2]] as V3), 0.09, PAL.aguamarina, { capa: 'brillo', lados: 5 });
    luces.push({ pos: [cx, y + 8.4, -207.4], tam: 7, color: PAL.aguamarina, fuerza: 1.2, pulso: 0.06 });
    // Kiosco de Senda (toldo ocre geométrico) junto al camino.
    const kx = cx - 6.5, kz = -199;
    const ky = y + 0.2;
    for (const [ox, oz] of [[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3]] as [number, number][]) m.cilindro([kx + ox, ky, kz + oz], 0.12, 0.1, 2.6, '#7d6a52', { lados: 5 });
    m.cilindroEntre([kx, ky + 2.6, kz], [kx, ky + 5.0, kz], 3.2, 0.2, PAL.ocre, { lados: 8, colorFin: PAL.ambarCalido });
    m.caja([kx, ky + 0.9, kz + 1.0], [2.6, 0.9, 0.8], '#b9936a');
    m.esfera([kx, ky + 2.0, kz], 0.24, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [kx, ky + 2.1, kz], tam: 3.8, color: PAL.ambar, fuerza: 1.25, pulso: 0.06 });
    // Torre de la tirolina de práctica.
    const ti = TIROLINAS[0]!;
    const tx = ti.inicio[0], tz = ti.inicio[2];
    const ty = alturaSueloAerea(tx, tz)?.y ?? 275;
    for (const [ox, oz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]] as [number, number][]) {
      m.cilindro([tx + ox, ty - 0.1, tz + oz], 0.13, 0.1, ti.inicio[1] - ty + 1.4, '#8a6f55', { lados: 5 });
    }
    for (let k = 1; k <= 4; k++) {
      m.toro([tx, ty + k * 0.45, tz], 1.25, 0.06, '#d8c49a', { eje: 'y', seg: 10, segMenor: 4 });
    }
    m.caja([tx, ti.inicio[1] + 0.35, tz], [2.4, 0.22, 2.0], PAL.nacar, { giro: [0, 0.4, 0] });
    m.esfera([tx + 1.1, ti.inicio[1] + 0.9, tz - 0.6], 0.28, PAL.coral, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [tx, ti.inicio[1] + 0.8, tz], tam: 4.2, color: PAL.coral, fuerza: 1.1, pulso: 0.07 });
  }

  // ------------------------------ A02 ------------------------------
  {
    const isla = ISLA_POR_ID.get('A02')!;
    const { cx, cz, y } = isla;
    // Gran Arco de las Cuerdas: dos mástiles y un arco de cuerdas trenzadas.
    for (const lado of [-1, 1]) {
      m.cilindro([cx + lado * 5.6, y, cz + 1.2], 0.55, 0.3, 11.5, '#8a6f55', { lados: 8, colorFin: '#d8c49a' });
      m.toro([cx + lado * 5.6, y + 9.6, cz + 1.2], 0.6, 0.14, PAL.ambar, { eje: 'y', seg: 12, segMenor: 5 });
      m.esfera([cx + lado * 5.6, y + 11.7, cz + 1.2], 0.36, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7 });
      luces.push({ pos: [cx + lado * 5.6, y + 11.8, cz + 1.2], tam: 5, color: PAL.ambar, fuerza: 1.3, pulso: 0.06 });
    }
    for (let k = 0; k < 5; k++) {
      const pts: V3[] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const x = cx - 5.6 + t * 11.2;
        const h = Math.sin(t * Math.PI);
        pts.push([x, y + 2.4 + h * (8.2 - k * 0.5), cz + 1.2 + (k - 2) * 0.35]);
      }
      m.tubo(pts, 0.16, k % 2 ? PAL.ambar : '#f1e5cf', { lados: 6 });
    }
    // Banderines del arco.
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = cx - 5.6 + t * 11.2;
      const h = Math.sin(t * Math.PI);
      const yy = y + 2.4 + h * 8.2;
      m.cinta([[x, yy, cz + 1.3], [x + 0.25, yy - 1.0, cz + 1.3], [x - 0.25, yy - 1.0, cz + 1.3]], [0.5, 0.12, 0.12], ['#ffd28a', '#7ff2e6', '#ff9fb2', '#f1e5cf'][i % 4]!, { normalRef: [0, 0, 1], doble: true });
    }
    // Taller de cuerdas: carrete gigante y mesa de nudos.
    const wx = cx + 7.5, wz = cz + 2.5;
    const wy = y + 0.2;
    m.toro([wx, wy + 1.0, wz], 1.25, 0.32, '#c49a6c', { eje: 'z', seg: 18, segMenor: 7 });
    m.toro([wx, wy + 2.9, wz], 1.25, 0.32, '#c49a6c', { eje: 'z', seg: 18, segMenor: 7 });
    m.cilindro([wx, wy + 0.9, wz], 0.85, 0.85, 2.0, '#e8d7b5', { lados: 12 });
    m.caja([wx - 2.9, wy + 0.9, wz - 0.5], [2.4, 0.22, 1.4], '#b9936a');
    m.esfera([wx - 2.6, wy + 1.5, wz - 0.4], 0.22, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [wx - 2.6, wy + 1.6, wz - 0.4], tam: 3.6, color: PAL.ambarCalido, fuerza: 1.2, pulso: 0.05 });
    // Torre de la tirolina del Alisio.
    const ti = TIROLINAS[1]!;
    const tx = ti.inicio[0], tz = ti.inicio[2];
    const ty = 271.5;
    for (const [ox, oz] of [[-1.0, -1.0], [1.0, -1.0], [-1.0, 1.0], [1.0, 1.0]] as [number, number][]) m.cilindro([tx + ox, ty - 0.1, tz + oz], 0.14, 0.1, ti.inicio[1] - ty + 1.6, '#8a6f55', { lados: 5 });
    for (let k = 1; k <= 3; k++) m.toro([tx, ty + k * 0.45, tz], 1.4, 0.07, '#d8c49a', { eje: 'y', seg: 10, segMenor: 4 });
    m.caja([tx, ti.inicio[1] + 0.35, tz], [2.6, 0.22, 2.1], PAL.nacar, { giro: [0, -0.4, 0] });
    m.esfera([tx + 1.2, ti.inicio[1] + 0.9, tz + 0.4], 0.28, PAL.coral, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [tx, ti.inicio[1] + 0.8, tz], tam: 4.2, color: PAL.coral, fuerza: 1.1, pulso: 0.07 });
    // Círculo de práctica en el suelo.
    m.toro([cx - 2, y + 0.3, cz - 5.5], 3.4, 0.18, PAL.ambar, { eje: 'y', seg: 22, segMenor: 5 });
    m.toro([cx - 2, y + 0.3, cz - 5.5], 2.2, 0.12, PAL.aguamarina, { eje: 'y', seg: 20, segMenor: 5 });
  }

  // ------------------------------ A03 ------------------------------
  {
    const isla = ISLA_POR_ID.get('A03')!;
    const { cx, cz, y } = isla;
    // Semillas huecas gigantes: cáscaras abiertas con núcleo luminoso.
    const semillas: [number, number, number][] = [[-1.5, 2.5, 4.4], [6.5, 3.0, 3.2], [-6.5, -2.5, 3.0]];
    semillas.forEach(([ox, oz, sc], i) => {
      const sx = cx + ox, sz = cz + oz;
      const gy = y + 0.2;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI + Math.PI * 0.1;
        const pts: V3[] = [];
        for (let q = 0; q <= 6; q++) {
          const t = q / 6;
          const r = sc * (0.35 + Math.sin(t * Math.PI * 0.9) * 0.72);
          pts.push([sx + Math.cos(a) * r, gy + t * sc * 1.5, sz + Math.sin(a) * r]);
        }
        const col = i === 0 ? PAL.perla : i === 1 ? PAL.perlaRosa : PAL.crema;
        m.cinta(pts, pts.map((_, q) => 0.25 + Math.sin((q / 6) * Math.PI) * sc * 0.36), col, { normalRef: [Math.sin(a), 0.3, -Math.cos(a)], colorFin: i === 0 ? PAL.aguamarina : PAL.ambarCalido, doble: true });
      }
      const coreY = gy + sc * 1.15;
      m.esfera([sx, coreY, sz], sc * 0.36, i === 0 ? PAL.aguamarina : i === 1 ? PAL.ambarCalido : PAL.rosa, { capa: 'brillo', det: 7, seg: 10 });
      m.toro([sx, coreY, sz], sc * 0.55, 0.08, PAL.nacar, { capa: 'brillo', eje: 'y', seg: 18, segMenor: 5 });
      luces.push({ pos: [sx, coreY, sz], tam: sc * 3.4, color: i === 0 ? PAL.aguamarina : i === 1 ? PAL.ambarCalido : PAL.rosa, fuerza: 1.4, pulso: 0.08, fase: i });
    });
    // Invernadero de membrana.
    const ix = cx + 2.5, iz = cz - 5.5;
    const iy = y + 0.15;
    m.esfera([ix, iy + 0.2, iz], 1, '#bfe7e0', { det: 8, seg: 14, escala: [4.4, 3.6, 4.0], capa: 'membrana' });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      m.tubo([[ix + Math.cos(a) * 4.3, iy, iz + Math.sin(a) * 3.9], [ix + Math.cos(a) * 2.2, iy + 3.4, iz + Math.sin(a) * 2.0], [ix, iy + 4.0, iz]], 0.1, PAL.nacar, { lados: 5 });
    }
    m.toro([ix, iy + 0.3, iz], 4.35, 0.2, PAL.nacar, { eje: 'y', seg: 22, segMenor: 5 });
    luces.push({ pos: [ix, iy + 2.0, iz], tam: 8, color: PAL.aguamarina, fuerza: 1.0, pulso: 0.05 });
    // Bancal de semillas y mesa de Nima.
    const rx0 = cx - 5, rz0 = cz + 1.5;
    m.caja([rx0, y + 1.0, rz0], [3.2, 0.25, 1.5], '#b9936a', { giro: [0, 0.3, 0] });
    for (const [ox, oz] of [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]] as [number, number][]) m.caja([rx0 + ox, y + 0.5, rz0 + oz], [0.16, 1.0, 0.16], '#8a6f55');
    for (let i = 0; i < 5; i++) m.esfera([rx0 - 1.1 + i * 0.55, y + 1.35, rz0], 0.16 + (i % 2) * 0.05, i % 2 ? PAL.rosa : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 5 });
    luces.push({ pos: [rx0, y + 1.6, rz0], tam: 3.6, color: PAL.ambarCalido, fuerza: 1.15, pulso: 0.05 });
    // Cascada en el borde oeste.
    cascada(m, luces, cx - 11.5, y - 0.4, cz + 3, -1.9, 42, 2.4);
  }

  // ------------------------------ A04 ------------------------------
  {
    const isla = ISLA_POR_ID.get('A04')!;
    const { cx, cz, y } = isla;
    const dy = 276; // altura del dais
    // Dais de observación y base de la Aguja de Asteria.
    m.cilindro([cx, dy - 1.0, cz], 5.4, 5.0, 1.0, PAL.nacarSombra, { lados: 24, colorFin: PAL.nacar });
    m.toro([cx, dy, cz], 5.0, 0.22, PAL.ambar, { eje: 'y', seg: 26, segMenor: 6 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      m.esfera([cx + Math.cos(a) * 4.2, dy + 0.5, cz + Math.sin(a) * 4.2], 0.22, i % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    }
    // Aguja: espiral ascendente de cobre y nácar con esfera armilar y prisma de tres caras.
    const aguja: V3[] = [[cx, dy, cz], [cx + 0.3, dy + 5, cz - 0.2], [cx - 0.2, dy + 10, cz + 0.2], [cx + 0.2, dy + 15, cz], [cx, dy + 19.5, cz]];
    m.tubo(aguja, [1.35, 1.0, 0.7, 0.45, 0.18], PAL.cobre, { lados: 8, colorFin: PAL.nacar });
    for (let k = 0; k < 3; k++) {
      const yy = dy + 4.5 + k * 4.2;
      m.toro([cx, yy, cz], 3.2 - k * 0.55, 0.14, k === 1 ? PAL.aguamarina : PAL.ambar, { capa: 'brillo', eje: k === 0 ? 'y' : k === 1 ? 'z' : 'x', seg: 24, segMenor: 5, giro: k === 2 ? [0.4, 0.3, 0] : undefined });
    }
    // Prisma de tres caras entre dos horquillas.
    const py = dy + 21.5;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const tx = cx + Math.cos(a) * 1.5, tz = cz + Math.sin(a) * 1.5;
      m.cilindroEntre([tx, dy + 16.5, tz], [cx + Math.cos(a) * 0.45, py + 3.6, cz + Math.sin(a) * 0.45], 0.16, 0.04, PAL.cobre, { lados: 5 });
    }
    for (let face = 0; face < 3; face++) {
      const a = (face / 3) * Math.PI * 2;
      const b = ((face + 1) / 3) * Math.PI * 2;
      const p1: V3 = [cx + Math.cos(a) * 1.35, py, cz + Math.sin(a) * 1.35];
      const p2: V3 = [cx + Math.cos(b) * 1.35, py, cz + Math.sin(b) * 1.35];
      const p3: V3 = [cx, py + 3.0, cz];
      const color = face === 0 ? PAL.aguamarina : face === 1 ? PAL.perla : PAL.ambarCalido;
      m.tri('brillo', p1, p2, p3, color);
      m.tri('brillo', p2, p1, p3, color);
    }
    luces.push({ pos: [cx, py + 1.4, cz], tam: 18, color: PAL.aguamarina, fuerza: 1.5, pulso: 0.07 });
    luces.push({ pos: [cx, dy + 6, cz], tam: 10, color: PAL.ambar, fuerza: 1.1, pulso: 0.05, fase: 1 });
    // Anillos de observación (plataformas anillo-1 y anillo-2) ya son discos; añade antenas.
    for (const a of [0, 1]) {
      const p = PLATAFORMAS.find((q) => q.id === `a04-anillo-${a + 1}`)!;
      m.toro([p.cx, p.y + 0.1, p.cz], p.r * 0.82, 0.08, PAL.aguamarina, { capa: 'brillo', eje: 'y', seg: 18, segMenor: 4 });
    }
    // Círculo de piedras y banco de Ravel.
    const bx = cx + 4.5, bz = cz + 6.5;
    m.caja([bx, y + 0.9, bz], [2.6, 0.22, 1.2], '#b9936a', { giro: [0, 0.7, 0] });
    m.esfera([bx - 1.4, y + 1.5, bz - 0.9], 0.22, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [bx - 1.4, y + 1.6, bz - 0.9], tam: 3.6, color: PAL.ambarCalido, fuerza: 1.2, pulso: 0.05 });
    // Cascada en el borde este.
    cascada(m, luces, cx + 10.5, y - 0.4, cz + 4, -0.4, 44, 2.2);
  }

  // ------------------------------ A05: silueta lejana ------------------------------
  {
    const isla = ISLA_POR_ID.get('A05')!;
    const { cx, cz, y } = isla;
    m.esfera([cx, y - 0.6, cz], 1, '#a8bfa2', { det: 7, seg: 14, escala: [isla.rx, 1.0, isla.rz], colorFin: '#8aa591' });
    m.cilindroEntre([cx, y - 1, cz], [cx + 4, y - 48, cz - 2], isla.rx * 0.9, 1.5, '#8b95a0', { lados: 9, colorFin: '#59667a' });
    for (let i = 0; i < 3; i++) {
      const tx = cx - 6 + i * 6, tz = cz + (i % 2) * 4 - 2;
      m.cilindroEntre([tx, y, tz], [tx + 0.5, y + 16 + i * 5, tz], 1.2, 0.2, '#c9c2b0', { lados: 7, colorFin: '#f1e5cf' });
      m.esfera([tx + 0.5, y + 17 + i * 5, tz], 0.5, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    }
    m.toro([cx + 2, y + 12, cz], 9.5, 0.35, '#e3d6be', { eje: 'z', seg: 28, segMenor: 5, giro: [0.15, 0.3, 0] });
  }

  // ------------------------------ Nubes ------------------------------
  const nubes: [number, number, number, number][] = [
    [-28, 238, -160, 9], [8, 230, -140, 12], [46, 224, -158, 10], [-12, 218, -214, 13], [78, 222, -210, 11],
    [104, 238, -180, 10], [30, 214, -262, 12], [-4, 244, -256, 9], [84, 248, -248, 10], [122, 228, -272, 12],
    [100, 250, -130, 9], [-36, 226, -110, 10], [64, 252, -266, 9], [16, 250, -310, 13],
  ];
  for (const [nx, ny, nz, sc] of nubes) {
    for (let k = 0; k < 5; k++) {
      m.esfera([nx + (k - 2) * sc * 0.62, ny + (k % 2) * sc * 0.18, nz + Math.sin(k * 1.9) * sc * 0.5], sc * (0.52 + (k % 2) * 0.24), '#f2f3f0', { det: 5, seg: 8, escala: [1.5, 0.52, 0.95] });
    }
  }
  // Nubes altas lejanas.
  for (const [nx, ny, nz, sc] of [[-60, 330, -300, 24], [90, 345, -360, 28], [-10, 310, -380, 22], [170, 320, -260, 20]] as const) {
    for (let k = 0; k < 4; k++) {
      m.esfera([nx + (k - 1.5) * sc * 0.5, ny + (k % 2) * sc * 0.14, nz], sc * 0.46, '#f7efdf', { det: 5, seg: 8, escala: [1.6, 0.45, 0.9] });
    }
  }

  return { escenas: [{ id: 'AEREA', malla: m, luces }] };
}

void normaliza; void restar; void polar;
