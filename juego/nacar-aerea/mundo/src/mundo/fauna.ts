// Fauna y vida ambiental animada: grupos ligeros (una entidad por cardumen) que orbitan y derivan.
import * as pc from 'playcanvas';
import { Malla, type V3 } from '../motor/geometria.ts';
import { montarMalla, type Materiales } from '../motor/nucleo.ts';
import { PAL } from './escenas/comun.ts';

interface Grupo {
  entidad: pc.Entity;
  centro: V3;
  radio: number;
  velocidad: number;
  fase: number;
  aerea: boolean;
  alcance: number;
}

export class Fauna {
  private grupos: Grupo[] = [];

  constructor(app: pc.Application, mats: Materiales) {
    // Lúmparas del Jardín (N02): medusas bajas que laten sobre el lecho.
    this.agregar(app, mats, 'fauna-lumparas-n02', [0, -6.2, -34], 13, 0.12, 0, false, 62, (m) => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = 3 + (i % 4) * 1.9;
        const p: V3 = [Math.cos(a) * r, Math.sin(i * 2.1) * 1.1, Math.sin(a) * r];
        const col = i % 3 === 0 ? PAL.rosa : i % 3 === 1 ? PAL.aguamarina : '#ffe0a8';
        m.esfera(p, 0.36 + (i % 3) * 0.05, col, { capa: 'brillo', det: 6, seg: 9, escala: [1, 0.8, 1] });
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2 + i;
          m.cinta([[p[0] + Math.cos(ang) * 0.16, p[1] - 0.2, p[2] + Math.sin(ang) * 0.16], [p[0] + Math.cos(ang) * 0.26, p[1] - 0.9, p[2] + Math.sin(ang) * 0.26], [p[0] + Math.cos(ang) * 0.12, p[1] - 1.55, p[2] + Math.sin(ang) * 0.12]], [0.12, 0.07, 0.02], col, { capa: 'membrana', normalRef: [Math.cos(ang), 0, Math.sin(ang)], doble: true });
        }
      }
    });
    // Copos de marea (N04): puntos de luz que giran alrededor de la plaza.
    this.agregar(app, mats, 'fauna-copos-n04', [26, -43.5, -120], 18, -0.09, 1.4, false, 62, (m) => {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        const r = 6 + (i % 7) * 2.2;
        const p: V3 = [Math.cos(a) * r, Math.sin(i * 1.7) * 4.2, Math.sin(a) * r];
        m.esfera(p, 0.1 + (i % 3) * 0.04, i % 2 ? '#ffe0a8' : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
      }
    });
    // Veleros de nido (N05): mantas planeadoras que rodean el Archivo.
    this.agregar(app, mats, 'fauna-veleros-n05', [60, -43, -168], 15, 0.16, 2.2, false, 66, (m) => {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const p: V3 = [Math.cos(a) * 13, 1.5 + i * 0.9, Math.sin(a) * 11];
        const col = i % 2 ? '#b8a5e0' : '#9fe6d8';
        m.cinta([[p[0] - 2.2, p[1], p[2]], [p[0] - 0.5, p[1] + 0.35, p[2]], [p[0] + 0.5, p[1] + 0.35, p[2]], [p[0] + 2.2, p[1], p[2]]], [0.2, 0.95, 0.95, 0.2], col, { capa: 'membrana', normalRef: [0, 1, 0], colorFin: PAL.aguamarina, doble: true });
        m.tubo([[p[0], p[1] + 0.25, p[2] - 0.9], [p[0], p[1] + 0.15, p[2] + 1.3]], [0.09, 0.03], '#e8e2f4', { lados: 5 });
        m.esfera([p[0], p[1] + 0.15, p[2] + 1.35], 0.1, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
      }
    });
    // Lúmparas de la Sima (N06): pulso lento alrededor del Anillo.
    this.agregar(app, mats, 'fauna-lumparas-n06', [20, -53, -214], 14, 0.1, 3.1, false, 62, (m) => {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = 5 + (i % 3) * 2.6;
        const p: V3 = [Math.cos(a) * r, Math.sin(i * 1.3) * 2.4, Math.sin(a) * r];
        m.esfera(p, 0.22, i % 2 ? '#ffd28a' : '#c9b6ff', { capa: 'brillo', det: 5, seg: 8 });
        m.cinta([[p[0], p[1] - 0.15, p[2]], [p[0] + 0.2, p[1] - 0.7, p[2] + 0.1], [p[0] - 0.1, p[1] - 1.2, p[2]]], [0.12, 0.07, 0.02], '#c9b6ff', { capa: 'membrana', normalRef: [1, 0, 0], doble: true });
      }
    });
    // Agujas de rocío (A03): libélulas luminosas entre las semillas huecas.
    this.agregar(app, mats, 'fauna-agujas-a03', [58, 277, -190], 12, 0.19, 0.7, true, 70, (m) => {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = 3 + (i % 5) * 1.7;
        const p: V3 = [Math.cos(a) * r, Math.sin(i * 2.3) * 2.6, Math.sin(a) * r];
        m.tubo([[p[0], p[1], p[2] - 0.5], [p[0], p[1], p[2] + 0.5]], [0.06, 0.02], '#bfe9ff', { lados: 5, colorFin: '#8fe6e0' });
        for (const lado of [-1, 1]) {
          m.cinta([[p[0], p[1] + 0.02, p[2]], [p[0] + lado * 0.55, p[1] + 0.12, p[2] + 0.25], [p[0] + lado * 0.4, p[1] + 0.02, p[2] - 0.3]], [0.03, 0.26, 0.04], '#dff4ff', { capa: 'membrana', normalRef: [0, 1, 0], doble: true });
        }
        m.esfera([p[0], p[1], p[2] + 0.52], 0.07, '#ffe0a8', { capa: 'brillo', det: 4, seg: 6 });
      }
    });
    // Pliegues flotantes (A01): cometas de cinta que suben y bajan sobre la dársena.
    this.agregar(app, mats, 'fauna-pliegues-a01', [20, 279, -198], 11, 0.13, 4.0, true, 70, (m) => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = 3.5 + (i % 3) * 1.8;
        const p: V3 = [Math.cos(a) * r, Math.sin(i * 1.9) * 2.5, Math.sin(a) * r];
        const col = i % 3 === 0 ? '#ffe2b8' : i % 3 === 1 ? '#b8e6e0' : '#e9b6d9';
        m.cinta([[p[0], p[1] + 0.6, p[2]], [p[0] + 0.9, p[1] + 0.2, p[2] + 0.5], [p[0] - 0.2, p[1] - 0.5, p[2] + 0.9], [p[0] + 1.1, p[1] - 1.1, p[2] - 0.3], [p[0] + 0.2, p[1] - 1.7, p[2] + 0.2]], [0.22, 0.5, 0.62, 0.42, 0.1], col, { capa: 'membrana', normalRef: [0, 0, 1], colorFin: PAL.rosa, doble: true });
        m.esfera([p[0], p[1] + 0.6, p[2]], 0.1, PAL.ambarCalido, { capa: 'brillo', det: 4, seg: 6 });
      }
    });
  }

  private agregar(app: pc.Application, mats: Materiales, nombre: string, centro: V3, radio: number, velocidad: number, fase: number, aerea: boolean, alcance: number, construir: (m: Malla) => void): void {
    const m = new Malla();
    construir(m);
    const { entidad } = montarMalla(app, mats, m, nombre);
    entidad.setPosition(centro[0], centro[1], centro[2]);
    this.grupos.push({ entidad, centro, radio, velocidad, fase, aerea, alcance });
  }

  actualizar(t: number, jugador: V3): void {
    const aereaJug = jugador[1] > 120;
    for (const g of this.grupos) {
      const d = Math.hypot(jugador[0] - g.centro[0], jugador[2] - g.centro[2]);
      const visible = d < g.alcance && g.aerea === aereaJug && Math.abs(jugador[1] - g.centro[1]) < 55;
      g.entidad.enabled = visible;
      if (!visible) continue;
      const a = t * g.velocidad + g.fase;
      g.entidad.setPosition(g.centro[0] + Math.cos(a) * 1.6, g.centro[1] + Math.sin(t * 0.5 + g.fase) * 1.4, g.centro[2] + Math.sin(a) * 1.6);
      g.entidad.setEulerAngles(0, (t * g.velocidad * 60) % 360, 0);
    }
  }
}
