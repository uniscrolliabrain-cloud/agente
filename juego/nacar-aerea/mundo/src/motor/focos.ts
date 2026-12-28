// Focos de luz: halos aditivos que miran a la cámara, agrupados para encender por fases o sucesos.
import * as pc from 'playcanvas';
import type { Materiales } from './nucleo.ts';
import { rgb, type V3 } from './geometria.ts';

export interface FocoDef {
  pos: V3;
  tam: number;
  color: V3 | string;
  fuerza?: number;
  pulso?: number;
  fase?: number;
  /** Grupo lógico: 'base' siempre, 'din:xxx' se enciende con activarGrupo. */
  grupo?: string;
}

interface Foco {
  ent: pc.Entity;
  tam: number;
  pulso: number;
  fase: number;
  grupo: string;
  pos: V3;
}

export class Focos {
  private lista: Foco[] = [];
  private mats = new Map<string, pc.StandardMaterial>();
  private activos = new Map<string, boolean>();

  constructor(private app: pc.Application, private baseMat: pc.StandardMaterial, private quad: pc.Mesh) {}

  private material(color: V3, fuerza: number): pc.StandardMaterial {
    const key = `${color[0].toFixed(2)},${color[1].toFixed(2)},${color[2].toFixed(2)}|${fuerza.toFixed(2)}`;
    let m = this.mats.get(key);
    if (!m) {
      m = new pc.StandardMaterial();
      m.copy(this.baseMat);
      m.emissive = new pc.Color(color[0], color[1], color[2]);
      m.emissiveIntensity = fuerza * 0.8;
      m.update();
      this.mats.set(key, m);
    }
    return m;
  }

  crear(def: FocoDef): void {
    const color = rgb(def.color);
    const fuerza = def.fuerza ?? 1.7;
    const ent = new pc.Entity('foco');
    ent.addComponent('render', { meshInstances: [new pc.MeshInstance(this.quad, this.material(color, fuerza))] });
    const [x, y, z] = def.pos;
    const tam = def.tam * 0.72;
    ent.setPosition(x, y, z);
    ent.setLocalScale(tam, tam, 1);
    const grupo = def.grupo ?? 'base';
    ent.enabled = this.activos.get(grupo) ?? true;
    this.app.root.addChild(ent);
    this.lista.push({ ent, tam, pulso: def.pulso ?? 0.06, fase: def.fase ?? Math.random() * 6.28, grupo, pos: [x, y, z] });
  }

  crearVarios(defs: FocoDef[]): void {
    for (const d of defs) this.crear(d);
  }

  activarGrupo(grupo: string, visible: boolean): void {
    this.activos.set(grupo, visible);
    for (const f of this.lista) if (f.grupo === grupo) f.ent.enabled = visible;
  }

  actualizar(camara: pc.Entity, tiempo: number, centro?: V3, radio = 95): void {
    const rot = camara.getRotation();
    for (const f of this.lista) {
      const activoGrupo = this.activos.get(f.grupo) ?? true;
      let cerca = true;
      if (centro) {
        const dx = f.pos[0] - centro[0], dy = f.pos[1] - centro[1], dz = f.pos[2] - centro[2];
        cerca = dx * dx + dy * dy + dz * dz < radio * radio;
      }
      const visible = activoGrupo && cerca;
      f.ent.enabled = visible;
      if (!visible) continue;
      f.ent.setRotation(rot);
      if (f.pulso > 0) {
        const s = 1 + f.pulso * Math.sin(tiempo * 1.7 + f.fase);
        f.ent.setLocalScale(f.tam * s, f.tam * s, 1);
      }
    }
  }
}
