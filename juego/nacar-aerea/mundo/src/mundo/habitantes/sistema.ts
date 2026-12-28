// Sistema de habitantes: figura procedural diferenciada, rutina local, memoria persistente y diálogo contextual.
import * as pc from 'playcanvas';
import { Malla, oscurece, aclara, type V3 } from '../../motor/geometria.ts';
import { montarMalla, type Materiales } from '../../motor/nucleo.ts';
import { PAL } from '../escenas/comun.ts';
import { alturaTerrenoNacar, alturaSueloAerea } from '../datos.ts';
import { memoria, anotarTema, recordar, tiene, type EstadoMundo } from '../estado.ts';
import { TODOS_LOS_PERFILES, type Perfil } from './perfiles.ts';

export function crearMallaHabitante(p: Perfil): Malla {
  const m = new Malla();
  const [piel, ropa, acento] = p.colores;
  const h = p.alto;
  const a = p.ancho;
  const yCadera = h * 0.46;
  const yTorso = yCadera + 0.34;
  const yCabeza = h - 0.27;
  const piernaColor = oscurece(ropa, 0.28);
  // Piernas y botas propias.
  for (const lado of [-1, 1]) {
    m.caja([lado * 0.15 * a, yCadera * 0.5, 0], [0.2, yCadera, 0.24], piernaColor, {});
    m.caja([lado * 0.15 * a, 0.08, 0.04], [0.24, 0.18, 0.34], oscurece(acento, 0.15), {});
  }
  // Torso y silueta según constitución.
  m.esfera([0, yTorso, 0], 1, ropa, { det: 7, seg: 12, escala: [0.43 * a, 0.44, 0.3 * a + 0.04] });
  if (a > 1.08) m.cilindro([0, yCadera - 0.28, 0], 0.46 * a, 0.3 * a, 0.42, ropa, { lados: 12, colorFin: oscurece(ropa, 0.2) });
  // Cuello y cabeza.
  m.cilindro([0, yCabeza - 0.24, 0], 0.11, 0.1, 0.14, piel, { lados: 8 });
  m.esfera([0, yCabeza, 0], 0.27, piel, { det: 8, seg: 12, escala: [1, 1.05, 0.95], colorFin: aclara(piel, 0.15) });
  // Ojos, cejas y un rasgo facial propio (lunar/mejilla).
  for (const lado of [-1, 1]) {
    m.esfera([lado * 0.1, yCabeza + 0.04, 0.245], 0.036, '#16202b', { capa: 'brillo', det: 4, seg: 6 });
    m.caja([lado * 0.1, yCabeza + 0.13, 0.25], [0.1, 0.022, 0.03], oscurece(piel, 0.45), {});
  }
  m.esfera([p.x > 0 ? 0.19 : -0.19, yCabeza - 0.05, 0.16], 0.035, acento, { capa: 'brillo', det: 4, seg: 6 });
  // Brazos.
  for (const lado of [-1, 1]) {
    const codo: V3 = [lado * (0.47 * a + 0.08), yTorso - 0.06, 0.12];
    const mano: V3 = [lado * (0.5 * a + 0.14), yTorso - 0.5, 0.2];
    m.tubo([[lado * 0.4 * a, yTorso + 0.24, 0], codo, mano], [0.1, 0.09, 0.075], ropa, { lados: 6, colorFin: piel });
    m.esfera(mano, 0.085, piel, { det: 5, seg: 7 });
  }
  // Prenda u oficio.
  switch (p.equipo) {
    case 'mochila':
      m.caja([0, yTorso + 0.1, -0.32], [0.46 * a, 0.5, 0.22], oscurece(acento, 0.25), {});
      m.tubo([[-0.2, yTorso + 0.3, 0.14], [0, yTorso + 0.42, 0.22], [0.2, yTorso + 0.3, 0.14]], [0.045, 0.045, 0.045], aclara(acento, 0.2), { lados: 5 });
      break;
    case 'delantal':
      m.caja([0, yTorso - 0.22, 0.3 * a], [0.52 * a, 0.72, 0.06], '#efe4cf', {});
      m.caja([0, yTorso + 0.12, 0.29 * a], [0.34 * a, 0.2, 0.05], aclara(acento, 0.15), {});
      break;
    case 'chaleco':
      m.caja([0, yTorso + 0.02, 0.02], [0.8 * a, 0.5, 0.56 * a], acento, {});
      m.caja([0, yTorso + 0.02, 0.3 * a], [0.16, 0.42, 0.04], oscurece(acento, 0.4), {});
      break;
    case 'capa':
      m.cinta(
        [[-0.38 * a, yTorso + 0.32, -0.08], [-0.46 * a, yCadera, -0.22], [-0.4 * a, 0.12, -0.34], [0, 0.1, -0.38], [0.4 * a, 0.12, -0.34], [0.46 * a, yCadera, -0.22], [0.38 * a, yTorso + 0.32, -0.08]],
        [0.5, 0.62, 0.66, 0.66, 0.66, 0.62, 0.5], acento, { capa: 'membrana', normalRef: [0, 1, 0], colorFin: oscurece(acento, 0.35), doble: true },
      );
      break;
    case 'herramientas':
      m.toro([0.28, yCadera + 0.06, -0.1], 0.16, 0.035, aclara(acento, 0.2), { capa: 'brillo', eje: 'x', seg: 12, segMenor: 5 });
      m.tubo([[-0.26, yCadera + 0.3, -0.2], [-0.3, yCadera - 0.14, -0.24]], [0.035, 0.03], '#cfd8e2', { lados: 5, colorFin: acento });
      break;
  }
  // Gorro o rasgo de cabeza.
  switch (p.gorro) {
    case 'gorro':
      m.esfera([0, yCabeza + 0.1, -0.02], 0.285, acento, { det: 7, seg: 12, escala: [1, 0.78, 1] });
      m.esfera([0, yCabeza + 0.36, -0.06], 0.075, aclara(acento, 0.35), { capa: 'brillo', det: 5, seg: 7 });
      break;
    case 'casco':
      m.esfera([0, yCabeza + 0.04, 0], 0.3, oscurece(acento, 0.35), { det: 7, seg: 12, escala: [1, 0.72, 1] });
      m.toro([0, yCabeza + 0.06, 0], 0.3, 0.035, acento, { eje: 'y', seg: 14, segMenor: 5 });
      m.esfera([0, yCabeza + 0.08, 0.3], 0.085, PAL.aguamarina, { capa: 'brillo', det: 5, seg: 7 });
      break;
    case 'lazo':
      for (const lado of [-1, 1]) {
        m.cinta([[0, yCabeza + 0.28, 0], [lado * 0.2, yCabeza + 0.4, -0.02], [lado * 0.28, yCabeza + 0.28, 0], [lado * 0.14, yCabeza + 0.2, 0]], 0.18, acento, { capa: 'membrana', normalRef: [0, 0, 1], doble: true });
      }
      m.esfera([0, yCabeza + 0.28, 0.02], 0.08, aclara(acento, 0.3), { capa: 'brillo', det: 5, seg: 7 });
      break;
    case 'cuernos':
      for (const lado of [-1, 1]) {
        m.tubo([[lado * 0.18, yCabeza + 0.18, 0.02], [lado * 0.3, yCabeza + 0.36, 0], [lado * 0.32, yCabeza + 0.52, -0.04]], [0.07, 0.05, 0.02], '#f2e7d0', { lados: 6, colorFin: acento });
      }
      break;
    case 'aureola':
      m.toro([0, yCabeza + 0.42, -0.02], 0.24, 0.035, acento, { capa: 'brillo', eje: 'y', seg: 18, segMenor: 5 });
      m.esfera([0, yCabeza + 0.12, 0.06], 0.08, aclara(acento, 0.4), { capa: 'brillo', det: 5, seg: 7 });
      break;
  }
  // Distintivo luminoso propio: collar con esfera de acento (identidad por color).
  m.toro([0, yTorso + 0.3, 0.06], 0.2 * a, 0.035, acento, { capa: 'brillo', eje: 'y', seg: 14, segMenor: 5 });
  m.esfera([0, yTorso + 0.16, 0.3 * a + 0.05], 0.075, aclara(acento, 0.35), { capa: 'brillo', det: 5, seg: 7 });
  return m;
}

export interface Hablante {
  id: string;
  nombre: string;
  oficio: string;
  zona: string;
  base: V3;
  perfil: Perfil;
  // Posible anclaje extra para rutinas de dos puntos (Aérea y ciudad).
  entidad: pc.Entity;
  fase: number;
}

export class Habitantes {
  readonly lista: Hablante[] = [];

  constructor(app: pc.Application, mats: Materiales) {
    let i = 0;
    for (const p of TODOS_LOS_PERFILES) {
      const base = this.suelo(p);
      const { entidad } = montarMalla(app, mats, crearMallaHabitante(p), `npc-${p.id}`);
      entidad.setPosition(base[0], base[1], base[2]);
      this.lista.push({ id: p.id, nombre: p.nombre, oficio: p.oficio, zona: p.zona, base, perfil: p, entidad, fase: i * 1.37 });
      i++;
    }
  }

  suelo(p: Perfil): V3 {
    const aerea = p.zona.startsWith('A');
    if (aerea) {
      const g = alturaSueloAerea(p.x, p.z);
      const y = g ? Math.max(g.y, 236) : 272;
      return [p.x, y, p.z];
    }
    return [p.x, alturaTerrenoNacar(p.x, p.z), p.z];
  }

  actualizar(t: number, dt: number, jugador: V3, visible: boolean): void {
    for (const h of this.lista) {
      // Visibilidad por distancia y medio (Nácar solo bajo el agua; Aérea solo en el cielo).
      const dx = jugador[0] - h.base[0];
      const dz = jugador[2] - h.base[2];
      const d = Math.hypot(dx, dz);
      const aereaNpc = h.zona.startsWith('A');
      const aereaJug = jugador[1] > 120;
      const ver = visible && d < 38 && aereaNpc === aereaJug;
      h.entidad.enabled = ver;
      if (!ver) continue;
      // Rutina local: recorrido corto y lento alrededor de su ancla (no se alejan de su oficio).
      const rx = Math.sin(t * 0.21 + h.fase) * 1.7;
      const rz = Math.cos(t * 0.17 + h.fase * 1.3) * 1.25;
      let x = h.base[0] + rx;
      let z = h.base[2] + rz;
      let y = h.base[1];
      if (aereaNpc) {
        const g = alturaSueloAerea(x, z);
        y = g ? Math.max(g.y, 236) : h.base[1];
      } else {
        y = alturaTerrenoNacar(x, z);
      }
      const bob = Math.sin(t * 1.15 + h.fase) * 0.045;
      h.entidad.setPosition(x, y + bob, z);
      // Mira al viajero si está cerca; si no, mira hacia donde camina.
      let yawObj: number;
      if (d < 10) yawObj = Math.atan2(dx, dz);
      else {
        const vx = Math.cos(t * 0.21 + h.fase) * 0.21 * 1.7;
        const vz = -Math.sin(t * 0.17 + h.fase * 1.3) * 0.17 * 1.25;
        yawObj = Math.atan2(vx, vz);
      }
      const actual = h.entidad.getEulerAngles().y;
      let diff = ((yawObj - actual + 540) % 360) - 180;
      diff = Math.max(-110 * dt, Math.min(110 * dt, diff));
      h.entidad.setEulerAngles(0, actual + diff, 0);
    }
  }

  porId(id: string): Hablante | undefined {
    return this.lista.find((h) => h.id === id);
  }
}

export interface RespuestaDialogo {
  nombre: string;
  oficio: string;
  texto: string;
  tono: string;
  recuerdo: boolean;
}

/** Diálogo contextual: memoria por habitante, reacción a lo hecho en el mundo y variación de voz. */
export function hablarCon(perfil: Perfil, estado: EstadoMundo): RespuestaDialogo {
  const m = memoria(estado, perfil.id);
  const previos = m.encuentros;
  anotarTema(estado, perfil.id, 'charla');
  m.confianza = Math.min(6, m.confianza + 1);
  const [piel, , acento] = perfil.colores;
  void piel;
  const reac = perfil.reacciones?.find((r) => tiene(estado, r.flag) && !m.temas.includes(`r:${r.flag}`));
  let texto: string;
  let recuerdo = false;
  if (reac) {
    texto = reac.texto;
    m.temas.push(`r:${reac.flag}`);
    recordar(estado, perfil.id, `Reaccionó a ${reac.flag}.`);
    recuerdo = true;
  } else {
    const i = previos % perfil.frases.length;
    texto = perfil.frases[i]!;
    // Añadidos vivos según lo que el viajero ya hizo (no frases prefabricadas repetidas).
    if (tiene(estado, 'ascensorActivado') && perfil.zona !== 'A01' && previos % 2 === 1) {
      texto += ' Ahora que el ascensor vuelve a unir la Sima y Aérea, este lugar se siente menos lejos del cielo.';
    } else if (tiene(estado, 'farol3Reparado') && previos % 2 === 0 && previos > 0) {
      texto += ' Se nota el pulso nuevo de los faroles, ¿verdad? Llega hasta aquí abajo.';
    }
  }
  if (previos >= 2 && perfil.relaciones && previos % 3 === 2) {
    texto += ` (Sobre la gente de aquí: ${perfil.relaciones})`;
  }
  return { nombre: perfil.nombre, oficio: perfil.oficio, texto: `«${texto}»`, tono: acento, recuerdo };
}
