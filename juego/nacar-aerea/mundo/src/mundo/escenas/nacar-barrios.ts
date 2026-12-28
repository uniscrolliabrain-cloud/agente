// Barrios y lugares de Nácar: N07 El Barrio del Revés, N08 Bazar de las Cosas Inútiles, N09 Comedor de las Tres Mareas,
// N10 Jardines del Pulso Lento, N11 Clínica de las Aletas, N12 Arrecife de los Resonadores,
// N13 Talleres de la Luz Tenaz, N14 Mercado Vertical de las Corrientes, N15 Cementerio de las Formas,
// N16 Umbral de Agua Doble, N17 Asamblea de los Tres Anillos y N18 Refugio de las Lámparas Lejanas.
import { Malla, mezcla, type Color, type V3 } from '../../motor/geometria.ts';
import type { FocoDef } from '../../motor/focos.ts';
import {
  PAL, algaAlta, algaAncha, arcoNacar, coralRama, cuerda, farolPlanta, lucesCirculo, pabellonConcha, rndSemilla,
  ventana, type EscenaVisual,
} from './comun.ts';
import { alturaTerrenoNacar } from '../datos.ts';

const suelo = (x: number, z: number): number => alturaTerrenoNacar(x, z);

/** N07 · El Barrio del Revés: casas colgadas del revés bajo losas de basalto flotantes. */
export function construirN07(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = -24, cz = -144;
  const r = rndSemilla(7070);
  const casas: [number, number, number, Color, Color][] = [
    [-10, 5, 3.5, PAL.nacar, PAL.ambarCalido],
    [8, -6, 3.9, PAL.perla, PAL.aguamarina],
    [-7, -10, 3.1, PAL.perlaRosa, PAL.rosa],
    [10, 8, 3.3, PAL.nacar, PAL.jadeClaro],
    [0, 11, 2.9, PAL.perla, PAL.violeta],
  ];
  casas.forEach(([dx, dz, rad, color, luz], i) => {
    const x = cx + dx, z = cz + dz;
    const techo = suelo(x, z) + 15.5 + (i % 2) * 1.4;
    // Losa de basalto que hace de suelo arriba.
    m.roca([x, techo, z], [rad * 2.6, 0.9, rad * 2.3], 7100 + i, PAL.basaltoClaro);
    m.toro([x, techo - 0.25, z], rad * 1.25, 0.22, PAL.nacarSombra, { eje: 'y', seg: 22, segMenor: 5 });
    // Casa del revés: cúpula hacia abajo y puerta mirando al suelo.
    m.esfera([x, techo - rad * 0.95, z], 1, color, { det: 7, seg: 12, escala: [rad, rad, rad * 0.9], colorFin: PAL.perla });
    m.cilindro([x, techo - rad * 2.0, z], rad * 0.14, rad * 0.34, 1.5, PAL.nacarSombra, { lados: 8 });
    m.caja([x, techo - rad * 2.0 - 0.85, z], [1.15, 1.4, 0.35], luz, { capa: 'brillo' });
    for (const a of [0.5, 2.3, 4.1]) {
      ventana(m, [x + Math.cos(a) * rad * 0.92, techo - rad * 0.95, z + Math.sin(a) * rad * 0.84], [0.9, 1.15, 0.28], -a + Math.PI / 2, luz, PAL.ambar);
    }
    // Lámpara colgante bajo la casa.
    const ly = techo - rad * 2.0 - 2.2;
    m.tubo([[x, techo - rad * 2.0 - 1.4, z], [x, ly + 0.4, z]], 0.045, '#d8c49a', { lados: 5 });
    m.esfera([x, ly, z], 0.3, luz, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [x, ly, z], tam: 4.6, color: luz, fuerza: 1.2, pulso: 0.07, fase: i });
  });
  // Sendero de lajas de nácar desde el acceso sur.
  for (let i = 0; i < 14; i++) {
    const z = cz + 20 - i * 1.5;
    const x = cx + Math.sin(i * 0.55) * 2.2;
    m.disco([x, suelo(x, z) + 0.12, z], i % 2 ? 0.85 : 0.7, i % 3 === 0 ? PAL.nacar : PAL.nacarSombra, { lados: 9, doble: true });
  }
  // Algas que crecen hacia el techo de roca.
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, rad = 4 + r() * 17;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.9;
    algaAlta(m, [x, suelo(x, z), z], 3 + r() * 4, 0.6 + r() * 0.4, '#1d5e63', r() > 0.5 ? PAL.aguamarina : PAL.jadeClaro, r() * 20);
  }
  lucesCirculo(luces, [cx, suelo(cx, cz) + 1.5, cz], 11, 4, 1.2, 4.6, PAL.ambarCalido, undefined, 0.4);
  return { id: 'N07', malla: m, luces };
}

/** N08 · Bazar de las Cosas Inútiles: dos hileras de puestos con toldos de color y objetos raros. */
export function construirN08(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 4, cz = -150;
  const colores = [PAL.ambarCalido, PAL.aguamarina, PAL.rosa, PAL.jadeClaro, PAL.perla, PAL.coral];
  for (let i = 0; i < 8; i++) {
    const z = cz + 12 - i * 3.3;
    for (const lado of [-1, 1]) {
      const x = cx + lado * 4.6;
      const y = suelo(x, z);
      const color = colores[(i + (lado > 0 ? 3 : 0)) % colores.length]!;
      // Mostrador y postes.
      m.caja([x, y + 0.9, z], [2.4, 0.9, 1.5], PAL.basaltoClaro);
      m.caja([x, y + 1.38, z], [2.5, 0.1, 1.6], PAL.nacarSombra);
      for (const oz of [-0.75, 0.75]) m.cilindro([x + lado * 0.9, y, z + oz], 0.07, 0.05, 3.1, PAL.jadeOscuro, { lados: 5 });
      // Toldo de membrana inclinado hacia la calle.
      m.caja([x - lado * 0.15, y + 2.95, z], [2.6, 0.14, 2.2], color, { capa: 'membrana', giro: [0, 0, lado * 0.24] });
      // Objetos inútiles sobre el mostrador: anillos, esferas y campanas.
      const que = (i * 2 + (lado > 0 ? 1 : 0)) % 4;
      if (que === 0) m.toro([x, y + 1.95, z], 0.5, 0.14, PAL.ambar, { eje: 'z', seg: 18, segMenor: 6 });
      else if (que === 1) m.esfera([x, y + 1.82, z], 0.42, PAL.perla, { det: 6, seg: 9, colorFin: PAL.aguamarina });
      else if (que === 2) {
        m.esfera([x, y + 1.75, z], 0.36, PAL.coral, { capa: 'brillo', det: 5, seg: 8, escala: [1, 1.1, 1] });
        m.toro([x, y + 1.55, z], 0.4, 0.07, PAL.ambarCalido, { capa: 'brillo', eje: 'y', seg: 14, segMenor: 5 });
      } else {
        for (let k = 0; k < 3; k++) m.cilindro([x - 0.6 + k * 0.6, y + 1.42, z], 0.16, 0.1, 0.5 + k * 0.3, k % 2 ? PAL.rosa : PAL.aguamarina, { lados: 6, capa: 'brillo' });
      }
      // Campanillas colgadas del toldo.
      for (const oz of [-0.7, 0.7]) {
        m.tubo([[x - lado * 0.4, y + 2.8, z + oz], [x - lado * 0.4, y + 2.3, z + oz]], 0.025, '#d8c49a', { lados: 4 });
        m.esfera([x - lado * 0.4, y + 2.2, z + oz], 0.14, color, { capa: 'brillo', det: 4, seg: 6 });
      }
      if (i % 2 === 0) {
        luces.push({ pos: [x, y + 2.0, z], tam: 3.8, color, fuerza: 1.1, pulso: 0.06, fase: i + lado });
      }
    }
    // Farolillos tendidos sobre la calle entre los dos puestos.
    const yl = suelo(cx, z) + 3.4;
    cuerda(m, [cx - 3.6, yl + 0.1, z], [cx + 3.6, yl + 0.1, z], 0.5, '#d8c49a', 0.035);
    if (i % 2 === 0) {
      m.esfera([cx, yl - 0.45, z], 0.22, i % 4 === 0 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
      luces.push({ pos: [cx, yl - 0.45, z], tam: 3.6, color: i % 4 === 0 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.05, pulso: 0.07, fase: i });
    }
    // Lajas de la calle.
    m.caja([cx, suelo(cx, z) + 0.1, z], [2.2, 0.14, 1.7], i % 2 ? PAL.nacarSombra : PAL.basaltoClaro);
  }
  // Arco de entrada al fondo de la calle (norte) y poste con la campana mayor.
  const ey = suelo(cx, cz - 14.8);
  arcoNacar(m, [cx, ey, cz - 14.8], 3.4, 0, PAL.nacar, PAL.rosa, PAL.rosa);
  luces.push({ pos: [cx, ey + 4.2, cz - 14.8], tam: 4.4, color: PAL.rosa, fuerza: 1.0, pulso: 0.05 });
  const bx = cx + 5.6, bz = cz - 12.8;
  const py = suelo(bx, bz);
  m.cilindro([bx, py, bz], 0.14, 0.09, 5.0, PAL.cobre, { lados: 6 });
  m.esfera([bx, py + 4.0, bz], 0.62, PAL.ambar, { capa: 'brillo', det: 6, seg: 9, escala: [1, 1.2, 1] });
  m.toro([bx, py + 4.05, bz], 0.7, 0.12, PAL.nacar, { eje: 'y', seg: 16, segMenor: 5 });
  luces.push({ pos: [bx, py + 4.0, bz], tam: 5.6, color: PAL.ambar, fuerza: 1.3, pulso: 0.09 });
  return { id: 'N08', malla: m, luces };
}

/** N09 · El Comedor de las Tres Mareas: tres mesas largas, lámparas y calderas de tres colores. */
export function construirN09(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  // El comedor se aparta al este de los talleres de N04 para dejar libre la entrada.
  const cx = 57.5, cz = -110.5;
  const r = rndSemilla(909);
  const mareas = [PAL.coral, PAL.aguamarina, PAL.ambarCalido];
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 4.6, z = cz - 0.5;
    const y = suelo(x, z);
    const luz = mareas[i]!;
    // Mesa y bancos.
    m.caja([x, y + 1.05, z], [2.6, 0.22, 9.0], '#7a624c');
    for (const oz of [-3.8, 0, 3.8]) m.caja([x, y + 0.5, z + oz], [2.2, 1.0, 0.5], PAL.basaltoClaro);
    for (const lado of [-1, 1]) {
      m.caja([x + lado * 2.0, y + 0.62, z], [0.6, 0.16, 8.8], PAL.nacarSombra);
      for (const oz of [-3.4, 0, 3.4]) m.caja([x + lado * 2.0, y + 0.3, z + oz], [0.45, 0.6, 0.45], PAL.basaltoClaro);
    }
    // Frascos y fuentes de cada marea.
    for (let k = 0; k < 5; k++) {
      const zz = z - 3.6 + k * 1.8;
      m.esfera([x, y + 1.26, zz], 0.42, PAL.nacar, { det: 5, seg: 8, escala: [1.15, 0.42, 1.15] });
      m.esfera([x, y + 1.34, zz], 0.32, luz, { capa: 'brillo', det: 5, seg: 8, escala: [1.05, 0.32, 1.05] });
    }
    // Lámparas colgantes sobre la mesa.
    for (let k = 0; k < 3; k++) {
      const zz = z - 3.4 + k * 3.4;
      const ly = y + 4.2;
      m.tubo([[x, y + 6.4, zz], [x, ly + 0.4, zz]], 0.04, '#d8c49a', { lados: 5 });
      m.esfera([x, ly, zz], 0.34, luz, { capa: 'brillo', det: 5, seg: 8, escala: [1, 1.2, 1] });
      m.toro([x, ly + 0.42, zz], 0.38, 0.07, PAL.nacarSombra, { eje: 'y', seg: 12, segMenor: 5 });
      luces.push({ pos: [x, ly, zz], tam: 4.2, color: luz, fuerza: 1.15, pulso: 0.05, fase: k + i });
    }
    luces.push({ pos: [x, y + 2.0, z], tam: 5.0, color: luz, fuerza: 1.0, pulso: 0.05, fase: i * 2 });
  }
  // Tres calderas de las mareas en la cabecera.
  for (let i = 0; i < 3; i++) {
    const x = cx - 6 + i * 6, z = cz - 9.5;
    const y = suelo(x, z);
    const luz = mareas[i]!;
    m.cilindro([x, y, z], 2.4, 2.0, 0.8, PAL.basaltoClaro, { lados: 12 });
    m.esfera([x, y + 2.4, z], 2.05, '#3c4a55', { det: 7, seg: 12, escala: [1, 0.85, 1] });
    m.toro([x, y + 3.5, z], 1.85, 0.32, PAL.nacar, { eje: 'y', seg: 20, segMenor: 6 });
    m.esfera([x, y + 3.45, z], 1.7, luz, { capa: 'brillo', det: 6, seg: 10, escala: [1, 0.16, 1] });
    for (let k = 0; k < 5; k++) {
      const a = r() * Math.PI * 2, rad = 0.4 + r() * 1.0;
      m.esfera([x + Math.cos(a) * rad, y + 4.4 + r() * 2.4, z + Math.sin(a) * rad], 0.16 + r() * 0.12, luz, { capa: 'brillo', det: 4, seg: 6 });
    }
    luces.push({ pos: [x, y + 4.2, z], tam: 6.4, color: luz, fuerza: 1.5, pulso: 0.08, fase: i });
  }
  // Entrada con arco de nácar al sur.
  const ey = suelo(cx, cz + 11.5);
  arcoNacar(m, [cx, ey, cz + 11.5], 3.6, 0, PAL.nacar, PAL.ambar, PAL.ambarCalido);
  luces.push({ pos: [cx, ey + 4.4, cz + 11.5], tam: 4.6, color: PAL.ambarCalido, fuerza: 1.05, pulso: 0.05 });
  for (let i = 0; i < 12; i++) {
    const a = r() * Math.PI * 2, rad = 9 + r() * 7;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.9;
    if (Math.abs(x - cx) < 7.5 && Math.abs(z - cz) < 6) continue;
    if (r() > 0.5) algaAncha(m, [x, suelo(x, z), z], 1.6 + r() * 1.4, 0.9 + r() * 0.6, r() * 6.28, '#2a7f78', r() > 0.5 ? PAL.jadeClaro : PAL.ambarCalido, 42);
    else coralRama(m, [x, suelo(x, z), z], 1.4 + r() * 1.4, 0.18 + r() * 0.1, PAL.perla, PAL.rosa, 9100 + i, 1);
  }
  return { id: 'N09', malla: m, luces };
}

/** N10 · Jardines del Pulso Lento: terrazas circulares, hojas anchas y faroles que respiran despacio. */
export function construirN10(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = -24, cz = -46;
  const r = rndSemilla(1010);
  // Terrazas circulares que suben despacio hacia el centro.
  for (let i = 0; i < 4; i++) {
    const rad = 17 - i * 4;
    const y = suelo(cx, cz) + 0.15 + i * 0.35;
    m.disco([cx, y, cz], rad, i % 2 ? PAL.nacarSombra : mezcla(PAL.basaltoClaro, PAL.jadeOscuro, 0.4), { lados: 30, doble: true });
    m.toro([cx, y + 0.02, cz], rad, 0.18, PAL.nacar, { eje: 'y', seg: 30, segMenor: 5 });
  }
  // Corazón lento: dos bulbos de nácar con un pulso suave.
  const y0 = suelo(cx, cz) + 1.6;
  m.esfera([cx, y0 + 1.4, cz], 1.5, PAL.perla, { det: 8, seg: 14, escala: [1.3, 1.0, 1.3], colorFin: PAL.aguamarina });
  m.esfera([cx, y0 + 1.4, cz], 1.05, PAL.aguamarina, { capa: 'brillo', det: 6, seg: 10 });
  luces.push({ pos: [cx, y0 + 1.4, cz], tam: 10, color: PAL.aguamarina, fuerza: 1.1, pulso: 0.03 });
  // Anillos de hojas anchas y faroles de pulso lento.
  for (let anillo = 0; anillo < 3; anillo++) {
    const rad = 6.5 + anillo * 4.6;
    const n = 7 + anillo * 3;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + anillo * 0.4;
      const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.92;
      const y = suelo(x, z);
      if (k % 3 === 0) {
        const top = farolPlanta(m, [x, y, z], 2.6 + anillo * 0.5, a, anillo % 2 ? PAL.aguamarina : PAL.jadeClaro, { inclina: 0.3 });
        luces.push({ pos: top, tam: 3.6, color: anillo % 2 ? PAL.aguamarina : PAL.jadeClaro, fuerza: 0.95, pulso: 0.025, fase: a * 2 });
      } else {
        algaAncha(m, [x, y, z], 2.4 + r() * 1.6, 1.4 + r() * 0.8, a + Math.PI, '#2a7f78', k % 2 ? PAL.jadeClaro : PAL.ambarCalido, 0.38);
      }
    }
  }
  // Algas altas en el borde.
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, rad = 15 + r() * 5;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
    algaAlta(m, [x, suelo(x, z), z], 3 + r() * 3.5, 0.7 + r() * 0.4, '#1f5a63', r() > 0.4 ? PAL.jadeClaro : PAL.aguamarina, r() * 20);
  }
  lucesCirculo(luces, [cx, suelo(cx, cz) + 2, cz], 13, 5, 1.5, 4.2, PAL.aguamarina, undefined, 0.3);
  return { id: 'N10', malla: m, luces };
}

/** N11 · Clínica de las Aletas: pabellón de concha, cápsulas de reposo y botica de aguas claras. */
export function construirN11(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = -44, cz = -62;
  const r = rndSemilla(1111);
  const yd = suelo(cx - 2, cz - 2);
  // Pabellón principal de nácar.
  m.disco([cx - 2, yd + 0.2, cz - 2], 8.2, mezcla(PAL.nacarSombra, PAL.basaltoClaro, 0.4), { lados: 26, doble: true });
  m.toro([cx - 2, yd + 0.24, cz - 2], 8.2, 0.22, PAL.nacar, { eje: 'y', seg: 30, segMenor: 5 });
  pabellonConcha(m, [cx - 2, yd + 0.2, cz - 2], 6.0, 7.4, 0.4, PAL.perla, PAL.aguamarina, PAL.aguamarina, 11);
  luces.push({ pos: [cx + 4, yd + 2.4, cz - 0.8], tam: 6.5, color: PAL.aguamarina, fuerza: 1.2, pulso: 0.04 });
  luces.push({ pos: [cx - 2, yd + 4.6, cz - 2], tam: 8, color: PAL.nacar, fuerza: 0.9, pulso: 0.03 });
  // Cápsulas de recuperación en arco.
  for (let i = 0; i < 8; i++) {
    const a = -0.5 + i * 0.62;
    const x = cx - 2 + Math.cos(a) * 12.0, z = cz - 2 + Math.sin(a) * 8.4;
    const y = suelo(x, z);
    const giro = -a + Math.PI / 2;
    m.esfera([x, y + 1.5, z], 1, PAL.nacar, { det: 7, seg: 11, escala: [2.3, 1.35, 1.25], giro: [0, giro, 0], colorFin: PAL.perla });
    m.esfera([x, y + 1.6, z], 1, PAL.aguamarina, { capa: 'brillo', det: 5, seg: 8, escala: [1.25, 0.5, 0.62], giro: [0, giro, 0] });
    m.caja([x, y + 0.35, z], [2.4, 0.5, 1.4], PAL.basaltoClaro, { giro: [0, giro, 0] });
    luces.push({ pos: [x, y + 1.9, z], tam: 3.6, color: PAL.aguamarina, fuerza: 1.05, pulso: 0.05, fase: i });
  }
  // Mostrador de boticaria con frascos luminosos al sur.
  const mx = cx + 2.5, mz = cz + 8.5, my = suelo(mx, mz);
  m.caja([mx, my + 1.0, mz], [5.4, 1.0, 1.4], PAL.basaltoClaro, { giro: [0, 0.3, 0] });
  m.caja([mx, my + 1.55, mz], [5.6, 0.14, 1.6], PAL.nacarSombra, { giro: [0, 0.3, 0] });
  for (let i = 0; i < 7; i++) {
    const t = -2.4 + i * 0.8;
    const fx = mx + Math.cos(0.3) * t, fz = mz - Math.sin(0.3) * t;
    m.esfera([fx, my + 1.95 + (i % 2) * 0.25, fz], 0.26 + (i % 3) * 0.06, [PAL.ambarCalido, PAL.aguamarina, PAL.jadeClaro, PAL.rosa][i % 4]!, { capa: 'brillo', det: 5, seg: 7 });
    m.toro([fx, my + 1.62, fz], 0.22, 0.06, PAL.nacar, { eje: 'y', seg: 10, segMenor: 5 });
  }
  luces.push({ pos: [mx, my + 2.6, mz], tam: 5.2, color: PAL.ambarCalido, fuerza: 1.1, pulso: 0.05 });
  // Arco de entrada al este, mirando a la plaza.
  const ey = suelo(cx + 14, cz + 4);
  arcoNacar(m, [cx + 14, ey, cz + 4], 3.4, 1.2, PAL.nacar, PAL.aguamarina, PAL.aguamarina);
  luces.push({ pos: [cx + 14, ey + 4.2, cz + 4], tam: 4.2, color: PAL.aguamarina, fuerza: 1.0, pulso: 0.05 });
  // Jardines de algas medicinales.
  for (let i = 0; i < 20; i++) {
    const a = r() * Math.PI * 2, rad = 4.5 + r() * 12;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.9;
    if (Math.hypot(x - (cx - 2), z - (cz - 2)) < 7) continue;
    if (Math.abs(x - mx) < 4 && Math.abs(z - mz) < 2.5) continue;
    const y = suelo(x, z);
    if (r() > 0.45) algaAncha(m, [x, y, z], 1.6 + r() * 1.4, 0.9 + r() * 0.6, r() * 6.28, '#2a7f78', i % 2 ? PAL.jadeClaro : PAL.aguamarina, 0.44);
    else algaAlta(m, [x, y, z], 2.8 + r() * 2.4, 0.55 + r() * 0.35, '#1f5a63', PAL.aguamarina, r() * 20);
  }
  return { id: 'N11', malla: m, luces };
}

/** N12 · El Arrecife de los Resonadores: anfiteatro de cuernos de coral y tótem central. */
export function construirN12(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = -46, cz = -98;
  const r = rndSemilla(1212);
  const tonos = [PAL.rosa, PAL.ambarCalido, PAL.aguamarina, PAL.ambarCalido, PAL.perlaRosa];
  for (let fila = 0; fila < 3; fila++) {
    const rad = 6.5 + fila * 4.4;
    const n = 8 + fila * 3;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + fila * 0.3;
      const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.9;
      const y = suelo(x, z);
      const alto = 2.2 + (k % 3) * 0.9;
      const color = fila % 2 ? PAL.perla : PAL.coral;
      const luz = tonos[(k + fila) % tonos.length]!;
      const pts: V3[] = [
        [x, y, z],
        [x - Math.cos(a) * 0.5, y + alto * 0.45, z - Math.sin(a) * 0.5],
        [x - Math.cos(a) * 1.2, y + alto * 0.85, z - Math.sin(a) * 1.2],
        [x - Math.cos(a) * 2.0, y + alto * 1.15, z - Math.sin(a) * 2.0],
      ];
      m.tubo(pts, [0.34, 0.3, 0.28, 0.62], color, { lados: 7, colorFin: PAL.nacar });
      const top: V3 = [x - Math.cos(a) * 2.1, y + alto * 1.25, z - Math.sin(a) * 2.1];
      m.esfera(top, 0.24, luz, { capa: 'brillo', det: 4, seg: 6 });
      if (k % 4 === 0) luces.push({ pos: top, tam: 3.2, color: luz, fuerza: 1.0, pulso: 0.08, fase: k + fila });
    }
  }
  // Tótem central: cuatro cuernos encontrados.
  const y0 = suelo(cx, cz);
  m.disco([cx, y0 + 0.18, cz], 3.0, mezcla(PAL.basaltoClaro, PAL.violeta, 0.22), { lados: 20, doble: true });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.6;
    const pts: V3[] = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      pts.push([cx + Math.cos(a) * (0.9 + t * 1.8), y0 + 0.4 + t * 5.6, cz + Math.sin(a) * (0.9 + t * 1.8)]);
    }
    m.tubo(pts, pts.map((_, k) => 0.24 + (k / 6) * 0.5), i % 2 ? PAL.nacar : PAL.coral, { lados: 7, colorFin: PAL.perla });
    const top = pts[pts.length - 1]!;
    m.esfera(top, 0.34, tonos[i % 2]!, { capa: 'brillo', det: 5, seg: 7 });
    luces.push({ pos: top, tam: 4.4, color: tonos[i % 2]!, fuerza: 1.15, pulso: 0.06, fase: i });
  }
  m.esfera([cx, y0 + 6.3, cz], 0.6, PAL.aguamarina, { capa: 'brillo', det: 6, seg: 9 });
  luces.push({ pos: [cx, y0 + 6.4, cz], tam: 7, color: PAL.aguamarina, fuerza: 1.35, pulso: 0.07 });
  // Arrecife y sendero de lajas.
  for (let i = 0; i < 30; i++) {
    const a = r() * Math.PI * 2, rad = 15 + r() * 5;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
    const y = suelo(x, z);
    if (r() > 0.35) coralRama(m, [x, y, z], 2.2 + r() * 2.6, 0.24 + r() * 0.14, r() > 0.5 ? PAL.coral : PAL.perla, r() > 0.4 ? PAL.rosa : PAL.ambarCalido, 1200 + i, 2);
    else algaAlta(m, [x, y, z], 3 + r() * 4, 0.6 + r() * 0.4, '#1f5a63', PAL.jadeClaro, r() * 20);
  }
  for (let i = 0; i < 12; i++) {
    const z = cz + 18 - i * 1.5;
    const x = cx + Math.sin(i * 0.6) * 1.6;
    m.disco([x, suelo(x, z) + 0.1, z], i % 2 ? 0.8 : 0.68, i % 3 === 0 ? PAL.ambarCalido : PAL.nacarSombra, { lados: 9, doble: true });
  }
  return { id: 'N12', malla: m, luces };
}

/** N13 · Talleres de la Luz Tenaz: taller de ventanal redondo, yunque y barras de luz. */
export function construirN13(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 62, cz = -136;
  const r = rndSemilla(1313);
  const y = suelo(cx, cz);
  // Edificio principal.
  m.caja([cx, y + 4.0, cz], [10.6, 8.0, 8.6], PAL.basaltoClaro, { giro: [0, 0.2, 0] });
  m.esfera([cx, y + 8.4, cz], 1, PAL.nacarSombra, { det: 7, seg: 14, escala: [6.2, 2.3, 5.2], colorFin: PAL.nacar });
  // Ventanal redondo encendido al sur.
  m.toro([cx - 1.0, y + 4.6, cz + 4.35], 2.2, 0.32, PAL.cobre, { eje: 'z', seg: 22, segMenor: 6 });
  m.disco([cx - 1.0, y + 4.6, cz + 4.45], 2.0, PAL.ambarCalido, { capa: 'brillo', eje: 'z', lados: 22, doble: true });
  luces.push({ pos: [cx - 1.0, y + 4.6, cz + 5.2], tam: 9, color: PAL.ambar, fuerza: 1.5, pulso: 0.06 });
  // Chimenea y hongo luminoso.
  m.cilindro([cx + 3.6, y + 7.4, cz - 2.2], 0.9, 0.6, 6.2, PAL.cobre, { lados: 8 });
  m.esfera([cx + 3.6, y + 13.9, cz - 2.2], 1.3, PAL.ambarCalido, { capa: 'brillo', det: 6, seg: 10, escala: [1.3, 0.6, 1.3] });
  luces.push({ pos: [cx + 3.6, y + 14.1, cz - 2.2], tam: 7.5, color: PAL.ambar, fuerza: 1.6, pulso: 0.08, fase: 1 });
  // Ventanas laterales.
  for (const a of [0.5, 1.6, 2.6, 3.7, 4.8]) {
    if (Math.cos(a) > 0.7) continue;
    const wx = cx + Math.cos(a) * 5.5, wz = cz + Math.sin(a) * 4.6;
    ventana(m, [wx, y + 4.4, wz], [1.7, 1.4, 0.3], -a + Math.PI / 2, a > 2 ? PAL.aguamarina : PAL.ambarCalido, PAL.cobre);
  }
  // Yunque al aire libre.
  const yx = cx - 8.2, yz = cz + 2.6, yy = suelo(yx, yz);
  m.caja([yx, yy + 0.7, yz], [1.9, 1.1, 1.3], PAL.basalto, { giro: [0, 0.4, 0] });
  m.caja([yx, yy + 1.35, yz], [2.5, 0.3, 1.5], PAL.cobre, { giro: [0, 0.4, 0] });
  m.esfera([yx - 0.3, yy + 1.7, yz], 0.2, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
  luces.push({ pos: [yx, yy + 2.2, yz], tam: 4.6, color: PAL.ambar, fuerza: 1.2, pulso: 0.09, fase: 2 });
  // Estantería de barras de luz tenaz.
  for (let i = 0; i < 6; i++) {
    const sx = cx - 12 + i * 1.35, sz = cz - 6.4;
    const sy = suelo(sx, sz);
    const alto = 2.6 + (i % 3) * 0.7;
    m.cilindro([sx, sy, sz], 0.16, 0.14, alto, PAL.nacarSombra, { lados: 6 });
    m.cilindro([sx, sy + alto, sz], 0.12, 0.1, 1.4, i % 2 ? PAL.ambarCalido : PAL.aguamarina, { lados: 6, capa: 'brillo' });
    if (i % 2 === 0) luces.push({ pos: [sx, sy + alto + 1.0, sz], tam: 3.2, color: i % 4 === 0 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.05, pulso: 0.05, fase: i });
  }
  // Lámparas colgadas entre postes frente al taller.
  for (let i = 0; i < 4; i++) {
    const lx = cx - 6 + i * 4.2, lz = cz + 8.5;
    const ly = suelo(lx, lz) + 4.4;
    m.cilindro([lx - 1.4, suelo(lx - 1.4, lz), lz], 0.08, 0.06, 4.9, PAL.jadeOscuro, { lados: 5 });
    m.cilindro([lx + 1.4, suelo(lx + 1.4, lz), lz], 0.08, 0.06, 4.9, PAL.jadeOscuro, { lados: 5 });
    m.tubo([[lx - 1.4, ly + 0.5, lz], [lx, ly + 0.1, lz], [lx + 1.4, ly + 0.5, lz]], 0.04, '#d8c49a', { lados: 5 });
    m.esfera([lx, ly - 0.1, lz], 0.3, i % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 5, seg: 7 });
    luces.push({ pos: [lx, ly - 0.1, lz], tam: 4.0, color: i % 2 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.15, pulso: 0.06, fase: i });
  }
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, rad = 10 + r() * 7;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.9;
    coralRama(m, [x, suelo(x, z), z], 1.2 + r() * 1.4, 0.16 + r() * 0.1, PAL.perla, r() > 0.5 ? PAL.ambarCalido : PAL.rosa, 1300 + i, 1);
  }
  return { id: 'N13', malla: m, luces };
}

/** N14 · Mercado Vertical de las Corrientes: torres con balcones, cestas colgadas y una corriente que sube. */
export function construirN14(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 40, cz = -178;
  const r = rndSemilla(1414);
  const torres: [number, number, number][] = [[-7.5, -1.5, 13], [1.5, 4.5, 16], [8, -5, 12]];
  torres.forEach(([dx, dz, alto], ti) => {
    const x = cx + dx, z = cz + dz;
    const y = suelo(x, z);
    m.cilindro([x, y - 0.5, z], 2.2, 1.1, alto + 1, ti % 2 ? PAL.basaltoClaro : PAL.nacarSombra, { lados: 9, colorFin: PAL.nacar });
    m.esfera([x, y + alto + 0.4, z], alto * 0.09, ti % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7 });
    luces.push({ pos: [x, y + alto + 0.5, z], tam: 5, color: ti % 2 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.2, pulso: 0.06, fase: ti });
    // Balcones a distintos niveles con farolillos y cestas.
    for (let piso = 0; piso < 3; piso++) {
      const by = y + 3.2 + piso * 3.4;
      const br = 2.8 - piso * 0.35;
      m.disco([x, by, z], br, ti % 2 ? PAL.nacarSombra : PAL.basaltoClaro, { lados: 14, doble: true });
      m.toro([x, by + 0.08, z], br, 0.14, PAL.nacar, { eje: 'y', seg: 16, segMenor: 5 });
      const a = piso * 2.1 + ti * 1.3;
      const fx = x + Math.cos(a) * br * 0.9, fz = z + Math.sin(a) * br * 0.9;
      m.esfera([fx, by + 0.75, fz], 0.22, (piso + ti) % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
      if (piso === 1) luces.push({ pos: [fx, by + 0.9, fz], tam: 3.4, color: (piso + ti) % 2 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.05, pulso: 0.06, fase: piso + ti });
      const cxp = x + Math.cos(a + 2) * br * 1.1, czp = z + Math.sin(a + 2) * br * 1.1;
      m.tubo([[cxp, by + 2.4, czp], [cxp, by - 0.6, czp]], 0.03, '#d8c49a', { lados: 5 });
      m.esfera([cxp, by - 0.85, czp], 0.34, PAL.ocre, { det: 5, seg: 7, escala: [1, 0.8, 1] });
      m.esfera([cxp, by - 0.6, czp], 0.2, (piso + ti) % 2 ? PAL.rosa : PAL.jadeClaro, { capa: 'brillo', det: 4, seg: 6 });
    }
  });
  // Cuerdas entre torres con farolillos.
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]] as const) {
    const ta = torres[a]!, tb = torres[b]!;
    const A: V3 = [cx + ta[0], suelo(cx + ta[0], cz + ta[1]) + 6.6, cz + ta[1]];
    const B: V3 = [cx + tb[0], suelo(cx + tb[0], cz + tb[1]) + 9.6, cz + tb[1]];
    cuerda(m, A, B, 1.0, '#e6d6b4', 0.05);
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      const lx = A[0] + (B[0] - A[0]) * t, lz = A[2] + (B[2] - A[2]) * t;
      const ly = A[1] + (B[1] - A[1]) * t - 1.0 * Math.sin(Math.PI * t) - 0.5;
      m.esfera([lx, ly, lz], 0.2, k % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
      m.tubo([[lx, ly + 0.2, lz], [lx, ly + 0.85, lz]], 0.025, '#d8c49a', { lados: 4 });
      if (k === 2) luces.push({ pos: [lx, ly, lz], tam: 3.4, color: k % 2 ? PAL.ambarCalido : PAL.aguamarina, fuerza: 1.05, pulso: 0.07, fase: a + b });
    }
  }
  // Corriente vertical visible que sube entre las torres.
  const pts: V3[] = [];
  for (let k = 0; k <= 10; k++) {
    const t = k / 10;
    pts.push([cx + Math.sin(t * 5) * 1.2, suelo(cx, cz) + 0.4 + t * 15, cz - 1 + Math.cos(t * 4) * 1.0]);
  }
  m.cinta(pts, 0.5, PAL.aguamarina, { capa: 'membrana', normalRef: [0, 0.2, 1], colorFin: PAL.jadeClaro, doble: true });
  m.tubo(pts, 0.08, '#c9fff6', { capa: 'brillo', lados: 5 });
  // Mostradores del mercado al pie.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const x = cx + Math.cos(a) * 5.5, z = cz + Math.sin(a) * 5.5;
    const y = suelo(x, z);
    m.caja([x, y + 0.7, z], [1.8, 0.7, 1.0], PAL.basaltoClaro, { giro: [0, -a, 0] });
    m.esfera([x, y + 1.15, z], 0.24, i % 3 === 0 ? PAL.rosa : i % 3 === 1 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
  }
  for (let i = 0; i < 12; i++) {
    const a = r() * Math.PI * 2, rad = 14 + r() * 5;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
    coralRama(m, [x, suelo(x, z), z], 1.2 + r() * 1.6, 0.16 + r() * 0.1, PAL.perla, r() > 0.5 ? PAL.rosa : PAL.ambarCalido, 1400 + i, 1);
  }
  return { id: 'N14', malla: m, luces };
}

/** N15 · Cementerio de las Formas: lápidas que recuerdan un anillo, una esfera, un disco o una sombra. */
export function construirN15(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 58, cz = -206;
  const r = rndSemilla(1515);
  const y0 = suelo(cx, cz);
  // Explanada central.
  m.disco([cx, y0 + 0.12, cz], 8.5, mezcla(PAL.basaltoClaro, PAL.violeta, 0.16), { lados: 26, doble: true });
  m.toro([cx, y0 + 0.14, cz], 8.5, 0.16, PAL.nacarSombra, { eje: 'y', seg: 28, segMenor: 5 });
  // Forma central: esfera de nácar sostenida por tres lápidas inclinadas.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const bx = cx + Math.cos(a) * 3.2, bz = cz + Math.sin(a) * 3.2;
    m.cilindroEntre([bx, y0, bz], [cx + Math.cos(a) * 1.6, y0 + 4.2, cz + Math.sin(a) * 1.6], 0.55, 0.35, PAL.basaltoClaro, { lados: 6, colorFin: PAL.nacarSombra });
    m.esfera([bx, y0 + 0.5, bz], 0.3, PAL.violeta, { capa: 'brillo', det: 4, seg: 6 });
  }
  m.esfera([cx, y0 + 4.6, cz], 1.25, PAL.perla, { det: 8, seg: 14, colorFin: PAL.violeta });
  m.toro([cx, y0 + 4.6, cz], 1.8, 0.14, PAL.aguamarina, { capa: 'brillo', eje: 'x', seg: 26, segMenor: 5, giro: [0.3, 0.4, 0] });
  luces.push({ pos: [cx, y0 + 4.6, cz], tam: 9, color: PAL.aguamarina, fuerza: 1.2, pulso: 0.04 });
  // Filas de lápidas con su forma recordada.
  for (let fila = 0; fila < 3; fila++) {
    const z = cz - 12 + fila * 4.2;
    for (let col = 0; col < 7; col++) {
      const x = cx - 12 + col * 4.0 + (fila % 2) * 1.4;
      if (Math.hypot(x - cx, z - cz) < 6.5) continue;
      const y = suelo(x, z);
      const alto = 2.4 + ((fila + col) % 3) * 0.8;
      m.caja([x, y + alto * 0.5, z], [1.7, alto, 0.5], fila % 2 ? PAL.basaltoClaro : PAL.nacarSombra, { giro: [0, (col - 3) * 0.05, 0] });
      // Puerta grabada en la lápida.
      m.toro([x, y + alto + 0.1, z], 0.62, 0.13, PAL.ambar, { eje: 'z', seg: 16, segMenor: 5 });
      const que = (fila * 7 + col) % 4;
      const fy = y + alto + 2.1;
      if (que === 0) m.esfera([x, fy, z], 0.3, PAL.aguamarina, { capa: 'brillo', det: 5, seg: 7 });
      else if (que === 1) m.toro([x, fy, z], 0.42, 0.1, PAL.rosa, { capa: 'brillo', eje: 'x', seg: 16, segMenor: 5 });
      else if (que === 2) m.disco([x, fy, z], 0.4, PAL.ambarCalido, { capa: 'brillo', eje: 'z', lados: 12, doble: true });
      else m.esfera([x, fy, z], 0.32, PAL.violeta, { capa: 'brillo', det: 5, seg: 7, escala: [1.5, 0.8, 0.6] });
      if ((fila * 7 + col) % 3 === 0) luces.push({ pos: [x, y + alto + 1.1, z], tam: 3.0, color: que % 2 ? PAL.rosa : PAL.aguamarina, fuerza: 0.95, pulso: 0.04, fase: col + fila });
    }
  }
  // Arco del olvido al norte.
  const ay = suelo(cx, cz - 16);
  arcoNacar(m, [cx, ay, cz - 16], 3.6, 4.2, PAL.nacarSombra, PAL.violeta, PAL.violeta);
  luces.push({ pos: [cx, ay + 4.6, cz - 16], tam: 5.2, color: PAL.violeta, fuerza: 1.1, pulso: 0.04 });
  // Lámparas bajas y flores de nácar escasas.
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, rad = 6 + r() * 14;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
    const y = suelo(x, z);
    if (r() > 0.6) {
      m.cilindro([x, y, z], 0.09, 0.07, 0.26, PAL.jadeOscuro, { lados: 5 });
      m.esfera([x, y + 0.4, z], 0.28, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
      luces.push({ pos: [x, y + 0.55, z], tam: 2.4, color: PAL.ambarCalido, fuerza: 0.9, pulso: 0.05, fase: i });
    } else coralRama(m, [x, y, z], 1.0 + r() * 1.0, 0.14 + r() * 0.08, PAL.perla, PAL.violeta, 1500 + i, 1);
  }
  return { id: 'N15', malla: m, luces };
}

/** N16 · El Umbral de Agua Doble: dos puertas anulares de agua frente a un estanque. */
export function construirN16(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 78, cz = -226;
  const y0 = suelo(cx, cz);
  // Explanada y estanque central.
  m.disco([cx, y0 + 0.15, cz], 10.5, PAL.basalto, { lados: 28, doble: true });
  m.disco([cx, y0 + 0.2, cz], 5.4, '#2c8f9a', { capa: 'agua', lados: 24, doble: true });
  m.toro([cx, y0 + 0.24, cz], 5.4, 0.3, PAL.nacar, { eje: 'y', seg: 28, segMenor: 6 });
  m.toro([cx, y0 + 0.24, cz], 2.2, 0.12, PAL.aguamarina, { capa: 'brillo', eje: 'y', seg: 24, segMenor: 5 });
  luces.push({ pos: [cx, y0 + 1.0, cz], tam: 8, color: PAL.aguamarina, fuerza: 1.35, pulso: 0.06 });
  // Dos puertas anulares de agua, una frente a la otra.
  for (const lado of [-1, 1]) {
    const z = cz + lado * 6.2;
    const y = suelo(cx, z);
    const cy = y + 5.4;
    m.toro([cx, cy, z], 4.4, 0.75, lado > 0 ? PAL.nacar : PAL.nacarSombra, { eje: 'z', seg: 34, segMenor: 9 });
    m.toro([cx, cy, z], 4.4, 0.16, lado > 0 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', eje: 'z', seg: 34, segMenor: 5 });
    m.disco([cx, cy, z], 3.7, lado > 0 ? '#2c8f9a' : '#356f9f', { capa: 'agua', eje: 'z', lados: 26, doble: true });
    m.toro([cx, cy, z], 2.6, 0.1, PAL.aguamarina, { capa: 'brillo', eje: 'z', seg: 26, segMenor: 5 });
    // Soportes de basalto.
    for (const ox of [-3.3, 3.3]) {
      m.cilindroEntre([cx + ox, y, z], [cx + ox * 0.92, cy - 1.4, z], 0.5, 0.34, PAL.basaltoClaro, { lados: 6, colorFin: PAL.nacarSombra });
    }
    // Glifos y luces alrededor del aro.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const gx = cx + Math.cos(a) * 4.4, gy = cy + Math.sin(a) * 4.4;
      m.esfera([gx, gy, z + lado * 0.9], 0.2, i % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
      if (i % 2 === 0) luces.push({ pos: [gx, gy, z + lado * 1.1], tam: 3.4, color: i % 4 === 0 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.05, pulso: 0.08, fase: i + lado });
    }
  }
  // Pasillo de lajas entre las dos puertas y hasta el sur.
  for (let i = 0; i < 16; i++) {
    const z = cz + 15 - i * 1.9;
    const x = cx + Math.sin(i * 0.5) * 0.8;
    m.caja([x, suelo(x, z) + 0.12, z], [2.4, 0.16, 1.15], i % 2 ? PAL.nacarSombra : mezcla(PAL.basaltoClaro, PAL.nacarSombra, 0.4));
  }
  // Burbujas luminosas que suben del estanque.
  const r = rndSemilla(1616);
  for (let i = 0; i < 18; i++) {
    const a = r() * Math.PI * 2, rad = 1 + r() * 4.2;
    m.esfera([cx + Math.cos(a) * rad, y0 + 1.2 + r() * 5, cz + Math.sin(a) * rad], 0.12 + r() * 0.16, i % 2 ? PAL.aguamarina : PAL.nacar, { capa: i % 3 === 0 ? 'brillo' : 'membrana', det: 4, seg: 6 });
  }
  // Algas y corales en el borde.
  for (let i = 0; i < 18; i++) {
    const a = r() * Math.PI * 2, rad = 11 + r() * 6;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
    const y = suelo(x, z);
    if (Math.abs(x - cx) < 3 && Math.abs(z - cz) < 15) continue;
    if (r() > 0.5) algaAlta(m, [x, y, z], 3 + r() * 4, 0.6 + r() * 0.4, '#1d5e63', r() > 0.5 ? PAL.aguamarina : PAL.violeta, r() * 20);
    else coralRama(m, [x, y, z], 1.6 + r() * 1.8, 0.2 + r() * 0.12, PAL.perla, PAL.aguamarina, 1600 + i, 1);
  }
  return { id: 'N16', malla: m, luces };
}

/** N17 · La Asamblea de los Tres Anillos: podio con tres aros encontrados y gradas curvas. */
export function construirN17(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = 78, cz = -150;
  const y0 = suelo(cx, cz);
  // Podio central.
  m.disco([cx, y0 + 0.2, cz], 6.0, mezcla(PAL.basaltoClaro, PAL.jadeOscuro, 0.3), { lados: 26, doble: true });
  m.toro([cx, y0 + 0.24, cz], 6.0, 0.22, PAL.nacar, { eje: 'y', seg: 28, segMenor: 5 });
  m.cilindro([cx, y0 + 0.2, cz], 2.2, 1.8, 1.3, PAL.nacarSombra, { lados: 14, colorFin: PAL.nacar });
  // Tres anillos encontrados.
  const anillos: [number, number, number, number, number][] = [
    [4.6, 0.42, 0.0, 0.0, 0],
    [3.8, 0.36, 0.9, 0.0, 1],
    [3.0, 0.32, -0.8, 0.4, 2],
  ];
  anillos.forEach(([R, r, giroZ, giroY, k]) => {
    const cy = y0 + 6.4;
    const luz = k === 0 ? PAL.aguamarina : k === 1 ? PAL.ambarCalido : PAL.violeta;
    m.toro([cx, cy, cz], R, r, k === 0 ? PAL.nacar : k === 1 ? PAL.nacarSombra : PAL.perla, { eje: 'x', seg: 32, segMenor: 8, giro: [0.1, giroY, giroZ] });
    m.toro([cx, cy, cz], R, 0.12, luz, { capa: 'brillo', eje: 'x', seg: 32, segMenor: 5, giro: [0.1, giroY, giroZ] });
    luces.push({ pos: [cx + Math.cos(k * 2.1) * R, cy + Math.sin(k * 2.1) * R, cz + (k - 1) * 0.6], tam: 5.4, color: luz, fuerza: 1.15, pulso: 0.06, fase: k });
  });
  m.esfera([cx, y0 + 6.4, cz], 1.2, PAL.perla, { det: 8, seg: 14, colorFin: PAL.aguamarina });
  m.esfera([cx, y0 + 6.4, cz], 0.8, PAL.aguamarina, { capa: 'brillo', det: 6, seg: 9 });
  luces.push({ pos: [cx, y0 + 6.4, cz], tam: 11, color: PAL.aguamarina, fuerza: 1.45, pulso: 0.07 });
  // Tres gradas curvas de asientos alrededor del podio.
  for (let grada = 0; grada < 3; grada++) {
    const rad = 9.6 + grada * 2.2;
    const y = y0 + 0.25 + grada * 0.32;
    m.toro([cx, y, cz], rad, 0.2, grada % 2 ? PAL.nacarSombra : PAL.basaltoClaro, { eje: 'y', seg: 40, segMenor: 5, arco: [0.35, Math.PI * 2 - 0.95] });
    const n = 20 + grada * 4;
    for (let i = 0; i < n; i++) {
      const a = 0.7 + (i / (n - 1)) * (Math.PI * 2 - 1.4);
      const sx = cx + Math.cos(a) * rad, sz = cz + Math.sin(a) * rad;
      m.caja([sx, y + 0.45, sz], [1.0, 0.5, 0.5], (i + grada) % 4 === 0 ? PAL.ambar : PAL.nacarSombra, { giro: [0, -a + Math.PI / 2, 0] });
      if ((i + grada) % 5 === 0) m.esfera([sx, y + 0.95, sz], 0.16, (i + grada) % 2 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    }
  }
  // Arco de entrada al sur y estandartes.
  const ey = suelo(cx, cz + 13.5);
  arcoNacar(m, [cx, ey, cz + 13.5], 3.8, 0, PAL.nacar, PAL.jadeClaro, PAL.jadeClaro);
  luces.push({ pos: [cx, ey + 4.8, cz + 13.5], tam: 5, color: PAL.jadeClaro, fuerza: 1.05, pulso: 0.05 });
  for (const lado of [-1, 1]) {
    const px = cx + lado * 4.4, pz = cz + 12.5;
    const py = suelo(px, pz);
    m.cilindro([px, py, pz], 0.12, 0.08, 4.6, PAL.jadeOscuro, { lados: 5 });
    const est: V3[] = [[px + lado * 0.1, py + 4.4, pz], [px + lado * 1.4, py + 4.0, pz], [px + lado * 1.0, py + 2.2, pz], [px + lado * 0.1, py + 2.6, pz]];
    m.cinta(est, 0.5, lado > 0 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'membrana', normalRef: [0, 0, 1], colorFin: PAL.nacar, doble: true });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = cx + Math.cos(a) * 15.5, z = cz + Math.sin(a) * 15.5;
    if (Math.abs(x - cx) < 3 && z > cz + 10) continue;
    const y = suelo(x, z);
    if (i % 3 === 0) {
      const top = farolPlanta(m, [x, y, z], 2.6, a, i % 2 ? PAL.aguamarina : PAL.ambarCalido, { inclina: 0.28 });
      luces.push({ pos: top, tam: 3.6, color: i % 2 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.0, pulso: 0.05, fase: i });
    } else algaAlta(m, [x, y, z], 3 + (i % 4) * 1.1, 0.6 + (i % 3) * 0.15, '#1d5e63', i % 2 ? PAL.jadeClaro : PAL.aguamarina, i * 1.4);
  }
  return { id: 'N17', malla: m, luces };
}

/** N18 · El Refugio de las Lámparas Lejanas: cúpula cálida y un camino de lámparas que se pierde a lo lejos. */
export function construirN18(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = -56, cz = -176;
  const r = rndSemilla(1818);
  const yd = suelo(cx, cz);
  // Refugio: cúpula de concha abierta al sur.
  m.disco([cx, yd + 0.2, cz], 7.4, mezcla(PAL.basaltoClaro, PAL.ambar, 0.16), { lados: 26, doble: true });
  m.toro([cx, yd + 0.24, cz], 7.4, 0.2, PAL.nacar, { eje: 'y', seg: 28, segMenor: 5 });
  pabellonConcha(m, [cx, yd + 0.2, cz - 1.2], 5.0, 6.2, 0.0, PAL.crema, PAL.ambar, PAL.ambarCalido, 10);
  luces.push({ pos: [cx, yd + 3.6, cz - 1.2], tam: 10, color: PAL.ambar, fuerza: 1.4, pulso: 0.05 });
  luces.push({ pos: [cx, yd + 1.6, cz + 5.0], tam: 5.4, color: PAL.ambarCalido, fuerza: 1.15, pulso: 0.05, fase: 1 });
  // Bancos de descanso alrededor.
  for (const [dx, dz, giro] of [[-4.6, 3.2, 0.5], [4.6, 3.2, -0.5], [-5.2, -2.8, 1.2], [5.2, -2.8, -1.2]] as const) {
    const x = cx + dx, z = cz + dz;
    const y = suelo(x, z);
    m.caja([x, y + 0.55, z], [2.2, 0.22, 0.8], '#8a6a4e', { giro: [0, giro, 0] });
    for (const ox of [-0.85, 0.85]) m.caja([x + Math.cos(giro) * ox, y + 0.3, z - Math.sin(giro) * ox], [0.2, 0.6, 0.6], PAL.basaltoClaro, { giro: [0, giro, 0] });
  }
  // Camino de lámparas que se pierde hacia el oeste: cada vez más lejanas y tenues.
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const x = cx - 8 - i * 1.35 + Math.sin(i * 0.7) * 1.6;
    const z = cz - 2 - i * 0.9 + Math.cos(i * 0.5) * 1.4;
    const y = suelo(x, z);
    const alto = 2.6 + (i % 3) * 0.5;
    m.cilindro([x, y, z], 0.09, 0.06, alto, PAL.jadeOscuro, { lados: 5 });
    m.toro([x, y + alto - 0.1, z], 0.3, 0.06, PAL.nacarSombra, { eje: 'y', seg: 10, segMenor: 5 });
    m.esfera([x, y + alto + 0.18, z], 0.28, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7 });
    luces.push({ pos: [x, y + alto + 0.2, z], tam: 5.2 - t * 2.4, color: PAL.ambarCalido, fuerza: 1.2 - t * 0.25, pulso: 0.08, fase: i * 0.6 });
  }
  // Lámparas flotantes altas sobre el refugio.
  for (let i = 0; i < 10; i++) {
    const a = r() * Math.PI * 2, rad = 6 + r() * 14;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
    const y = yd + 9 + r() * 8;
    m.esfera([x, y, z], 0.24 + r() * 0.14, i % 3 === 0 ? PAL.aguamarina : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    m.toro([x, y, z], 0.34, 0.06, PAL.nacarSombra, { eje: 'y', seg: 10, segMenor: 4 });
    luces.push({ pos: [x, y, z], tam: 3.6, color: i % 3 === 0 ? PAL.aguamarina : PAL.ambarCalido, fuerza: 1.0, pulso: 0.1, fase: r() * 6 });
  }
  // Algas y corales templados alrededor.
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, rad = 8 + r() * 13;
    const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad * 0.95;
    const y = suelo(x, z);
    if (Math.abs(x - cx) < 4 && Math.abs(z - cz) < 4) continue;
    const el = r();
    if (el < 0.45) algaAlta(m, [x, y, z], 3 + r() * 4, 0.6 + r() * 0.4, '#1d5e63', r() > 0.5 ? PAL.ambarCalido : PAL.jadeClaro, r() * 20);
    else if (el < 0.75) algaAncha(m, [x, y, z], 1.6 + r() * 1.4, 0.9 + r() * 0.6, r() * 6.28, '#2a7f78', PAL.jadeClaro, 0.42);
    else coralRama(m, [x, y, z], 1.2 + r() * 1.6, 0.18 + r() * 0.1, PAL.perla, PAL.rosa, 1800 + i, 1);
  }
  lucesCirculo(luces, [cx, yd + 2, cz], 5.5, 4, 1.4, 4.2, PAL.ambarCalido, undefined, 0.6);
  return { id: 'N18', malla: m, luces };
}

/** Devuelve las escenas de los barrios de Nácar (N07–N18) en orden. */
export function construirBarrios(): EscenaVisual[] {
  return [
    construirN07(), construirN08(), construirN09(), construirN10(), construirN11(), construirN12(),
    construirN13(), construirN14(), construirN15(), construirN16(), construirN17(), construirN18(),
  ];
}
