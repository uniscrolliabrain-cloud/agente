// Personaje explorador ("brote") y su física: caminar, nadar en tres dimensiones, planear en Aérea y cámara en tercera persona.
import * as pc from 'playcanvas';
import { Malla, type V3 } from '../motor/geometria.ts';
import type { Entrada } from '../motor/entrada.ts';
import { PAL } from './escenas/comun.ts';
import { alturaSueloAerea, alturaTerrenoNacar, empujeCorriente, enAerea, ZONA_AEREA_DESDE } from './datos.ts';

const limitar = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const SUPERFICIE_PIES = -1.25;

/** Figura original del explorador: capa de nácar, máscara luminosa, bufanda coral y farolillo de viaje. */
export function crearMallaJugador(): Malla {
  const m = new Malla();
  // Botas y piernas.
  for (const lado of [-1, 1]) {
    m.caja([lado * 0.17, 0.12, 0.04], [0.24, 0.24, 0.38], '#31424e');
    m.tubo([[lado * 0.17, 0.2, 0], [lado * 0.19, 0.64, 0]], [0.11, 0.095], '#3d6170', { lados: 6 });
  }
  // Torso y capa de nácar.
  m.esfera([0, 0.98, 0], 0.36, '#2f8f92', { det: 7, seg: 11, escala: [1.02, 1.32, 0.78], colorFin: '#8fe0d0' });
  m.esfera([0, 1.24, -0.02], 0.33, PAL.nacar, { det: 6, seg: 10, escala: [1.28, 0.42, 1.05] });
  m.cinta([[0, 1.3, -0.12], [0, 0.95, -0.32], [0, 0.5, -0.34]], [0.82, 0.95, 0.6], PAL.nacar, { normalRef: [0, 1, 0], colorFin: PAL.nacarSombra, doble: true });
  // Brazos.
  for (const lado of [-1, 1]) {
    m.tubo(
      [[lado * 0.38, 1.18, 0], [lado * 0.52, 0.92, 0.05], [lado * 0.54, 0.66, 0.16]],
      [0.11, 0.09, 0.08],
      '#2f8f92',
      { lados: 6, colorFin: '#f2d3b8' },
    );
    m.esfera([lado * 0.54, 0.63, 0.17], 0.09, '#f2d3b8', { det: 5, seg: 7 });
  }
  // Cabeza, pelo y máscara.
  m.esfera([0, 1.52, 0.02], 0.25, '#f2d3b8', { det: 7, seg: 10, escala: [1, 1.04, 0.97] });
  m.esfera([0, 1.63, -0.04], 0.245, '#263b4a', { det: 6, seg: 10, escala: [1.02, 0.64, 1.02] });
  m.toro([0, 1.84, -0.12], 0.13, 0.055, '#263b4a', { eje: 'z', seg: 10, segMenor: 5 });
  m.toro([0, 1.3, 0.02], 0.31, 0.1, PAL.nacar, { eje: 'y', seg: 14, segMenor: 6 });
  m.toro([0, 1.52, 0.235], 0.165, 0.05, PAL.ambarCalido, { eje: 'z', seg: 14, segMenor: 5, capa: 'mate' });
  m.esfera([0, 1.52, 0.24], 0.135, PAL.aguamarina, { capa: 'brillo', det: 5, seg: 8, escala: [1, 0.6, 0.3] });
  // Bufanda coral que flota hacia atrás.
  m.cinta(
    [[0.12, 1.27, -0.12], [0.32, 1.16, -0.48], [0.16, 1.02, -0.86], [0.42, 0.9, -1.2]],
    [0.22, 0.32, 0.28, 0.12],
    PAL.coral,
    { normalRef: [0, 1, 0], colorFin: PAL.rosa, doble: true },
  );
  // Morral con farolillo.
  m.caja([0, 0.98, -0.32], [0.38, 0.34, 0.2], '#a87d55', { giro: [0.08, 0, 0] });
  m.esfera([0, 1.06, -0.46], 0.12, PAL.ambarCalido, { capa: 'brillo', det: 5, seg: 7 });
  m.toro([0, 1.06, -0.44], 0.13, 0.035, '#c9a36b', { eje: 'z', seg: 12, segMenor: 5 });
  m.tubo([[0.2, 1.2, -0.2], [0.1, 1.06, -0.36]], 0.035, '#c9a36b', { lados: 5 });
  // Pequeña brújula de nácar en el pecho.
  m.esfera([0.14, 0.96, 0.3], 0.07, PAL.perla, { capa: 'brillo', det: 4, seg: 6 });
  return m;
}

export interface ResultadoFisica {
  caida: boolean;
  golpeAgua: boolean;
}

export class Jugador {
  pos: V3;
  vel: V3 = [0, 0, 0];
  yaw: number;
  pitch = 0.24;
  enAgua = false;
  sumergido = false;
  enSuelo = false;
  planeando = false;
  superficie = false;
  fase = 0;
  private tiempoVel = 0;

  constructor(pos: V3, yaw: number, public figura: pc.Entity) {
    this.pos = [...pos] as V3;
    this.yaw = yaw;
  }

  get cuerpo(): V3 {
    return [this.pos[0], this.pos[1] + (this.enAgua ? 0.85 : 1.25), this.pos[2]];
  }

  colocar(pos: V3, yaw?: number): void {
    this.pos = [...pos] as V3;
    this.vel = [0, 0, 0];
    if (yaw !== undefined) this.yaw = yaw;
    this.enAgua = false;
    this.sumergido = false;
    this.planeando = false;
    const aerea = enAerea(pos);
    if (!aerea) {
      const suelo = alturaTerrenoNacar(pos[0], pos[2]);
      if (suelo < -1.55) {
        // Agua: si el punto pedido está sobre el fondo, se nada junto al fondo; si no, a la profundidad pedida.
        const piso = suelo + 0.22;
        this.pos[1] = Math.min(SUPERFICIE_PIES, Math.max(piso, pos[1] <= suelo + 0.9 ? piso : pos[1]));
        this.enAgua = true;
        this.superficie = this.pos[1] >= SUPERFICIE_PIES - 0.08;
        this.sumergido = !this.superficie;
      } else {
        this.pos[1] = Math.max(pos[1], suelo);
        this.enSuelo = true;
      }
    } else {
      const g = alturaSueloAerea(pos[0], pos[2]);
      if (g && pos[1] <= g.y + 0.9) {
        this.pos[1] = g.y;
        this.enSuelo = true;
      }
    }
    this.vel = [0, 0, 0];
  }

  actualizar(dt: number, entrada: Entrada, mirar: { x: number; y: number }, tiempo: number): ResultadoFisica {
    this.yaw -= mirar.x * 0.0042;
    this.pitch = limitar(this.pitch - mirar.y * 0.0032, -0.52, 1.05);
    this.tiempoVel = tiempo;
    const res: ResultadoFisica = { caida: false, golpeAgua: false };
    const eje = entrada.eje();
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const rx = -Math.cos(this.yaw), rz = Math.sin(this.yaw);
    const mx = fx * eje.y + rx * eje.x;
    const mz = fz * eje.y + rz * eje.x;
    const aerea = enAerea(this.pos);

    if (aerea) this.fisicaAerea(dt, entrada, mx, mz, res);
    else this.fisicaNacar(dt, entrada, mx, mz, res);

    // Límites del mapa jugable de Nácar.
    if (!aerea) {
      this.pos[0] = limitar(this.pos[0], -90, 100);
      this.pos[2] = limitar(this.pos[2], -246, 54);
    }
    void tiempo;
    return res;
  }

  private fisicaNacar(dt: number, entrada: Entrada, mx: number, mz: number, res: ResultadoFisica): void {
    const x = this.pos[0], z = this.pos[2];
    const suelo = alturaTerrenoNacar(x, z);

    // Salir del agua al tocar fondo poco profundo.
    if (this.enAgua && suelo > -1.55) {
      this.enAgua = false;
      this.sumergido = false;
      this.superficie = false;
      this.pos[1] = Math.max(this.pos[1], suelo);
      this.vel[1] = 0;
    }

    if (!this.enAgua) {
      // Caminar por tierra o por el fondo hasta que el agua cubre.
      const velObjX = mx * 7.0, velObjZ = mz * 7.0;
      const k = Math.min(1, dt * 10);
      this.vel[0] += (velObjX - this.vel[0]) * k;
      this.vel[2] += (velObjZ - this.vel[2]) * k;
      if (this.enSuelo) {
        if (entrada.saltarPulsado) {
          this.vel[1] = 8.6;
          this.enSuelo = false;
        } else this.vel[1] = 0;
      } else {
        this.vel[1] -= 23 * dt;
      }
      this.pos[0] += this.vel[0] * dt;
      this.pos[2] += this.vel[2] * dt;
      this.pos[1] += this.vel[1] * dt;
      const nuevoSuelo = alturaTerrenoNacar(this.pos[0], this.pos[2]);
      if (this.pos[1] <= nuevoSuelo) {
        this.pos[1] = nuevoSuelo;
        if (this.vel[1] < 0) this.vel[1] = 0;
        this.enSuelo = true;
      } else if (this.pos[1] > nuevoSuelo + 0.12) {
        this.enSuelo = false;
      }
      // Si se adentra en agua profunda desde la orilla o cae al mar: pasa a nadar en superficie.
      if (nuevoSuelo < -1.55 && this.pos[1] >= -2.6 && this.pos[1] <= SUPERFICIE_PIES + 0.6) {
        this.enAgua = true;
        this.enSuelo = false;
        this.pos[1] = SUPERFICIE_PIES;
        this.sumergido = false;
        this.superficie = true;
        this.vel[1] = 0;
        res.golpeAgua = true;
      }
    } else {
      // Nadar en el océano: superficie, inmersión y corrientes.
      const cuerpo: V3 = [this.pos[0], this.pos[1] + 1.0, this.pos[2]];
      const empuje = empujeCorriente(cuerpo);
      const velocidad = 6.4;
      const objX = mx * velocidad + empuje[0];
      const objZ = mz * velocidad + empuje[2];
      const k = Math.min(1, dt * 6.5);
      this.vel[0] += (objX - this.vel[0]) * k;
      this.vel[2] += (objZ - this.vel[2]) * k;

      const piso = suelo + 0.22;
      const enSuperficie = this.pos[1] >= SUPERFICIE_PIES - 0.06;
      let objVy = 0;
      if (entrada.mantenerBajar) objVy = -4.7;
      else if (entrada.mantenerSaltar) objVy = 4.5;
      else if (enSuperficie) objVy = (SUPERFICIE_PIES - this.pos[1]) * 7;
      else objVy = empuje[1] * 0.6;
      this.vel[1] += (objVy - this.vel[1]) * Math.min(1, dt * 8);

      this.pos[0] += this.vel[0] * dt;
      this.pos[2] += this.vel[2] * dt;
      this.pos[1] += this.vel[1] * dt;

      const sueloN = alturaTerrenoNacar(this.pos[0], this.pos[2]);
      const pisoN = sueloN + 0.22;
      if (this.pos[1] < pisoN) {
        this.pos[1] = pisoN;
        if (this.vel[1] < 0) this.vel[1] = 0;
      }
      if (this.pos[1] > SUPERFICIE_PIES) {
        this.pos[1] = SUPERFICIE_PIES;
        if (this.vel[1] > 0) this.vel[1] = 0;
      }
      this.superficie = this.pos[1] >= SUPERFICIE_PIES - 0.08;
      this.sumergido = this.pos[1] < SUPERFICIE_PIES - 0.3;
    }
  }

  private fisicaAerea(dt: number, entrada: Entrada, mx: number, mz: number, res: ResultadoFisica): void {
    const g0 = alturaSueloAerea(this.pos[0], this.pos[2]);
    if (this.enSuelo && !g0) this.enSuelo = false;

    if (this.enSuelo) {
      const velObjX = mx * 8.4, velObjZ = mz * 8.4;
      const k = Math.min(1, dt * 12);
      this.vel[0] += (velObjX - this.vel[0]) * k;
      this.vel[2] += (velObjZ - this.vel[2]) * k;
      this.vel[1] = 0;
      const px = this.pos[0], pz = this.pos[2], py = this.pos[1];
      const nx = limitar(px + this.vel[0] * dt, 0, 120), nz = limitar(pz + this.vel[2] * dt, -280, -160);
      const gN = alturaSueloAerea(nx, nz);
      if (gN && gN.y - py > 0.6) {
        // Pared o escalón alto: no se sube sin saltar.
        this.vel[0] = 0; this.vel[2] = 0;
      } else {
        this.pos[0] = nx; this.pos[2] = nz;
        if (gN && gN.y >= py - 0.5) {
          this.pos[1] = gN.y;
        } else {
          this.enSuelo = false;
        }
      }
      if (entrada.saltarPulsado) {
        this.vel[1] = 9.3;
        this.enSuelo = false;
        this.planeando = false;
      }
    } else {
      // En el aire: caída, salto y planeo con el Alisio.
      const sostener = entrada.mantenerSaltar;
      this.planeando = sostener && this.vel[1] < 0.5;
      const velH = this.planeando ? 10.4 : 8.0;
      const k = Math.min(1, dt * (this.planeando ? 3.2 : 4.2));
      this.vel[0] += (mx * velH - this.vel[0]) * k;
      this.vel[2] += (mz * velH - this.vel[2]) * k;
      this.vel[1] -= 20 * dt;
      if (this.planeando) {
        const objVy = -1.75;
        this.vel[1] += (objVy - this.vel[1]) * Math.min(1, dt * 5.5);
      }
      this.pos[0] += this.vel[0] * dt;
      this.pos[2] += this.vel[2] * dt;
      this.pos[1] += this.vel[1] * dt;
      this.pos[0] = limitar(this.pos[0], 0, 120);
      this.pos[2] = limitar(this.pos[2], -280, -160);
      const g = alturaSueloAerea(this.pos[0], this.pos[2]);
      if (g && this.pos[1] <= g.y && this.vel[1] <= 0) {
        this.pos[1] = g.y;
        this.vel[1] = 0;
        this.enSuelo = true;
        this.planeando = false;
      }
      if (this.pos[1] < ZONA_AEREA_DESDE + 105) {
        res.caida = true;
      }
    }
  }

  private lineaBloqueada(ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {
    const aerea = enAerea(this.pos);
    for (let i = 1; i <= 10; i++) {
      const t = i / 11;
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t;
      if (aerea) {
        const g = alturaSueloAerea(x, z);
        if (g && y < g.y + 0.35) return true;
      } else if (y < alturaTerrenoNacar(x, z) + 0.4) return true;
    }
    return false;
  }

  actualizarCamara(camara: pc.Entity): void {
    const aerea = enAerea(this.pos);
    const enCanyon = !aerea && this.pos[2] < -48 && this.pos[2] > -98 && Math.abs(this.pos[0] + 26) < 16;
    const dist = aerea ? 9.0 : enCanyon ? 7.4 : this.enAgua ? (this.sumergido ? 6.4 : 8.2) : 7.0;
    const pitchBase = enCanyon ? Math.max(this.pitch, 0.52) : this.pitch;
    const ty = this.pos[1] + (this.enAgua ? 0.95 : 1.35);
    const tx = this.pos[0], tz = this.pos[2];
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const rx = -Math.cos(this.yaw), rz = Math.sin(this.yaw);
    let cp: V3 = [tx, ty, tz];
    // Prueba varios ángulos de cámara: si el terreno tapa, sube la cámara en vez de atravesarlo.
    for (let intento = 0; intento < 4; intento++) {
      const pitch = limitar(pitchBase + intento * 0.26, -0.52, 1.38);
      const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
      const dx = -fx * dist * cosP + rx * 1.0;
      const dy = dist * sinP + 0.45;
      const dz = -fz * dist * cosP + rz * 1.0;
      let tMax = 1;
      const pasos = 14;
      for (let i = 1; i <= pasos; i++) {
        const t = i / pasos;
        const px = tx + dx * t, py = ty + dy * t, pz = tz + dz * t;
        if (!aerea) {
          if (py < alturaTerrenoNacar(px, pz) + 0.55) { tMax = Math.max(0.18, (i - 1) / pasos); break; }
        } else {
          const g = alturaSueloAerea(px, pz);
          if (g && py < g.y + 0.7) { tMax = Math.max(0.18, (i - 1) / pasos); break; }
        }
      }
      const cand: V3 = [tx + dx * tMax, ty + dy * tMax, tz + dz * tMax];
      if (!aerea) {
        if (enCanyon) {
          cand[0] = limitar(cand[0], -26 - 5.1, -26 + 5.1);
          cand[2] = Math.min(cand[2], -49.2);
        }
        const suelo = alturaTerrenoNacar(cand[0], cand[2]) + 0.55;
        if (cand[1] < suelo) cand[1] = suelo;
        if (this.sumergido) cand[1] = Math.min(cand[1], -0.35);
        if (!this.enAgua && cand[1] < 0.45) cand[1] = 0.45;
      } else {
        const g = alturaSueloAerea(cand[0], cand[2]);
        if (g && cand[1] < g.y + 0.65) cand[1] = g.y + 0.65;
      }
      cp = cand;
      if (tMax > 0.72 && !this.lineaBloqueada(cp[0], cp[1], cp[2], tx, ty, tz)) break;
    }
    // Último recurso: elevar la cámara hasta ver al personaje.
    for (let k = 0; k < 5 && this.lineaBloqueada(cp[0], cp[1], cp[2], tx, ty, tz); k++) cp[1] += 2.2;
    camara.setPosition(cp[0], cp[1], cp[2]);
    camara.lookAt(tx, ty, tz);
  }

  aplicarFigura(tiempo: number): void {
    const velH = Math.hypot(this.vel[0], this.vel[2]);
    let bobY = 0;
    let roll = 0;
    let cabeceo = 0;
    if (this.enAgua) {
      bobY = Math.sin(tiempo * 2.1) * 0.09;
      roll = Math.sin(tiempo * 1.6 + this.fase) * 5;
      cabeceo = this.sumergido ? 28 : 4;
    } else if (this.enSuelo) {
      const andar = Math.min(1, velH / 4.5);
      bobY = Math.abs(Math.sin(tiempo * 8.5)) * 0.05 * andar;
      roll = Math.sin(tiempo * 8.5) * 3 * andar;
    } else if (this.planeando) {
      cabeceo = 62;
      roll = Math.sin(tiempo * 2.4) * 8;
    } else {
      cabeceo = 12;
    }
    this.figura.setPosition(this.pos[0], this.pos[1] + bobY, this.pos[2]);
    // Giro en grados; cabeceo positivo inclina la figura hacia delante (mira al frente, eje +Z local).
    this.figura.setEulerAngles(cabeceo, (this.yaw * 180) / Math.PI, roll);
    this.fase = tiempo;
  }
}
