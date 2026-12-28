// Boro, criatura resonante del Desfiladero del Canto: cuerpo original de manatí-linterna con sacos que vibran.
import * as pc from 'playcanvas';
import { Malla, normaliza, oscurece, type V3 } from '../../motor/geometria.ts';
import { PAL } from '../escenas/comun.ts';
import { montarMalla, type Materiales } from '../../motor/nucleo.ts';

export function crearBoro(app: pc.Application, mats: Materiales, pos: V3): pc.Entity {
  const m = new Malla();
  // Cuerpo redondeado.
  m.esfera([0, 1.55, 0], 1, PAL.perla, { det: 9, seg: 14, escala: [0.95, 0.72, 1.35], colorFin: '#b9a6d9' });
  m.esfera([0, 1.25, 0.25], 0.9, PAL.crema, { det: 7, seg: 12, escala: [0.8, 0.52, 1.05] });
  // Cabeza y morro.
  m.esfera([0, 1.78, 1.12], 0.62, PAL.perla, { det: 8, seg: 12, escala: [1.02, 0.9, 0.95] });
  m.esfera([0, 1.58, 1.62], 0.34, PAL.crema, { det: 6, seg: 10, escala: [1.15, 0.8, 0.9] });
  // Ojos oscuros y brillo de mejilla.
  for (const lado of [-1, 1]) {
    m.esfera([lado * 0.42, 1.9, 1.48], 0.11, '#15202c', { capa: 'brillo', det: 5, seg: 7 });
    m.esfera([lado * 0.5, 1.68, 1.38], 0.13, PAL.rosa, { capa: 'brillo', det: 5, seg: 7, escala: [1.2, 0.6, 0.5] });
    // Aletas laterales de membrana.
    m.cinta(
      [[lado * 0.8, 1.55, 0.2], [lado * 1.75, 1.45, -0.15], [lado * 2.35, 1.72, -0.65], [lado * 1.7, 1.48, -0.85]],
      [0.5, 1.05, 0.7, 0.15],
      '#b8a5e0',
      { capa: 'membrana', normalRef: [0, 1, 0], colorFin: PAL.aguamarina, doble: true },
    );
  }
  // Collar de resonancia y antenas de luz.
  m.toro([0, 1.58, 0.78], 0.56, 0.08, PAL.ambarCalido, { capa: 'brillo', eje: 'z', seg: 18, segMenor: 5 });
  for (const lado of [-1, 1]) {
    const puntos: V3[] = [
      [lado * 0.3, 2.22, 0.95],
      [lado * 0.62, 2.76, 0.72],
      [lado * 0.95, 3.08, 0.3],
      [lado * 1.12, 3.18, -0.15],
    ];
    m.tubo(puntos, [0.09, 0.075, 0.055, 0.03], '#c8b6e6', { lados: 6, colorFin: '#f6eafc' });
    m.esfera(puntos[3]!, 0.17, lado > 0 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 5, seg: 7 });
  }
  // Sacos resonantes en el lomo.
  const sacos: [V3, number, string][] = [[[0, 2.28, 0.1], 0.34, PAL.violeta], [[0, 2.2, -0.55], 0.3, PAL.aguamarina], [[0.52, 1.98, -0.3], 0.24, PAL.rosa], [[-0.52, 1.98, -0.3], 0.24, PAL.rosa]];
  for (const [p, r, c] of sacos) {
    m.esfera(p, r, c, { capa: 'brillo', det: 6, seg: 9, escala: [1, 0.85, 1] });
    m.toro([p[0], p[1] - 0.04, p[2]], r * 0.95, 0.055, oscurece(c, 0.25), { eje: 'y', seg: 14, segMenor: 5 });
  }
  // Cola de pliegue.
  m.cinta(
    [[0, 1.55, -1.1], [0, 1.42, -1.95], [0, 1.75, -2.75], [0, 1.5, -3.3]],
    [0.85, 0.6, 1.45, 0.3],
    '#b8a5e0',
    { capa: 'membrana', normalRef: [1, 0, 0], colorFin: PAL.aguamarina, doble: true },
  );
  m.tubo([[0, 1.5, -1.2], [0, 1.42, -2.1], [0, 1.5, -2.9]], [0.32, 0.2, 0.5], '#c8b6e6', { lados: 6, colorFin: '#f6eafc' });
  // Aleta dorsal.
  m.cinta([[0, 2.25, -0.2], [0, 2.85, -0.65], [0, 2.55, -1.2]], [0.2, 0.85, 0.15], '#cbb8ea', { capa: 'membrana', normalRef: [1, 0, 0], colorFin: PAL.rosa, doble: true });
  // Brazalete de conchas en las aletas.
  for (const lado of [-1, 1]) {
    m.esfera([lado * 1.28, 1.52, -0.05], 0.13, PAL.nacar, { capa: 'brillo', det: 5, seg: 7 });
  }
  void normaliza;
  const { entidad } = montarMalla(app, mats, m, 'boro');
  entidad.setPosition(pos[0], pos[1], pos[2]);
  return entidad;
}
