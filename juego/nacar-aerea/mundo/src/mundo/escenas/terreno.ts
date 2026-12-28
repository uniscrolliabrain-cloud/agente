// Terreno continuo de la costa y el fondo marino de Nácar, a partir de la función de altura compartida.
import { Malla, mezcla, type Color } from '../../motor/geometria.ts';
import { PAL } from './comun.ts';
import { alturaTerrenoNacar, costaZ } from '../datos.ts';

export function construirTerreno(): Malla {
  const m = new Malla();
  const color = (x: number, z: number, y: number): Color => {
    const shore = costaZ(x);
    const onda = 0.5 + 0.5 * Math.sin(x * 0.21 + z * 0.17) * Math.sin(z * 0.13);
    if (y > 1.55) {
      return mezcla('#3f7f54', '#69ad68', 0.3 + 0.55 * onda);
    }
    if (z > shore - 1.5 && y > -0.05) {
      const hum = Math.max(0, 1 - Math.max(0, y) / 1.6);
      return mezcla(PAL.arenaClara, PAL.arena, hum * 0.75 + onda * 0.25);
    }
    // Fondo marino: claro en la ensenada, petróleo y azul profundo en el abismo.
    const prof = Math.min(1, Math.max(0, (-y - 2) / 56));
    const base = mezcla('#2c6c7a', '#071c28', Math.pow(prof, 0.6));
    const mancha = 0.06 * Math.sin(x * 0.1 + z * 0.08) + 0.05 * Math.sin(x * 0.31 - z * 0.22);
    const arena = mezcla(base, '#3d786f', Math.max(0, 0.3 - prof) * 0.5 + onda * 0.07);
    return mezcla(arena, '#6f6658', Math.max(0, mancha));
  };
  m.rejilla(-94, -252, 104, 58, 78, 96, alturaTerrenoNacar, color);
  return m;
}
