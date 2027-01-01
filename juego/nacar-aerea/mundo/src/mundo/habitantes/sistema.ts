// Sistema de habitantes: un cuerpo propio para cada uno, rutina local, memoria persistente y diálogo contextual.
import * as pc from 'playcanvas';
import type { V3 } from '../../motor/geometria.ts';
import { cuerpoDe, type Cuerpo, type Pintor } from '../cuerpos.ts';
import { alturaTerrenoNacar, alturaSueloAerea } from '../datos.ts';
import { memoria, anotarTema, recordar, tiene, type EstadoMundo } from '../estado.ts';
import { TODOS_LOS_PERFILES, type Perfil } from './perfiles.ts';

export interface Hablante {
  id: string;
  nombre: string;
  oficio: string;
  zona: string;
  base: V3;
  perfil: Perfil;
  // Posible anclaje extra para rutinas de dos puntos (Aérea y ciudad).
  entidad: pc.Entity;
  /** Se levanta la primera vez que se le ve: los veintisiete a la vez tardarían al entrar. */
  cuerpo: Cuerpo | null;
  /** Hacia dónde mira, en grados. Se lleva aparte: leído de la figura, pasado un cuarto de vuelta sale al revés. */
  mira: number;
  fase: number;
}

export class Habitantes {
  readonly lista: Hablante[] = [];

  constructor(private app: pc.Application, private pintor: Pintor) {
    let i = 0;
    for (const p of TODOS_LOS_PERFILES) {
      const base = this.suelo(p);
      const entidad = new pc.Entity(`npc-${p.id}`, app);
      app.root.addChild(entidad);
      entidad.setPosition(base[0], base[1], base[2]);
      this.lista.push({ id: p.id, nombre: p.nombre, oficio: p.oficio, zona: p.zona, base, perfil: p, entidad, cuerpo: null, mira: 0, fase: i * 1.37 });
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
    let hecho = false;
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
      if (!h.cuerpo) {
        if (hecho) continue; // uno por imagen, para que no dé tirones
        hecho = true;
        h.cuerpo = cuerpoDe(this.app, this.pintor, h.perfil);
        h.entidad.addChild(h.cuerpo.root);
      }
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
      h.entidad.setPosition(x, y, z);
      h.cuerpo.pose(t + h.fase, d < 10 ? 0 : 0.2, d < 5 ? 'Hablar' : d < 10 ? 'Saludar' : 'Quieto');
      // Mira al viajero si está cerca; si no, mira hacia donde camina.
      let yawObj: number;
      if (d < 10) yawObj = Math.atan2(dx, dz);
      else {
        const vx = Math.cos(t * 0.21 + h.fase) * 0.21 * 1.7;
        const vz = -Math.sin(t * 0.17 + h.fase * 1.3) * 0.17 * 1.25;
        yawObj = Math.atan2(vx, vz);
      }
      const actual = h.mira;
      let diff = ((((yawObj * 180) / Math.PI - actual + 180) % 360) + 360) % 360 - 180;
      diff = Math.max(-110 * dt, Math.min(110 * dt, diff));
      h.mira = actual + diff;
      h.entidad.setEulerAngles(0, h.mira, 0);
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
