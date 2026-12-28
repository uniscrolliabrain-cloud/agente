// Nácar ciudad: N04 Plaza de las Mareas Menores, N05 Archivo de la Ballena, N06 Sima del Umbral y la torre de tránsito.
import { Malla, mezcla, oscurece, polar, type Color, type V3 } from '../../motor/geometria.ts';
import type { FocoDef } from '../../motor/focos.ts';
import {
  PAL, algaAlta, algaAncha, arcoNacar, coralRama, farolPlanta, lucesCirculo, pabellonConcha, rndSemilla,
  ventana, type EscenaVisual,
} from './comun.ts';
import { alturaTerrenoNacar } from '../datos.ts';

function viviendaNacar(m: Malla, luces: FocoDef[], x: number, z: number, giro: number, alto: number, radio: number, color: Color, acento: Color, luz: Color): void {
  const y = alturaTerrenoNacar(x, z);
  // Zócalo de basalto, cuerpo redondeado de nácar y cúpula.
  m.cilindro([x, y - 0.4, z], radio * 1.06, radio * 0.96, 1.0, PAL.basaltoClaro, { lados: 12 });
  m.esfera([x, y + alto * 0.45, z], 1, color, { det: 7, seg: 12, escala: [radio, alto * 0.52, radio * 0.9], giro: [0, giro, 0] });
  m.esfera([x, y + alto * 0.82, z], 1, acento, { det: 6, seg: 12, escala: [radio * 0.68, alto * 0.3, radio * 0.62] });
  m.toro([x, y + alto * 0.28, z], radio * 1.02, 0.22, acento, { eje: 'y', seg: 16, segMenor: 6 });
  // Puerta y ventanas encendidas.
  const puerta: V3 = [x + Math.cos(giro) * radio * 0.9, y + 1.35, z + Math.sin(giro) * radio * 0.9];
  m.caja(puerta, [1.35, 2.5, 0.5], luz, { capa: 'brillo', giro: [0, -giro, 0] });
  m.toro([puerta[0], puerta[1] + 0.15, puerta[2]], 1.0, 0.2, acento, { eje: 'z', seg: 14, segMenor: 6, giro: [0, -giro + Math.PI / 2, 0] });
  for (let i = 0; i < 3; i++) {
    const a = giro + Math.PI * 0.55 + i * 1.0;
    ventana(m, [x + Math.cos(a) * radio * 0.86, y + alto * 0.5, z + Math.sin(a) * radio * 0.8], [1.15, 1.5, 0.3], -a + Math.PI / 2, luz, acento);
  }
  // Tejado de pico y veleta luminosa.
  m.cilindro([x, y + alto * 1.0, z], radio * 0.34, 0.08, alto * 0.55, acento, { lados: 8, colorFin: color });
  m.esfera([x, y + alto * 1.58, z], 0.3, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
  luces.push({ pos: [x, y + alto * 1.6, z], tam: 3.2, color: PAL.ambarCalido, fuerza: 1.2, pulso: 0.06, fase: x * 0.3 + z });
  luces.push({ pos: [puerta[0], puerta[1] + 0.1, puerta[2]], tam: 3.4, color: luz, fuerza: 1.05, pulso: 0.04, fase: z });
  // Macetas luminosas junto a la puerta.
  for (const lado of [-1, 1]) {
    const px = puerta[0] - Math.sin(giro) * lado * 1.5 + Math.cos(giro) * 0.7;
    const pz = puerta[2] + Math.cos(giro) * lado * 1.5 + Math.sin(giro) * 0.7;
    m.esfera([px, y + 0.45, pz], 0.24, lado > 0 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
  }
}

function tallerNacar(m: Malla, luces: FocoDef[], x: number, z: number, giro: number, color: Color, luz: Color): void {
  const y = alturaTerrenoNacar(x, z);
  m.caja([x, y + 2.6, z], [7.2, 5.2, 6.2], PAL.basaltoClaro, { giro: [0, giro, 0] });
  m.esfera([x, y + 5.4, z], 1, color, { det: 7, seg: 12, escala: [4.4, 1.8, 3.8], giro: [0, giro, 0] });
  // Chimenea con hongo luminoso y engranajes de coral.
  const cxp = x + Math.cos(giro + 0.8) * 2.6, czp = z + Math.sin(giro + 0.8) * 2.6;
  m.cilindro([cxp, y + 4, czp], 0.8, 0.55, 5.6, PAL.cobre, { lados: 8 });
  m.esfera([cxp, y + 9.7, czp], 1.15, luz, { capa: 'brillo', det: 6, seg: 9, escala: [1.25, 0.6, 1.25] });
  luces.push({ pos: [cxp, y + 9.9, czp], tam: 6.5, color: luz, fuerza: 1.6, pulso: 0.09, fase: x });
  for (const lado of [-1, 1]) {
    const wx = x + Math.cos(giro) * 3.15 - Math.sin(giro) * lado * 1.8;
    const wz = z + Math.sin(giro) * 3.15 + Math.cos(giro) * lado * 1.8;
    ventana(m, [wx, y + 2.7, wz], [1.8, 1.5, 0.3], -giro + Math.PI / 2, luz, PAL.ambar);
  }
  m.caja([x + Math.cos(giro) * 3.2, y + 1.5, z + Math.sin(giro) * 3.2], [2.2, 3.0, 0.4], luz, { capa: 'brillo', giro: [0, -giro, 0] });
  // Yunque y piezas.
  m.caja([x - Math.sin(giro + 1) * 4.2, y + 0.8, z + Math.cos(giro + 1) * 4.2], [1.6, 0.5, 1.1], PAL.cobre, { giro: [0, giro + 0.4, 0] });
  luces.push({ pos: [x + Math.cos(giro) * 4.2, y + 2.4, z + Math.sin(giro) * 4.2], tam: 4.2, color: luz, fuerza: 1.1, pulso: 0.05, fase: z });
}

export function construirN04(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 26, cz = -120;
  const yP = alturaTerrenoNacar(cx, cz);

  // Explanada de la plaza: losas concéntricas de basalto pulido y nácar.
  m.disco([cx, yP + 0.12, cz], 21, PAL.basaltoClaro, { lados: 36, doble: true });
  m.disco([cx, yP + 0.18, cz], 16.5, mezcla(PAL.basaltoClaro, PAL.nacarSombra, 0.28), { lados: 32, doble: true });
  m.disco([cx, yP + 0.24, cz], 11.5, mezcla(PAL.basalto, PAL.jadeOscuro, 0.35), { lados: 28, doble: true });
  m.toro([cx, yP + 0.24, cz], 16.5, 0.22, PAL.nacarSombra, { eje: 'y', seg: 40, segMenor: 5 });
  // Radios de luz incrustados en el suelo.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    for (let k = 0; k < 5; k++) {
      const r = 6.5 + k * 3.1;
      m.caja(polar([cx, yP + 0.3, cz], r, a), [0.9, 0.06, 0.3], i % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', giro: [0, -a, 0] });
    }
  }
  // Corazón de las Mareas: tres colmillos de nácar curvados alrededor de una perla viva.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const pts: V3[] = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const r = 6.4 * (1 - t * 0.72);
      const alt = yP + 0.2 + t * 12.5;
      pts.push(polar([cx, alt, cz], r, a + t * 0.85));
    }
    m.tubo(pts, pts.map((_, k) => 0.95 - (k / 8) * 0.78), PAL.nacar, { lados: 8, colorFin: PAL.perla });
    // Nervio luminoso por fuera del colmillo.
    m.tubo(pts.map((p, k) => [p[0] * 1.0 + (p[0] - cx) * 0.12, p[1], p[2] + (p[2] - cz) * 0.12] as V3), 0.12, i % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', lados: 5 });
  }
  const perlaY = yP + 7.4;
  m.esfera([cx, perlaY, cz], 2.0, PAL.perla, { det: 10, seg: 16, colorFin: PAL.aguamarina });
  m.esfera([cx, perlaY, cz], 1.35, PAL.aguamarina, { capa: 'brillo', det: 7, seg: 12 });
  m.toro([cx, perlaY, cz], 3.2, 0.22, PAL.ambarCalido, { capa: 'brillo', eje: 'y', seg: 32, segMenor: 5 });
  m.toro([cx, perlaY, cz], 3.6, 0.12, PAL.aguamarina, { capa: 'brillo', eje: 'z', seg: 32, segMenor: 5, giro: [0.5, 0.3, 0] });
  luces.push({ pos: [cx, perlaY, cz], tam: 16, color: PAL.aguamarina, fuerza: 1.5, pulso: 0.08 });
  luces.push({ pos: [cx, perlaY + 1, cz], tam: 9, color: PAL.nacar, fuerza: 1.1, pulso: 0.05, fase: 1 });
  // Fuente baja de agua luminosa alrededor de la perla.
  m.disco([cx, yP + 0.3, cz], 6.0, '#2c8f9a', { capa: 'agua', lados: 24, doble: true });
  m.toro([cx, yP + 0.34, cz], 6.0, 0.3, PAL.nacarSombra, { eje: 'y', seg: 30, segMenor: 6 });

  // Avenida desde el sur (spawn) hasta la plaza.
  for (let i = 0; i < 12; i++) {
    const z = -100 - i * 1.55;
    const y = alturaTerrenoNacar(cx, z) + 0.16;
    m.caja([cx, y, z], [4.4 - (i % 2) * 0.5, 0.16, 1.75], i % 2 ? PAL.nacarSombra : mezcla(PAL.nacarSombra, PAL.basaltoClaro, 0.35));
    if (i % 3 === 0) {
      for (const lado of [-1, 1]) {
        const lx = cx + lado * 2.9, lz = z - 0.5;
        const ly = alturaTerrenoNacar(lx, lz);
        m.cilindro([lx, ly, lz], 0.09, 0.07, 2.6, PAL.jadeOscuro, { lados: 5 });
        const top = farolPlanta(m, [lx, ly + 2.45, lz], 0.9, lado > 0 ? 0.2 : Math.PI - 0.2, lado > 0 ? PAL.ambarCalido : PAL.aguamarina);
        luces.push({ pos: top, tam: 3.4, color: lado > 0 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.25, pulso: 0.06, fase: i + lado });
      }
    }
  }

  // Pabellones de concha alrededor de la plaza.
  const pabellones: [number, number, Color, Color, Color][] = [
    [cx - 15.5, cz - 5, PAL.nacar, PAL.ambar, PAL.ambarCalido],
    [cx + 15.5, cz + 4, PAL.perla, PAL.aguamarina, PAL.aguamarina],
    [cx - 8, cz + 15, PAL.nacar, PAL.jadeClaro, PAL.jadeClaro],
    [cx + 10, cz - 15.5, PAL.perlaRosa, PAL.ambar, PAL.ambarCalido],
    [cx - 17, cz - 16, PAL.perla, PAL.coral, PAL.rosa],
    [cx + 17.5, cz - 8, PAL.nacar, PAL.jade, PAL.aguamarina],
  ];
  pabellones.forEach(([px, pz, c, ac, lz], i) => {
    const giro = Math.atan2(cx - px, cz - pz);
    pabellonConcha(m, [px, alturaTerrenoNacar(px, pz), pz], 4.4 - (i % 2) * 0.4, 6.4 + (i % 3) * 0.5, giro, c, ac, lz, 9);
    const y = alturaTerrenoNacar(px, pz);
    luces.push({ pos: [px + Math.cos(giro) * 4.6, y + 2.4, pz + Math.sin(giro) * 4.6], tam: 5.2, color: lz, fuerza: 1.25, pulso: 0.06, fase: i });
  });

  // Viviendas en anillo exterior, abriendo calles hacia la plaza.
  const casas: [number, number, number, number, Color, Color, Color][] = [
    [-16, -21, 3.2, 3.2, PAL.nacar, PAL.jade, PAL.ambarCalido],
    [-24, -10, 4.0, 3.6, PAL.perla, PAL.coral, PAL.rosa],
    [-26, 2, 3.0, 3.0, PAL.nacar, PAL.aguamarina, PAL.aguamarina],
    [-20, 12, 3.6, 3.4, PAL.perlaRosa, PAL.ambar, PAL.ambarCalido],
    [19, 13, 3.0, 3.2, PAL.nacar, PAL.jadeClaro, PAL.aguamarina],
    [25, 4, 3.8, 3.6, PAL.perla, PAL.violeta, PAL.rosa],
    [24, -9, 3.2, 3.0, PAL.nacar, PAL.ambar, PAL.ambarCalido],
    [17, -22, 3.6, 3.4, PAL.perla, PAL.jade, PAL.jadeClaro],
  ];
  casas.forEach(([dx, dz, alto, radio, c, ac, lz], i) => {
    const x = cx + dx, z = cz + dz;
    const giro = Math.atan2(cx - x, cz - z) + (i % 2 ? 0.2 : -0.15);
    viviendaNacar(m, luces, x, z, giro, alto, radio, c, ac, lz);
  });
  // Talleres en el flanco este.
  tallerNacar(m, luces, 48, -134, -1.2, PAL.nacar, PAL.ambar);
  tallerNacar(m, luces, 44, -119, -1.5, PAL.perla, PAL.aguamarina);
  tallerNacar(m, luces, 49, -104, -1.9, PAL.nacar, PAL.rosa);

  // Jardines de algas y corales entre casas.
  const r = rndSemilla(707);
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, rad = 23 + r() * 17;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.9;
    if (z < cz - 17 && Math.abs(x - cx) < 5) continue;
    if (Math.abs(x - cx) < 3.6 && z > cz - 24) continue;
    const y = alturaTerrenoNacar(x, z);
    const el = r();
    if (el < 0.45) algaAlta(m, [x, y, z], 4 + r() * 6, 0.8 + r() * 0.5, '#1d5e63', r() > 0.5 ? PAL.aguamarina : PAL.jadeClaro, r() * 20);
    else if (el < 0.8) algaAncha(m, [x, y, z], 2 + r() * 2, 1.2 + r() * 0.9, r() * 6.28, '#2a7f78', r() > 0.5 ? PAL.jadeClaro : PAL.ambarCalido, 0.45);
    else coralRama(m, [x, y, z], 1.8 + r() * 2, 0.2 + r() * 0.1, r() > 0.5 ? PAL.perla : PAL.coral, r() > 0.5 ? PAL.rosa : PAL.ambarCalido, 800 + i, 1);
    if (i % 5 === 0) luces.push({ pos: [x, y + 1.3, z], tam: 2.4, color: i % 2 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 0.95, pulso: 0.09, fase: r() * 6 });
  }
  // Arcos de bienvenida en las calles.
  for (const [ang, rad] of [[-1.35, 25], [0.55, 24], [1.75, 25], [2.9, 23]] as const) {
    const p = polar([cx, yP, cz], rad, ang);
    const y = alturaTerrenoNacar(p[0], p[2]);
    arcoNacar(m, [p[0], y, p[2]], 4.2, ang + Math.PI / 2, PAL.nacar, PAL.aguamarina, PAL.aguamarina);
    luces.push({ pos: [p[0], y + 5.2, p[2]], tam: 5, color: PAL.aguamarina, fuerza: 1.0, pulso: 0.05, fase: ang });
  }
  // Vetas del suelo que conectan la plaza con la torre del umbral (norte).
  for (let i = 0; i < 12; i++) {
    const z = cz - 22 - i * 5.2;
    for (const lado of [-1, 1]) {
      const x = cx + 3.4 + lado * 2.2 + Math.sin(i * 0.6) * 0.8;
      const y = alturaTerrenoNacar(x, z) + 0.35;
      m.esfera([x, y, z], 0.26, lado > 0 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
      if (i % 2 === 0) luces.push({ pos: [x, y + 0.1, z], tam: 2.4, color: lado > 0 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.0, pulso: 0.08, fase: i });
    }
  }
  lucesCirculo(luces, [cx, yP + 1, cz], 9.5, 6, 1.4, 5.5, PAL.ambarCalido, undefined, 0.7);

  return { id: 'N04', malla: m, luces };
}

export function construirN05(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 60, cz = -168;
  const y = alturaTerrenoNacar(cx, cz);

  // Esqueleto de ballena celestial: columna y costillas que forman la nave del archivo.
  const columna: V3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = 45 + t * 34;
    columna.push([x, y + 10.2 + Math.sin(t * Math.PI) * 2.4 - (t > 0.8 ? (t - 0.8) * 18 : 0), cz + Math.sin(t * 5) * 0.4]);
  }
  m.tubo(columna, columna.map((_, i) => 0.95 - Math.abs(i / 14 - 0.45) * 0.9), PAL.nacar, { lados: 9, colorFin: PAL.perla });
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 51 + t * 23;
    const R = 7.6 - Math.abs(t - 0.45) * 4.2;
    const yy = y + 9.4 + Math.sin(t * Math.PI) * 1.4;
    for (const lado of [-1, 1]) {
      m.toro([x, yy - 2.2, cz + lado * 0.6], R, 0.42 - Math.abs(t - 0.5) * 0.2, PAL.nacar, { eje: 'x', seg: 16, segMenor: 7, arco: [0, Math.PI], giro: [0, 0, 0] });
    }
    // Vértebras y espinas.
    m.esfera([x, yy + 0.1, cz], 0.72, PAL.perla, { det: 5, seg: 8, escala: [0.9, 0.85, 1.05] });
    m.cilindro([x, yy + 0.5, cz], 0.16, 0.03, 1.9 + (i % 2) * 0.8, PAL.nacarSombra, { lados: 5 });
  }
  // Cráneo al este: mandíbulas abiertas como puerta y órbitas luminosas.
  const xCal = 78;
  m.esfera([xCal, y + 9.2, cz], 1, PAL.nacar, { det: 8, seg: 14, escala: [5.6, 3.6, 3.4], colorFin: PAL.perla });
  m.esfera([xCal + 3.6, y + 8.4, cz], 1, PAL.nacar, { det: 7, seg: 12, escala: [3.6, 1.8, 2.2], colorFin: PAL.nacarSombra });
  for (const lado of [-1, 1]) {
    const mand: V3[] = [[xCal - 1.5, y + 6.8, cz + lado * 1.8], [xCal + 3, y + 5.6, cz + lado * 2.3], [xCal + 7.5, y + 5.0, cz + lado * 1.4]];
    m.tubo(mand, [0.7, 0.5, 0.22], PAL.nacar, { lados: 7, colorFin: PAL.perla });
    m.esfera([xCal + 0.6, y + 10.2, cz + lado * 2.3], 0.85, PAL.aguamarina, { capa: 'brillo', det: 6, seg: 9 });
    luces.push({ pos: [xCal + 0.6, y + 10.2, cz + lado * 2.3], tam: 4.8, color: PAL.aguamarina, fuerza: 1.3, pulso: 0.07, fase: lado });
  }
  // Aleta caudal al oeste.
  for (const lado of [-1, 1]) {
    const aleta: V3[] = [[45, y + 10.6, cz], [40.5, y + 12.2, cz + lado * 2.2], [36, y + 14.4, cz + lado * 4.4], [39, y + 10.4, cz + lado * 1.4]];
    m.cinta(aleta, [1.0, 1.7, 1.1, 0.2], PAL.nacar, { normalRef: [0, 1, 0], colorFin: PAL.perla, doble: true });
  }
  // Torre de lectura central bajo las costillas.
  m.disco([cx, y + 0.25, cz], 8.2, mezcla(PAL.basaltoClaro, PAL.nacarSombra, 0.3), { lados: 26, doble: true });
  m.cilindro([cx, y + 0.3, cz], 4.4, 4.0, 4.6, PAL.nacarSombra, { lados: 16, colorFin: PAL.nacar });
  m.toro([cx, y + 4.9, cz], 4.2, 0.25, PAL.ambar, { eje: 'y', seg: 26, segMenor: 6 });
  m.esfera([cx, y + 5.1, cz], 1, PAL.perla, { det: 8, seg: 14, escala: [3.9, 2.0, 3.9], colorFin: PAL.aguamarina });
  // Libro vivo flotando sobre la torre.
  const liY = y + 10.6;
  for (const lado of [-1, 1]) {
    m.caja([cx + lado * 1.5, liY, cz], [2.7, 0.25, 3.8], PAL.crema, { giro: [0, 0.3, lado * 0.28] });
    m.caja([cx + lado * 1.5, liY + 0.02, cz - 1.9], [2.75, 0.3, 0.3], PAL.ambar, { giro: [0, 0.3, lado * 0.28] });
  }
  m.esfera([cx, liY + 0.5, cz], 0.55, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 8 });
  luces.push({ pos: [cx, liY + 0.6, cz], tam: 11, color: PAL.ambar, fuerza: 1.6, pulso: 0.06 });
  luces.push({ pos: [cx, y + 6.2, cz], tam: 9, color: PAL.aguamarina, fuerza: 1.3, pulso: 0.06, fase: 1.4 });
  // Estanterías curvas de tabletas de nácar alrededor.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const bx = cx + Math.cos(a) * 6.8, bz = cz + Math.sin(a) * 6.8;
    m.caja([bx, y + 1.8, bz], [3.2, 3.2, 0.7], PAL.basaltoClaro, { giro: [0, -a + Math.PI / 2, 0] });
    for (let k = 0; k < 4; k++) {
      const off = -1.1 + k * 0.72;
      m.caja([bx - Math.sin(a) * 0.42 + Math.cos(a + Math.PI / 2) * off, y + 1.5 + (k % 2) * 0.9, bz + Math.cos(a) * 0.42 + Math.sin(a + Math.PI / 2) * off], [0.45, 0.8, 0.9], k % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', giro: [0, -a + Math.PI / 2, 0] });
    }
    luces.push({ pos: [bx, y + 3.2, bz], tam: 3.6, color: PAL.ambarCalido, fuerza: 1.05, pulso: 0.05, fase: i });
  }
  // Mesas de estudio y lámparas colgantes entre costillas.
  for (const [tx, tz, giro] of [[54, -161, 0.4], [66, -174, -0.5], [51, -173, 1.2], [69, -161, 2.2]] as const) {
    const ty = alturaTerrenoNacar(tx, tz);
    m.caja([tx, ty + 1.0, tz], [3.0, 0.25, 1.7], '#7a624c', { giro: [0, giro, 0] });
    for (const [ox, oz] of [[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]] as [number, number][]) {
      m.caja([tx + ox, ty + 0.5, tz + oz], [0.18, 1.0, 0.18], '#5f4c3c');
    }
    m.esfera([tx + 0.5, ty + 1.35, tz], 0.16, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    m.caja([tx - 0.5, ty + 1.2, tz + 0.1], [0.9, 0.08, 0.65], PAL.crema, { giro: [0, giro, 0] });
    luces.push({ pos: [tx + 0.5, ty + 1.4, tz], tam: 2.8, color: PAL.ambarCalido, fuerza: 1.15, pulso: 0.06, fase: tx });
  }
  // Lámparas flotantes colgadas de las costillas.
  for (let i = 0; i < 8; i++) {
    const x = 51 + i * 2.9;
    const lz = cz + (i % 2 ? 3.6 : -3.6);
    const ly = y + 8.4 + (i % 3) * 0.6;
    m.tubo([[x, ly + 2.6, lz], [x, ly + 0.3, lz]], 0.045, '#d8c49a', { lados: 5 });
    m.esfera([x, ly, lz], 0.46, i % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 5, seg: 8, escala: [1, 1.25, 1] });
    m.toro([x, ly + 0.55, lz], 0.5, 0.09, PAL.nacarSombra, { eje: 'y', seg: 12, segMenor: 5 });
    luces.push({ pos: [x, ly, lz], tam: 4.2, color: i % 2 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.25, pulso: 0.06, fase: i });
  }
  // Algas y corales que crecen entre los huesos.
  const r = rndSemilla(808);
  for (let i = 0; i < 26; i++) {
    const x = 44 + r() * 36, z = cz + (r() - 0.5) * 17;
    const gy = alturaTerrenoNacar(x, z);
    if (Math.hypot(x - cx, z - cz) < 8.5) continue;
    if (r() > 0.5) algaAlta(m, [x, gy, z], 3 + r() * 4, 0.7 + r() * 0.5, '#1f5a63', r() > 0.5 ? PAL.aguamarina : PAL.jadeClaro, r() * 20);
    else coralRama(m, [x, gy, z], 1.6 + r() * 1.6, 0.2 + r() * 0.1, PAL.perla, PAL.rosa, 900 + i, 1);
  }

  return { id: 'N05', malla: m, luces };
}

export function construirN06(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 20, cz = -214;
  const y = alturaTerrenoNacar(cx, cz);
  const dinAnillo = new Malla();
  const lucesAnillo: FocoDef[] = [];

  // Dais de la Sima y vestíbulo de la torre.
  m.disco([cx, y + 0.2, cz], 12.5, mezcla(PAL.basaltoClaro, PAL.violeta, 0.18), { lados: 30, doble: true });
  m.disco([cx, y + 0.3, cz], 8.2, PAL.basalto, { lados: 26, doble: true });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const sx = cx + Math.cos(a) * 9.6, sz = cz + Math.sin(a) * 9.6;
    m.cilindro([sx, y + 0.2, sz], 0.85, 0.6, 5.5, PAL.nacarSombra, { lados: 8, colorFin: PAL.nacar });
    m.esfera([sx, y + 6.0, sz], 0.42, i % 2 ? PAL.violeta : PAL.aguamarina, { capa: 'brillo', det: 5, seg: 7 });
    luces.push({ pos: [sx, y + 6.1, sz], tam: 4.2, color: i % 2 ? PAL.violeta : PAL.aguamarina, fuerza: 1.25, pulso: 0.07, fase: i });
  }

  // Anillo del Umbral: gran puerta circular alrededor de la base de la torre, con glifos.
  const aY = y + 9.5;
  m.toro([cx, aY, cz], 15.2, 1.7, PAL.nacar, { eje: 'z', seg: 44, segMenor: 10 });
  m.toro([cx, aY, cz], 15.2, 0.5, PAL.ambar, { capa: 'brillo', eje: 'z', seg: 44, segMenor: 6 });
  m.toro([cx, aY, cz], 12.6, 0.35, PAL.aguamarina, { capa: 'brillo', eje: 'z', seg: 40, segMenor: 5 });
  // Arcos exteriores del anillo (dos mitades que enmarcan la torre).
  for (const lado of [-1, 1]) {
    const pts: V3[] = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      const a = Math.PI / 2 + lado * t * 1.15;
      pts.push([cx + Math.cos(a) * 19.6, aY - 7 + Math.sin(a) * 9.2, cz]);
    }
    m.tubo(pts, pts.map((_, k) => 1.3 - k * 0.06), PAL.basaltoClaro, { lados: 8, colorFin: PAL.nacarSombra });
  }
  // Glifos del anillo.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const gx = cx + Math.cos(a) * 15.2, gy = aY + Math.sin(a) * 15.2;
    m.toro([gx, gy, cz + 1.8], 1.05, 0.14, i % 3 === 0 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', eje: 'z', seg: 14, segMenor: 5 });
    luces.push({ pos: [gx, gy, cz + 2.2], tam: 4.0, color: i % 3 === 0 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.1, pulso: 0.1, fase: i });
  }
  // Seis pilares enanos alrededor de la sima, con cadenas de luz.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    const px = cx + Math.cos(a) * 21.5, pz = cz + Math.sin(a) * 21.5 * 0.8;
    const py = alturaTerrenoNacar(px, pz);
    m.cilindro([px, py - 0.5, pz], 1.2, 0.7, 4.6 + (i % 2) * 1.6, PAL.basaltoClaro, { lados: 7, colorFin: PAL.basalto });
    m.esfera([px, py + 4.3 + (i % 2) * 1.6, pz], 0.35, i % 2 ? PAL.violeta : PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7 });
    luces.push({ pos: [px, py + 4.5 + (i % 2) * 1.6, pz], tam: 3.6, color: i % 2 ? PAL.violeta : PAL.ambarCalido, fuerza: 1.1, pulso: 0.07, fase: i });
  }
  // Embarcadero de Orven: balcón curvo de nácar al oeste de la torre.
  const bx = cx - 10.5, bz = cz + 9;
  const by = alturaTerrenoNacar(bx, bz);
  m.disco([bx, by + 1.6, bz], 4.6, PAL.nacarSombra, { lados: 18, doble: true });
  m.toro([bx, by + 1.65, bz], 4.6, 0.28, PAL.nacar, { eje: 'y', seg: 22, segMenor: 6 });
  for (const [ox, oz] of [[-2.4, 1.6], [2.4, 1.6], [-1.5, -2.6], [1.5, -2.6]] as [number, number][]) {
    m.tubo([[bx + ox, by, bz + oz], [bx + ox, by + 1.7, bz + oz]], [0.32, 0.22], PAL.basaltoClaro, { lados: 6 });
  }
  m.tubo([[bx - 4.4, by + 2.9, bz], [bx - 4.4, by + 1.7, bz]], 0.1, PAL.jadeOscuro, { lados: 5 });
  m.esfera([bx - 4.4, by + 3.05, bz], 0.3, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7 });
  luces.push({ pos: [bx - 4.4, by + 3.1, bz], tam: 4.2, color: PAL.ambarCalido, fuerza: 1.35, pulso: 0.06 });

  // Sima: grieta oscura al norte con espinas y respiraderos luminosos.
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const rad = 26 + (i % 3) * 3.5;
    const px = cx + Math.cos(a) * rad, pz = cz - 10 + Math.sin(a) * rad * 0.7;
    const py = alturaTerrenoNacar(px, pz);
    const alto = 7 + (i % 4) * 3.5;
    m.cilindroEntre([px, py - 1, pz], [px + Math.cos(a) * 1.8, py + alto, pz + Math.sin(a) * 1.2], 2.4, 0.35, i % 2 ? PAL.basalto : '#141a2a', { lados: 6, colorFin: i % 2 ? PAL.violeta : PAL.basaltoClaro });
    if (i % 2 === 0) {
      m.esfera([px + Math.cos(a) * 1.8, py + alto + 0.3, pz + Math.sin(a) * 1.2], 0.42, PAL.violeta, { capa: 'brillo', det: 5, seg: 7 });
      luces.push({ pos: [px + Math.cos(a) * 1.8, py + alto + 0.4, pz + Math.sin(a) * 1.2], tam: 4.4, color: PAL.violeta, fuerza: 1.15, pulso: 0.1, fase: i });
    }
  }
  // Caminos de luz hacia el Archivo y la ciudad.
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const px = cx + t * 36, pz = cz + t * 38;
    const py = alturaTerrenoNacar(px, pz) + 0.4;
    m.esfera([px, py, pz], 0.28, i % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [px, py + 0.1, pz], tam: 2.6, color: i % 2 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.0, pulso: 0.07, fase: i });
  }

  // Grupo dinámico: cuando el anillo se abre, las luces giran en espiral y la puerta se enciende.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 15.2 + Math.sin(i * 1.7) * 0.6;
    dinAnillo.esfera([cx + Math.cos(a) * r, aY + Math.sin(a) * r, cz + 2.4], 0.38, i % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
    lucesAnillo.push({ pos: [cx + Math.cos(a) * r, aY + Math.sin(a) * r, cz + 2.6], tam: 5.2, color: i % 2 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.35, pulso: 0.12, fase: i * 0.5, grupo: 'din:anillo' });
  }
  // Haz vertical de la torre.
  for (let i = 0; i < 5; i++) {
    const yy = y + 2 + i * 1.6;
    dinAnillo.toro([cx, yy, cz], 5.4 - i * 0.35, 0.2, PAL.ambarCalido, { capa: 'brillo', eje: 'y', seg: 26, segMenor: 5 });
  }
  lucesAnillo.push({ pos: [cx, y + 4.5, cz + 5.2], tam: 12, color: PAL.ambar, fuerza: 1.5, pulso: 0.08, grupo: 'din:anillo' });

  return {
    id: 'N06', malla: m, luces,
    dinamicos: { anillo: { malla: dinAnillo, luces: lucesAnillo, oculto: true } },
  };
}

/** Torre gigantesca de tránsito interplanetario: sube desde la Sima (N06) hasta la dársena de Aérea (A01). */
export function construirTorreTransito(): { malla: Malla; luces: FocoDef[] } {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 20, cz = -214;
  const y0 = alturaTerrenoNacar(cx, cz) - 4;
  const y1 = 279;
  const H = y1 - y0;

  // Núcleo central y tres costillas helicoidales.
  m.cilindroEntre([cx, y0, cz], [cx, y1, cz], 2.6, 1.5, PAL.basaltoClaro, { lados: 10, colorFin: PAL.nacar });
  for (let h = 0; h < 3; h++) {
    const pts: V3[] = [];
    const fase = (h / 3) * Math.PI * 2;
    for (let k = 0; k <= 48; k++) {
      const t = k / 48;
      const a = fase + t * Math.PI * 11;
      const r = 3.8 + Math.sin(t * Math.PI) * 1.2;
      pts.push([cx + Math.cos(a) * r, y0 + t * H, cz + Math.sin(a) * r]);
    }
    m.tubo(pts, 0.48, h === 0 ? PAL.nacar : h === 1 ? PAL.basaltoClaro : PAL.nacarSombra, { lados: 6, colorFin: PAL.perla });
    if (h === 0) m.tubo(pts.map((p, k) => [cx + (p[0] - cx) * 1.1, p[1], cz + (p[2] - cz) * 1.1] as V3), 0.12, PAL.ambarCalido, { capa: 'brillo', lados: 4 });
  }
  // Anillos de estación a lo largo de la torre.
  for (let k = 0; k < 16; k++) {
    const yy = y0 + 8 + (H - 16) * (k / 15);
    const R = 4.6 + (k % 3 === 0 ? 1.3 : 0.3);
    m.toro([cx, yy, cz], R, 0.36 + (k % 3 === 0 ? 0.2 : 0), k % 3 === 0 ? PAL.nacar : PAL.basaltoClaro, { eje: 'y', seg: 22, segMenor: 6 });
    if (k % 2 === 0) {
      m.toro([cx, yy + 0.5, cz], R - 0.15, 0.12, k % 4 === 0 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', eje: 'y', seg: 22, segMenor: 4 });
      if (yy > -40 || yy > 250) luces.push({ pos: [cx, yy, cz], tam: 11, color: k % 4 === 0 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.05, pulso: 0.05, fase: k });
    }
  }
  // Cabina del ascensor: cápsula de nácar con ventanas encendidas (en la base).
  m.esfera([cx, y0 + 8.5, cz + 5.2], 1, PAL.nacar, { det: 8, seg: 12, escala: [2.3, 3.2, 2.1], colorFin: PAL.perla });
  m.toro([cx, y0 + 6.2, cz + 5.2], 2.15, 0.3, PAL.cobre, { eje: 'y', seg: 20, segMenor: 6 });
  m.toro([cx, y0 + 10.8, cz + 5.2], 2.0, 0.24, PAL.cobre, { eje: 'y', seg: 20, segMenor: 6 });
  for (let k = 0; k < 3; k++) {
    m.esfera([cx, y0 + 7.2 + k * 1.4, cz + 7.05], 0.38, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7, escala: [1.3, 0.82, 0.4] });
  }
  luces.push({ pos: [cx, y0 + 8.5, cz + 7.2], tam: 8, color: PAL.ambar, fuerza: 1.5, pulso: 0.06 });
  // Cables tensores hacia la isla de Aérea.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const tx = cx + Math.cos(a) * 11.5, tz = cz + Math.sin(a) * 11.5;
    const pts: V3[] = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      pts.push([cx + (tx - cx) * t, 279 - t * 0.6 - Math.sin(t * Math.PI) * 1.2, cz + (tz - cz) * t + 4.5 * (1 - t)]);
    }
    m.tubo(pts, 0.09, '#f0e2c6', { lados: 5 });
  }
  // Corona superior: aro de atraque y antenas hacia las estrellas.
  m.toro([cx, 277.5, cz], 7.4, 0.7, PAL.nacar, { eje: 'y', seg: 30, segMenor: 8 });
  m.toro([cx, 278.4, cz], 7.0, 0.16, PAL.aguamarina, { capa: 'brillo', eje: 'y', seg: 30, segMenor: 5 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const px = cx + Math.cos(a) * 6.4, pz = cz + Math.sin(a) * 6.4;
    m.cilindro([px, 278, pz], 0.34, 0.06, 7 + (i % 2) * 3, PAL.cobre, { lados: 6 });
    m.esfera([px, 285 + (i % 2) * 3, pz], 0.36, PAL.aguamarina, { capa: 'brillo', det: 5, seg: 7 });
    luces.push({ pos: [px, 285.2 + (i % 2) * 3, pz], tam: 8, color: PAL.aguamarina, fuerza: 1.4, pulso: 0.06, fase: i });
  }
  luces.push({ pos: [cx, 278.6, cz], tam: 15, color: PAL.ambar, fuerza: 1.4, pulso: 0.05 });

  return { malla: m, luces };
}
