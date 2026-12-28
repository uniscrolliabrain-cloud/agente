// Escenarios de entrada de Nácar: N01 Ensenada de la Aguja, N02 Jardín de los Faroles y N03 El Desfiladero del Canto.
import { Malla, mezcla, oscurece, type Color, type V3 } from '../../motor/geometria.ts';
import type { FocoDef } from '../../motor/focos.ts';
import { PAL, algaAlta, algaAncha, arcoNacar, coralRama, farolPlanta, lucesCirculo, rndSemilla, type EscenaVisual } from './comun.ts';
import { alturaTerrenoNacar } from '../datos.ts';

function anemona(m: Malla, base: V3, tam: number, color: Color, luz: Color): void {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const top: V3 = [base[0] + Math.cos(a) * tam * 0.8, base[1] + tam * 1.3, base[2] + Math.sin(a) * tam * 0.8];
    m.tubo([base, [base[0] + Math.cos(a) * tam * 0.3, base[1] + tam * 0.6, base[2] + Math.sin(a) * tam * 0.3], top], [0.07, 0.05, 0.02], color, { lados: 4, capa: 'mate' });
  }
  m.esfera([base[0], base[1] + tam * 1.35, base[2]], tam * 0.22, luz, { capa: 'brillo', det: 4, seg: 6 });
}

function embarcacion(m: Malla, centro: V3, giro: number, escala = 1): void {
  const s = escala;
  // Casco de tablas curvas.
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const pts: V3[] = [];
    for (let k = 0; k <= 8; k++) {
      const a = -1 + (k / 8) * 2;
      const x = Math.sin(a * 1.25) * 2.5 * s;
      const y = centro[1] + 0.25 * s + (t - 0.5) * 0.9 * s * (1 - Math.abs(a) * 0.5) + Math.cos(a * 1.25 + Math.PI) * 0.22 * s;
      pts.push([centro[0] + Math.cos(giro) * x - Math.sin(giro) * (t - 0.5) * 1.25 * s, y, centro[2] + Math.sin(giro) * x + Math.cos(giro) * (t - 0.5) * 1.25 * s]);
    }
    m.cinta(pts, [0.2, 0.42, 0.5, 0.55, 0.58, 0.55, 0.5, 0.42, 0.2].map((v) => v * s), i % 2 ? '#2f8f92' : '#357c80', { normalRef: [0, 1, 0], colorFin: PAL.nacar, doble: true });
  }
  // Proa en espiral y banco.
  const p0: V3 = [centro[0] - Math.cos(giro) * 2.3 * s, centro[1] + 0.45 * s, centro[2] - Math.sin(giro) * 2.3 * s];
  const proa: V3[] = [p0, [p0[0] - Math.cos(giro) * 0.4 * s, p0[1] + 1.1 * s, p0[2] - Math.sin(giro) * 0.4 * s], [p0[0] + Math.cos(giro) * 0.1 * s, p0[1] + 1.5 * s, p0[2] + Math.sin(giro) * 0.1 * s], [p0[0] + Math.cos(giro) * 0.5 * s, p0[1] + 1.2 * s, p0[2] + Math.sin(giro) * 0.5 * s]];
  m.tubo(proa, [0.16 * s, 0.13 * s, 0.1 * s, 0.07 * s], PAL.ambar, { lados: 6 });
  // Mástil y vela original de membrana.
  const mastil: V3 = [centro[0] + 0.2 * s, centro[1] + 0.3 * s, centro[2]];
  m.tubo([mastil, [mastil[0], mastil[1] + 3.6 * s, mastil[2]]], [0.09 * s, 0.06 * s], '#8a6a4e', { lados: 6 });
  const velaA: V3 = [mastil[0], mastil[1] + 3.3 * s, mastil[2]];
  const velaB: V3 = [mastil[0] + Math.cos(giro + 0.4) * 2.1 * s, mastil[1] + 2.0 * s, mastil[2] + Math.sin(giro + 0.4) * 2.1 * s];
  const vela: V3[] = [velaA, [mastil[0] + Math.cos(giro + 0.4) * 1.1 * s, mastil[1] + 2.85 * s, mastil[2] + Math.sin(giro + 0.4) * 1.1 * s], velaB, [mastil[0] + Math.cos(giro + 0.4) * 0.9 * s, mastil[1] + 1.3 * s, mastil[2] + Math.sin(giro + 0.4) * 0.9 * s]];
  m.cinta(vela, [0.15 * s, 0.75 * s, 1.0 * s, 0.55 * s], PAL.crema, { capa: 'membrana', normalRef: [0, 0, 1], colorFin: PAL.ambar });
  // Farolillo de proa.
  m.esfera([p0[0] + Math.cos(giro) * 0.35 * s, p0[1] - 0.15 * s, p0[2] + Math.sin(giro) * 0.35 * s], 0.22 * s, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 6 });
}

function rocaCostera(m: Malla, x: number, z: number, tam: number, semilla: number, color = PAL.basaltoClaro): V3 {
  const y = alturaTerrenoNacar(x, z) + tam * 0.35;
  m.roca([x, y, z], [tam, tam * 0.72, tam * 0.9], semilla, color);
  return [x, y, z];
}

export function construirN01(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];

  // Sendero de lajas de nácar desde el inicio hasta la rampa.
  for (let i = 0; i < 11; i++) {
    const z = 28 - i * 1.28;
    const x = Math.sin(i * 0.9) * 0.55;
    const y = alturaTerrenoNacar(x, z) + 0.07;
    m.disco([x, y, z], i % 2 ? 0.72 : 0.6, i % 3 === 0 ? '#e9dcc4' : PAL.nacarSombra, { lados: 9, doble: true });
    if (i % 3 === 0) {
      const lado = i % 2 ? 1 : -1;
      m.esfera([x + lado * 0.95, y + 0.16, z - 0.2], 0.13, i % 2 ? PAL.rosa : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
      m.tubo([[x + lado * 0.95, y, z - 0.2], [x + lado * 0.95, y + 0.15, z - 0.2]], [0.05, 0.03], PAL.hierbaOscura, { lados: 4 });
    }
  }

  // Rampa de piedra clara hacia el agua.
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const z = 15.5 - t * 13.5;
    const y = alturaTerrenoNacar(0, z) + 0.12;
    m.caja([0, y, z], [3.6, 0.28, 1.35], mezcla(PAL.arenaClara, PAL.nacar, 0.35 + 0.2 * (i % 2)), { giro: [0, 0.02 * Math.sin(i), 0] });
    if (i % 3 === 0) {
      for (const lado of [-1, 1]) {
        m.caja([lado * 2.05, y + 0.5, z], [0.34, 0.9, 0.34], PAL.nacarSombra);
        m.esfera([lado * 2.05, y + 1.05, z], 0.18, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
        luces.push({ pos: [lado * 2.05, y + 1.08, z], tam: 1.5, color: PAL.ambarCalido, fuerza: 1.15, pulso: 0.04, fase: i + lado });
      }
    }
  }

  // Muelle con postes, tablas y barandilla.
  const xMuelle = -7;
  for (let i = 0; i < 9; i++) {
    const z = 12.5 - i * 1.9;
    const y = 0.95 + i * 0.04;
    m.caja([xMuelle, y, z], [3.8, 0.2, 1.72], i % 2 ? '#b9976c' : '#a8855c');
    for (const lado of [-1, 1]) {
      m.cilindro([xMuelle + lado * 1.7, y - 4.6, z + (i % 2 ? 0.4 : -0.4)], 0.17, 0.14, 4.9, '#6b5847', { lados: 6 });
    }
    if (i === 0 || i === 3 || i === 6 || i === 8) {
      for (const lado of [-1, 1]) {
        m.cilindro([xMuelle + lado * 1.8, y, z], 0.12, 0.1, 1.25, '#7c6751', { lados: 6 });
        m.esfera([xMuelle + lado * 1.8, y + 1.32, z], 0.2, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
        luces.push({ pos: [xMuelle + lado * 1.8, y + 1.35, z], tam: 2.1, color: PAL.ambarCalido, fuerza: 1.35, pulso: 0.055, fase: i });
      }
    }
  }
  m.caja([xMuelle, 0.9, -4.4], [4.4, 0.34, 1.2], '#b9976c');

  // Barca amarrada junto al muelle.
  embarcacion(m, [xMuelle - 3.6, 0.15, 3.4], 0.35, 1.0);
  m.tubo([[xMuelle - 2.2, 0.85, 3.2], [xMuelle - 1.7, 1.0, 3.6], [xMuelle - 1.8, 1.1, 4.1]], 0.045, '#d8c49a', { lados: 5 });
  luces.push({ pos: [xMuelle - 5.6, 0.65, 4.55], tam: 3.2, color: PAL.ambar, fuerza: 1.5, pulso: 0.07 });

  // Poste de mareas con bandas.
  const poste: V3 = [4.4, alturaTerrenoNacar(4.4, 14), 14];
  m.cilindro(poste, 0.24, 0.18, 4.4, PAL.basaltoClaro, { lados: 8 });
  for (let i = 0; i < 6; i++) {
    m.cilindro([poste[0], poste[1] + 0.5 + i * 0.62, poste[2]], 0.255, 0.245, 0.32, i % 2 ? PAL.ambar : PAL.petroleo, { lados: 8 });
  }
  m.esfera([poste[0], poste[1] + 4.7, poste[2]], 0.34, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7 });
  luces.push({ pos: [poste[0], poste[1] + 4.75, poste[2]], tam: 3.4, color: PAL.ambar, fuerza: 1.45, pulso: 0.05 });
  // Cuerda y boya.
  m.tubo([[poste[0] + 0.2, poste[1] + 2.9, poste[2] + 0.1], [5.4, 0.8, 11.8], [6.6, 0.25, 8.8]], 0.035, '#c9b389', { lados: 4 });

  // La Aguja: gran farallón con veta de nácar.
  const aguja: V3 = [-24, alturaTerrenoNacar(-24, -18), -18];
  const agujaPts: V3[] = [aguja, [-24.4, 5, -18.2], [-23.6, 10, -17.8], [-24.2, 15, -18.4], [-23.8, 19.5, -18]];
  m.tubo(agujaPts, [3.6, 2.6, 1.7, 0.9, 0.12], PAL.basaltoClaro, { lados: 9, colorFin: '#6c7b8c' });
  m.roca([-22.4, 1.0, -15.6], [3.2, 2.4, 2.8], 44, PAL.basalto);
  m.roca([-26.2, -0.4, -20.2], [2.6, 2.0, 2.4], 45, oscurece(PAL.basaltoClaro, 0.15));
  const veta: V3[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const a = t * Math.PI * 3.2;
    veta.push([-24 + Math.cos(a) * (2.6 * (1 - t * 0.82)), 1.5 + t * 16.5, -15.9 + Math.sin(a) * 1.6 * (1 - t * 0.7) * 0.5]);
  }
  m.tubo(veta.map((p, i) => [p[0], p[1], -18 + 1.9 * (1 - i / 12) + 0.4] as V3), 0.12, PAL.aguamarina, { capa: 'brillo', lados: 5, colorFin: PAL.nacar });
  luces.push({ pos: [-23.4, 10.5, -18], tam: 10, color: PAL.aguamarina, fuerza: 0.8, pulso: 0.04 });

  // Espiral luminosa bajo el agua, visible desde el muelle.
  const espiral: V3[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = t * Math.PI * 4.4;
    const r = 1.0 + t * 4.6;
    const x = 2.5 + Math.cos(a) * r;
    const z = -17 + Math.sin(a) * r * 0.76;
    espiral.push([x, alturaTerrenoNacar(x, z) + 0.55 + t * 0.5, z]);
  }
  m.tubo(espiral, 0.14, '#4fd2cf', { capa: 'brillo', lados: 6, colorFin: '#baf3ec' });
  m.esfera([2.5, alturaTerrenoNacar(2.5, -17) + 1.5, -17], 0.42, '#eaf7f0', { capa: 'brillo', det: 5, seg: 8 });
  luces.push({ pos: [2.5, alturaTerrenoNacar(2.5, -17) + 1.6, -17], tam: 5.0, color: PAL.aguamarina, fuerza: 0.95, pulso: 0.08 });
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    luces.push({ pos: [2.5 + Math.cos(a) * 4.6, -4.4, -17 + Math.sin(a) * 3.3], tam: 2.0, color: PAL.jadeClaro, fuerza: 0.75, pulso: 0.1, fase: i });
  }

  // Rocas y vegetación costera con composición.
  rocaCostera(m, -13.5, 17.5, 2.6, 3, PAL.basaltoClaro);
  rocaCostera(m, -17, 22, 1.9, 7, PAL.basaltoClaro);
  rocaCostera(m, 10.5, 19, 2.8, 9, PAL.basaltoClaro);
  rocaCostera(m, 14.5, 23.5, 2.2, 12, PAL.basalto);
  rocaCostera(m, 2.8, 17.8, 1.3, 15, PAL.nacarSombra);
  rocaCostera(m, -2.8, 17.2, 1.5, 17, PAL.nacarSombra);
  rocaCostera(m, -9.5, 14.8, 1.2, 21, PAL.basaltoClaro);
  // Arbustos, hierbas doradas y flores de costa.
  const r = rndSemilla(101);
  for (let i = 0; i < 52; i++) {
    const x = -32 + r() * 64;
    const z = 14 + r() * 32;
    if (Math.abs(x) < 3.8 && z < 29) continue;
    if (Math.abs(x + 7) < 2.6 && z < 13) continue;
    const y = alturaTerrenoNacar(x, z);
    const alto = 0.5 + r() * 0.8;
    for (let k = 0; k < 3; k++) {
      const a = -0.5 + k * 0.5;
      m.cinta([[x, y, z], [x + a * 0.4, y + alto * 0.6, z + 0.1], [x + a * 0.9, y + alto, z + 0.25]], [0.08, 0.07, 0.01], mezcla(PAL.hierba, PAL.ambarCalido, 0.25 + 0.3 * r()), { normalRef: [0, 1, 0.2], doble: true });
    }
    if (i % 4 === 0) m.esfera([x, y + 0.35, z], 0.36 + r() * 0.15, mezcla(PAL.hierbaOscura, PAL.jade, 0.4), { det: 4, seg: 6, escala: [1.3, 0.8, 1.2] });
    if (i % 5 === 1) m.esfera([x + 0.2, y + alto + 0.08, z - 0.1], 0.12, r() > 0.5 ? PAL.rosa : PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 5 });
  }
  // Dos árboles de costa inclinados por el viento.
  for (const [tx, tz, sc] of [[-16, 28, 1], [16.5, 30, 0.85]] as const) {
    const y = alturaTerrenoNacar(tx, tz);
    m.tubo([[tx, y, tz], [tx - 0.4 * sc, y + 1.8 * sc, tz + 0.2], [tx - 0.2 * sc, y + 3.6 * sc, tz], [tx + 0.5 * sc, y + 4.7 * sc, tz]], [0.34 * sc, 0.26 * sc, 0.2 * sc, 0.1 * sc], '#7c6048', { lados: 7 });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      m.cinta([[tx + 0.4 * sc, y + 4.4 * sc, tz], [tx + 0.4 * sc + Math.cos(a) * 1.4 * sc, y + 4.9 * sc, tz + Math.sin(a) * 1.2 * sc], [tx + 0.4 * sc + Math.cos(a) * 2.4 * sc, y + 4.2 * sc, tz + Math.sin(a) * 2.2 * sc]], [0.2 * sc, 0.95 * sc, 0.1 * sc], k % 2 ? PAL.hierba : PAL.jadeClaro, { normalRef: [0, 1, 0], doble: true, colorFin: PAL.hierbaOscura });
    }
  }
  // Nubes lejanas low-poly.
  for (const [cx, cy, cz, sc] of [[-48, 44, -90, 9], [36, 50, -110, 11], [-20, 58, -160, 12], [60, 38, -60, 7]] as const) {
    for (let k = 0; k < 4; k++) {
      m.esfera([cx + (k - 1.5) * sc * 0.6, cy + (k % 2) * sc * 0.15, cz + Math.sin(k * 1.7) * sc * 0.3], sc * (0.55 + (k % 2) * 0.2), '#f4ead9', { det: 5, seg: 8, escala: [1.5, 0.55, 0.9], capa: 'mate' });
    }
  }

  // Pradera submarina de la ensenada.
  const r2 = rndSemilla(202);
  for (let i = 0; i < 30; i++) {
    const x = -22 + r2() * 44;
    const z = -6 - r2() * 18;
    const y = alturaTerrenoNacar(x, z);
    if (y > -1.6) continue;
    if (r2() > 0.5) algaAlta(m, [x, y, z], 1.8 + r2() * 2.4, 0.55 + r2() * 0.4, PAL.jadeOscuro, r2() > 0.5 ? PAL.aguamarina : PAL.jadeClaro, r2() * 9);
    else algaAncha(m, [x, y, z], 1.2 + r2() * 1.2, 0.8 + r2() * 0.5, r2() * 6.28, '#2c8d78', PAL.aguamarina, 0.45);
  }
  lucesCirculo(luces, [0, 0, 10], 9, 4, -1.8, 2.2, PAL.aguamarina, undefined, 2.1);

  return { id: 'N01', malla: m, luces };
}

export function construirN02(): EscenaVisual {
  const m = new Malla();
  const dinFarol = new Malla();
  const dinJardin = new Malla();
  const luces: FocoDef[] = [];
  const lucesFarol: FocoDef[] = [];
  const lucesJardin: FocoDef[] = [];
  const centro: V3 = [0, -12, -36];

  // Avenida natural de rocas curvas.
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const z = -23 - t * 31;
      const x = lado * (4.2 + Math.sin(t * 2.4) * 1.9 + (lado > 0 ? 1.2 : 0));
      const y = alturaTerrenoNacar(x, z);
      m.roca([x, y + 0.7, z], [1.7 + (i % 3) * 0.35, 1.15 + (i % 2) * 0.4, 1.6], i * 7 + lado * 3, i % 2 ? PAL.basaltoClaro : mezcla(PAL.basaltoClaro, PAL.jadeOscuro, 0.25));
    }
  }
  // Terraza central y escalones de piedra de nácar.
  for (let i = 0; i < 4; i++) {
    const y = alturaTerrenoNacar(0, -36) + i * 0.22;
    m.disco([0, y, -36], 9.5 - i * 1.6, i % 2 ? mezcla(PAL.basaltoClaro, PAL.nacarSombra, 0.32) : mezcla(PAL.basaltoClaro, PAL.jadeOscuro, 0.45), { capa: 'mate', lados: 22, doble: true });
  }
  // Roca-arco del túnel breve.
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    const x = -10 + Math.cos(a) * 3.8;
    const y = alturaTerrenoNacar(x, -31) + Math.sin(a) * 4.4;
    m.roca([x, y, -31], [1.15, 0.95, 1.6], 30 + i, PAL.basalto);
  }

  // Faroles vivos: dos encendidos, el tercero espera la derivación.
  const p1 = [centro[0] - 6.4, alturaTerrenoNacar(-6.4, -34) + 0.2, -34] as V3;
  const p2 = [centro[0] + 6.8, alturaTerrenoNacar(6.8, -37) + 0.25, -37] as V3;
  const p3 = [centro[0] + 0.4, alturaTerrenoNacar(0.4, -43.5) + 0.25, -43.5] as V3;
  m.roca([p1[0], p1[1] - 0.4, p1[2]], [1.8, 0.8, 1.8], 61, PAL.nacarSombra);
  m.roca([p2[0], p2[1] - 0.4, p2[2]], [1.8, 0.8, 1.8], 62, PAL.nacarSombra);
  m.roca([p3[0], p3[1] - 0.4, p3[2]], [2.1, 0.95, 2.1], 63, PAL.basaltoClaro);
  const top1 = farolPlanta(m, p1, 5.4, 0.3, PAL.ambarCalido);
  const top2 = farolPlanta(m, p2, 5.9, 3.4, PAL.aguamarina);
  farolPlanta(m, p3, 6.2, 1.8, PAL.ambar, { apagado: true }); // estructura apagada hasta reparar la derivación
  luces.push({ pos: top1, tam: 7.5, color: PAL.ambar, fuerza: 1.8, pulso: 0.07, fase: 0.4 });
  luces.push({ pos: top2, tam: 7.5, color: PAL.aguamarina, fuerza: 1.7, pulso: 0.07, fase: 1.9 });
  luces.push({ pos: [p1[0] + 1.5, p1[1] + 1.2, p1[2] + 1], tam: 2.6, color: PAL.ambarCalido, fuerza: 1.1, pulso: 0.05, fase: 2 });
  luces.push({ pos: [p2[0] - 1.6, p2[1] + 1.1, p2[2] + 0.8], tam: 2.6, color: PAL.jadeClaro, fuerza: 1.1, pulso: 0.05, fase: 3 });

  // Derivación: válvula, tubería y pieza atascada junto al tercer farol.
  const valvula: V3 = [2.9, alturaTerrenoNacar(2.9, -45) + 1.1, -45];
  m.tubo([[0.4, p3[1] + 0.2, -43.5], [1.3, p3[1] + 0.35, -44.3], [2.4, valvula[1], valvula[2]]], [0.16, 0.15, 0.14], PAL.nacarSombra, { lados: 6 });
  m.toro(valvula, 0.62, 0.1, PAL.ambar, { eje: 'z', seg: 18, segMenor: 6 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    m.caja(valvula, [1.1, 0.1, 0.1], PAL.ambarCalido, { giro: [0, 0, a] });
  }
  m.cilindro([valvula[0], valvula[1] - 1.1, valvula[2]], 0.12, 0.1, 1.1, PAL.jadeOscuro, { lados: 6 });
  m.caja([valvula[0] - 1.6, valvula[1] + 0.9, valvula[2] - 0.1], [0.9, 0.45, 0.6], '#7d8ea0', { giro: [0.3, 0.4, 0.6] });

  // Tercer farol encendido (grupo dinámico) y jardín iluminado.
  dinFarol.esfera([p3[0] + Math.cos(1.8) * 6.2 * 0.35, p3[1] + 6.25, p3[2] + Math.sin(1.8) * 6.2 * 0.35], 0.8, PAL.ambarCalido, { capa: 'brillo', det: 6, seg: 9, escala: [1.25, 0.6, 1.25] });
  lucesFarol.push({ pos: [p3[0] + Math.cos(1.8) * 2.2, p3[1] + 6.1, p3[2] + Math.sin(1.8) * 2.2], tam: 9.5, color: PAL.ambar, fuerza: 2.0, pulso: 0.06, fase: 0.8, grupo: 'din:farol3' });
  lucesFarol.push({ pos: [valvula[0], valvula[1] + 0.3, valvula[2]], tam: 3.4, color: PAL.ambar, fuerza: 1.2, pulso: 0.08, grupo: 'din:farol3' });
  // Avenida iluminada por fases: cintas de luz y brotes nuevos.
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const z = -27 - t * 24;
    const x = Math.sin(t * 5.6) * 2.5;
    const y = alturaTerrenoNacar(x, z) + 0.35;
    const col = i % 2 ? PAL.ambarCalido : PAL.aguamarina;
    dinJardin.esfera([x, y, z], 0.26, col, { capa: 'brillo', det: 4, seg: 6 });
    lucesJardin.push({ pos: [x, y + 0.15, z], tam: 2.8, color: col, fuerza: 1.25, pulso: 0.09, fase: i * 0.6, grupo: 'din:jardin' });
  }
  for (const [x, z, col] of [[-1.8, -47.2, PAL.aguamarina], [2.0, -48.0, PAL.jadeClaro], [-0.4, -49.0, PAL.ambarCalido], [4.2, -47.4, PAL.aguamarina]] as const) {
    const y = alturaTerrenoNacar(x, z);
    dinJardin.esfera([x, y + 0.5, z], 0.35, col, { capa: 'brillo', det: 5, seg: 7 });
    dinJardin.tubo([[x, y, z], [x + 0.1, y + 0.45, z]], [0.07, 0.04], PAL.jade, { lados: 5 });
  }

  // Algas altas, hojas anchas y corales que forman el jardín.
  const r = rndSemilla(303);
  for (let i = 0; i < 64; i++) {
    const x = -23 + r() * 46;
    const z = -16 - r() * 48;
    const y = alturaTerrenoNacar(x, z);
    if (Math.abs(x) < 2.2 && z > -46) continue; // deja la avenida legible
    const dCentro = Math.hypot(x, z + 36);
    if (dCentro < 3.4) continue;
    const elige = r();
    if (elige < 0.45) {
      algaAlta(m, [x, y, z], 5 + r() * 7, 0.9 + r() * 0.7, r() > 0.5 ? PAL.jadeOscuro : '#226e69', r() > 0.55 ? PAL.jadeClaro : PAL.aguamarina, r() * 20);
    } else if (elige < 0.8) {
      algaAncha(m, [x, y, z], 2.4 + r() * 2.2, 1.4 + r() * 1.1, r() * 6.28, r() > 0.5 ? '#2a8b7f' : '#3a9d76', r() > 0.4 ? PAL.jadeClaro : PAL.aguamarina, 0.4 + r() * 0.25);
    } else {
      coralRama(m, [x, y, z], 2 + r() * 2.4, 0.22 + r() * 0.12, r() > 0.5 ? PAL.perla : PAL.coral, r() > 0.5 ? PAL.rosa : PAL.ambarCalido, 400 + i, 1);
    }
  }
  // Lúmparas: cápsulas radiales con pétalos mate y luz de miel.
  for (let i = 0; i < 20; i++) {
    const a = r() * Math.PI * 2, rad = 8 + r() * 15;
    const x = Math.cos(a) * rad, z = -36 + Math.sin(a) * rad;
    const y = alturaTerrenoNacar(x, z);
    if (Math.abs(x) < 2.5 && z > -45) continue;
    const alto = 0.9 + r() * 1.3;
    m.cilindro([x, y, z], 0.09, 0.07, alto, PAL.jadeOscuro, { lados: 5 });
    const top: V3 = [x, y + alto, z];
    for (let k = 0; k < 5; k++) {
      const al = (k / 5) * Math.PI * 2;
      m.caja([top[0] + Math.cos(al) * 0.3, top[1] + 0.1, top[2] + Math.sin(al) * 0.3], [0.32, 0.08, 0.5], PAL.perla, { giro: [0.35, -al, 0] });
    }
    const col = r() > 0.4 ? PAL.ambarCalido : PAL.aguamarina;
    m.esfera([top[0], top[1] + 0.22, top[2]], 0.24, col, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [top[0], top[1] + 0.25, top[2]], tam: 2.6, color: col, fuerza: 1.15, pulso: 0.08, fase: r() * 6 });
  }
  // Anemonas y conchas.
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, rad = 5 + r() * 19;
    const x = Math.cos(a) * rad, z = -36 + Math.sin(a) * rad;
    const y = alturaTerrenoNacar(x, z);
    if (x > -2.5 && x < 2.5 && z > -45) continue;
    anemona(m, [x, y, z], 0.5 + r() * 0.5, PAL.jadeOscuro, r() > 0.5 ? PAL.aguamarina : PAL.rosa);
  }
  // Pequeño arco de nácar al fondo del jardín.
  arcoNacar(m, [0, alturaTerrenoNacar(0, -50.5), -50.5], 4.4, Math.PI / 2, PAL.nacar, PAL.jadeClaro, PAL.aguamarina);

  return {
    id: 'N02', malla: m, luces,
    dinamicos: {
      farol3: { malla: dinFarol, luces: lucesFarol, oculto: true },
      jardin: { malla: dinJardin, luces: lucesJardin, oculto: true },
    },
  };
}

export function construirN03(): EscenaVisual {
  const m = new Malla();
  const luces: FocoDef[] = [];
  const cx = -26;
  const r = rndSemilla(404);

  // Paredes de basalto: columnas prismáticas inclinadas que forman una grieta vertical.
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const z = -53.5 - i * 2.5;
      const xBase = cx + lado * (7.9 + Math.sin(i * 0.8 + lado * 1.2) * 0.9 + (i % 3) * 0.4);
      const yFondo = alturaTerrenoNacar(xBase, z) - 2.2;
      const alto = 17 + 10 * Math.abs(Math.sin(i * 0.93 + lado * 0.6));
      // Columna principal en dos tramos con ligera inclinación hacia fuera.
      const xMed = xBase + lado * (0.3 + (i % 2) * 0.25);
      const xTop = xMed + lado * (0.5 + 0.4 * Math.sin(i * 1.7));
      m.cilindroEntre([xBase, yFondo, z], [xMed, yFondo + alto * 0.52, z], 2.55, 2.05, i % 2 ? PAL.basaltoClaro : '#1d2634', { lados: 7, colorFin: '#222c3b' });
      m.cilindroEntre([xMed, yFondo + alto * 0.52 - 0.2, z], [xTop, yFondo + alto, z], 2.05, 1.15, i % 2 ? '#222c3b' : PAL.basaltoClaro, { lados: 7, colorFin: PAL.basaltoClaro });
      // Estratos horizontales tenues.
      if (i % 2 === 0) {
        m.toro([xMed, yFondo + alto * 0.34, z], 2.32, 0.12, '#2c3849', { eje: 'y', seg: 12, segMenor: 4 });
      }
      m.roca([xTop, yFondo + alto + 0.4, z + (r() - 0.5) * 0.5], [1.8 + r() * 0.7, 1.3 + r() * 0.6, 1.7], i * 3 + lado, i % 2 ? PAL.basalto : PAL.basaltoClaro);
      // Segunda columna más baja y retirada para dar masa.
      const xDet = xBase + lado * (2.6 + r() * 1.2);
      const altoDet = 8 + r() * 9;
      m.cilindroEntre([xDet, yFondo, z + 1.1], [xDet + lado * 0.5, yFondo + altoDet, z + 1.1], 2.2, 1.3, PAL.basalto, { lados: 6, colorFin: PAL.basaltoClaro });
      m.roca([xDet + lado * 0.5, yFondo + altoDet + 0.3, z + 1.1], [1.8, 1.1, 1.7], i * 5 + lado + 20, PAL.basalto);
      // Bandas de vibración luminosa en la pared.
      if (i % 3 === 1) {
        const col = i % 2 ? PAL.violeta : PAL.aguamarina;
        const y0 = yFondo + 5.5 + (i % 4) * 2.2;
        const pts: V3[] = [];
        const xCara = xBase - lado * 2.45;
        for (let k = 0; k <= 7; k++) {
          const t = k / 7;
          pts.push([xCara - lado * 0.1 + Math.sin(t * 7 + i) * 0.25, y0 + t * 4.6, z + Math.sin(t * 5.5 + i * 0.8) * 0.5]);
        }
        m.tubo(pts, 0.17, col, { capa: 'brillo', lados: 5, colorFin: PAL.nacar });
        luces.push({ pos: pts[3]!, tam: 4.2, color: col, fuerza: 1.05, pulso: 0.12, fase: i });
      }
    }
  }
  // Suelo del desfiladero: lajas pequeñas pegadas al terreno (nunca flotantes) y corales.
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const z = -54 - t * 38;
    const x = cx + Math.sin(i * 1.3) * 2.1;
    const y = alturaTerrenoNacar(x, z) + 0.1;
    m.esfera([x, y - 0.08, z], 1, i % 2 ? mezcla(PAL.basaltoClaro, PAL.jadeOscuro, 0.35) : PAL.basaltoClaro, { det: 4, seg: 8, escala: [1.5 + (i % 3) * 0.3, 0.16, 1.2] });
  }
  // Tres balcones de basalto con descanso y lamparita.
  const balcones: [number, number, number][] = [[-32.6, 6.5, -61], [-19.2, 8.5, -70], [-32.4, 9.5, -81]];
  for (const [bx, desp, bz] of balcones) {
    const lado = bx > cx ? 1 : -1;
    const by = alturaTerrenoNacar(cx, bz) + desp;
    m.disco([bx, by, bz], 2.7, PAL.basaltoClaro, { lados: 16, doble: true });
    m.toro([bx, by - 0.15, bz], 2.7, 0.28, PAL.basalto, { eje: 'y', seg: 16, segMenor: 6 });
    m.tubo([[bx + lado * 2.2, by - 4.2, bz], [bx, by - 0.3, bz]], [0.5, 0.85], PAL.basalto, { lados: 6 });
    m.roca([bx + lado * 0.8, by + 0.45, bz - 0.7], [0.7, 0.5, 0.8], bx + bz, PAL.basalto);
    const lx = bx - lado * 1.3;
    m.tubo([[lx, by, bz + 0.9], [lx, by + 1.0, bz + 0.9]], [0.07, 0.06], PAL.jadeOscuro, { lados: 5 });
    m.esfera([lx, by + 1.12, bz + 0.9], 0.24, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
    luces.push({ pos: [lx, by + 1.18, bz + 0.9], tam: 3.8, color: PAL.ambarCalido, fuerza: 1.45, pulso: 0.06, fase: bx });
  }
  // Canto de las paredes: tres glifos de pulsos legibles sin sonido.
  for (let i = 0; i < 3; i++) {
    const z = -62 - i * 11.5;
    const lado = i % 2 ? 1 : -1;
    const x = cx + lado * 5.65;
    const y = alturaTerrenoNacar(cx, z) + 4.2 + i * 0.9;
    for (let k = 0; k < 3; k++) {
      m.toro([x, y, z], 0.5 + k * 0.45, 0.085, k === 1 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', eje: 'x', seg: 16, segMenor: 5 });
    }
    luces.push({ pos: [x - lado * 0.3, y, z], tam: 3.8, color: PAL.aguamarina, fuerza: 0.95, pulso: 0.16, fase: i * 2 });
  }
  // Perfil luminoso al fondo: no parece del todo natural.
  const zFondo = -92.5;
  const yFondoPerfil = alturaTerrenoNacar(cx, zFondo);
  const perfil: V3[] = [
    [cx - 4.2, yFondoPerfil + 4, zFondo], [cx - 3.2, yFondoPerfil + 9.5, zFondo], [cx - 1.8, yFondoPerfil + 13.5, zFondo],
    [cx - 0.2, yFondoPerfil + 14.5, zFondo], [cx - 0.3, yFondoPerfil + 11.2, zFondo], [cx + 1.4, yFondoPerfil + 8.4, zFondo],
    [cx + 2.6, yFondoPerfil + 4.2, zFondo], [cx + 1.8, yFondoPerfil + 0.6, zFondo],
  ];
  m.tubo(perfil, 0.32, PAL.nacar, { capa: 'brillo', lados: 6, colorFin: PAL.aguamarina });
  m.toro([cx - 1.0, yFondoPerfil + 11.6, zFondo + 0.1], 0.85, 0.15, PAL.aguamarina, { capa: 'brillo', eje: 'z', seg: 20, segMenor: 5 });
  luces.push({ pos: [cx - 1, yFondoPerfil + 9.5, zFondo + 1], tam: 9, color: PAL.aguamarina, fuerza: 1.15, pulso: 0.07 });
  // Algas y corales de grieta, más escasos y altos.
  for (let i = 0; i < 36; i++) {
    const x = cx + (r() - 0.5) * 8.5;
    const z = -54 - r() * 38;
    const y = alturaTerrenoNacar(x, z);
    if (Math.abs(x - cx) < 1.4) continue;
    if (r() > 0.5) algaAlta(m, [x, y, z], 4 + r() * 8, 0.75 + r() * 0.6, r() > 0.5 ? '#1d5e63' : PAL.jadeOscuro, r() > 0.5 ? PAL.aguamarina : PAL.violeta, r() * 30);
    else coralRama(m, [x, y, z], 1.8 + r() * 2.6, 0.2 + r() * 0.14, r() > 0.5 ? PAL.basaltoClaro : PAL.perla, r() > 0.5 ? PAL.violeta : PAL.rosa, 500 + i, 1);
  }
  // Rocas de entrada a ambos lados de la boca (sin cerrar el paso).
  for (const lado of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const x = cx + lado * (6.2 + k * 2.0), z = -50.5 - k * 1.2;
      m.roca([x, alturaTerrenoNacar(x, z) + 1.3, z], [2.6, 3.2 - k * 0.5, 2.3], 600 + k + lado * 5, k % 2 ? PAL.basalto : PAL.basaltoClaro);
    }
  }
  // Haz de luz superior tenue.
  const yHaz = alturaTerrenoNacar(cx, -74);
  m.cinta([[cx - 4, yHaz + 20, -74], [cx - 2, yHaz + 12, -74], [cx - 1, yHaz + 2, -74]], [7, 5, 1.4], '#8ae6e0', { capa: 'membrana', normalRef: [1, 0, 0] });
  luces.push({ pos: [cx, yHaz + 12, -74], tam: 14, color: PAL.aguamarina, fuerza: 0.55, pulso: 0.03 });

  return { id: 'N03', malla: m, luces };
}
