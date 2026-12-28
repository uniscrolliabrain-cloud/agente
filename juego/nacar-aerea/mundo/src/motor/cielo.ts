// Cielo, luz y atmósfera: cada ambiente (costa, tres profundidades, umbral, tránsito y Aérea) mezcla color de niebla, luz, cúpula y soles.
import * as pc from 'playcanvas';
import type { Ambiente } from '../mundo/datos.ts';
import type { Materiales } from './nucleo.ts';
import { montarMalla } from './nucleo.ts';
import { Malla, normaliza, type V3 } from './geometria.ts';

interface SolDisco {
  dir: V3;
  tam: number;
  color: V3;
  fuerza: number;
}

interface ParCielo {
  cenit: V3;
  horizonte: V3;
  bajo: V3;
  niebla: V3;
  nieblaInicio: number;
  nieblaFin: number;
  ambiente: V3;
  solColor: V3;
  solIntensidad: number;
  solGiro: V3;
  estrellas: number;
  soles: SolDisco[];
}

const num = (hex: string): V3 => {
  const h = hex.replace('#', '');
  const lin = (k: string): number => Math.pow(parseInt(k, 16) / 255, 2.2);
  return [lin(h.slice(0, 2)), lin(h.slice(2, 4)), lin(h.slice(4, 6))];
};

export const PARES: Record<Ambiente, ParCielo> = {
  costa: {
    cenit: num('#1d5488'), horizonte: num('#ffb878'), bajo: num('#4f8790'),
    niebla: num('#e6bd94'), nieblaInicio: 60, nieblaFin: 540,
    ambiente: [0.44, 0.45, 0.5], solColor: [1.0, 0.86, 0.7], solIntensidad: 0.98, solGiro: [46, -42, 0],
    estrellas: 0, soles: [{ dir: normaliza([0.35, 0.3, -0.88]), tam: 150, color: num('#ffd08a'), fuerza: 1.5 }],
  },
  marClaro: {
    cenit: num('#086075'), horizonte: num('#1a8c97'), bajo: num('#063b4b'),
    niebla: num('#0c5a6b'), nieblaInicio: 18, nieblaFin: 150,
    ambiente: [0.26, 0.4, 0.45], solColor: [0.55, 0.9, 0.9], solIntensidad: 0.82, solGiro: [-68, 30, 0],
    estrellas: 0, soles: [],
  },
  marMedio: {
    cenit: num('#073447'), horizonte: num('#0b5265'), bajo: num('#041a28'),
    niebla: num('#08303f'), nieblaInicio: 14, nieblaFin: 110,
    ambiente: [0.2, 0.31, 0.38], solColor: [0.42, 0.72, 0.88], solIntensidad: 0.62, solGiro: [-68, 30, 0],
    estrellas: 0, soles: [],
  },
  abismo: {
    cenit: num('#03141f'), horizonte: num('#062635'), bajo: num('#020a12'),
    niebla: num('#041722'), nieblaInicio: 14, nieblaFin: 115,
    ambiente: [0.2, 0.28, 0.36], solColor: [0.3, 0.52, 0.78], solIntensidad: 0.55, solGiro: [-68, 30, 0],
    estrellas: 0.25, soles: [],
  },
  umbral: {
    cenit: num('#060612'), horizonte: num('#0c0c22'), bajo: num('#020208'),
    niebla: num('#05050f'), nieblaInicio: 10, nieblaFin: 95,
    ambiente: [0.14, 0.13, 0.2], solColor: [0.34, 0.32, 0.66], solIntensidad: 0.5, solGiro: [-68, 30, 0],
    estrellas: 0.55, soles: [],
  },
  transito: {
    cenit: num('#01010a'), horizonte: num('#140a2a'), bajo: num('#010106'),
    niebla: num('#060314'), nieblaInicio: 40, nieblaFin: 420,
    ambiente: [0.16, 0.12, 0.28], solColor: [0.5, 0.4, 0.8], solIntensidad: 0.25, solGiro: [30, 20, 0],
    estrellas: 1, soles: [],
  },
  aerea: {
    cenit: num('#2a6fbf'), horizonte: num('#ffd9a8'), bajo: num('#dde6ef'),
    niebla: num('#cfd9e6'), nieblaInicio: 140, nieblaFin: 820,
    ambiente: [0.46, 0.47, 0.46], solColor: [1.0, 0.93, 0.8], solIntensidad: 1.02, solGiro: [54, 28, 0],
    estrellas: 0, soles: [
      { dir: normaliza([-0.42, 0.38, -0.82]), tam: 160, color: num('#ffe6ac'), fuerza: 1.55 },
      { dir: normaliza([0.58, 0.52, -0.55]), tam: 78, color: num('#ffb88c'), fuerza: 1.1 },
    ],
  },
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

interface Valores {
  cenit: V3; horizonte: V3; bajo: V3; niebla: V3;
  nieblaInicio: number; nieblaFin: number;
  ambiente: V3; solColor: V3; solIntensidad: number; solGiro: V3; estrellas: number;
}

function valoresDe(p: ParCielo): Valores {
  return {
    cenit: [...p.cenit], horizonte: [...p.horizonte], bajo: [...p.bajo], niebla: [...p.niebla],
    nieblaInicio: p.nieblaInicio, nieblaFin: p.nieblaFin, ambiente: [...p.ambiente], solColor: [...p.solColor],
    solIntensidad: p.solIntensidad, solGiro: [...p.solGiro], estrellas: p.estrellas,
  };
}

export class Cielo {
  private actual: Ambiente = 'costa';
  private v: Valores = valoresDe(PARES.costa);
  private domo: pc.Entity;
  private mallaDomo: pc.Mesh;
  private coloresDomo: Float32Array;
  private dirs: V3[] = [];
  private estrellas: pc.Entity;
  private sol: pc.Entity;
  private discos: { ent: pc.Entity; mat: pc.StandardMaterial }[] = [];
  private quad: pc.Mesh;

  constructor(private app: pc.Application, private camara: pc.Entity, private mats: Materiales, sol: pc.Entity, quad: pc.Mesh) {
    this.sol = sol;
    this.quad = quad;
    this.dirs = [];
    const det = 14, seg = 24;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= det; i++) {
      const th = (i / det) * Math.PI;
      for (let j = 0; j <= seg; j++) {
        const ph = (j / seg) * Math.PI * 2;
        const d: V3 = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
        this.dirs.push(d);
        pos.push(d[0] * 900, d[1] * 900, d[2] * 900);
      }
    }
    for (let i = 0; i < det; i++) {
      for (let j = 0; j < seg; j++) {
        const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    }
    const mesh = new pc.Mesh(app.graphicsDevice);
    mesh.setPositions(new Float32Array(pos), 3);
    mesh.setNormals(new Float32Array(pos.map((p) => -p / 900)), 3);
    this.coloresDomo = new Float32Array(this.dirs.length * 3);
    mesh.setColors(this.coloresDomo, 3);
    mesh.setIndices(new Uint32Array(idx));
    mesh.update(pc.PRIMITIVE_TRIANGLES);
    this.mallaDomo = mesh;
    const mat = new pc.StandardMaterial();
    mat.useLighting = false;
    mat.useSkybox = false;
    mat.useFog = false;
    mat.diffuse = new pc.Color(0, 0, 0);
    mat.emissive = new pc.Color(1, 1, 1);
    mat.emissiveVertexColor = true;
    mat.emissiveVertexColorChannel = 'rgb';
    mat.emissiveIntensity = 1;
    mat.depthWrite = false;
    mat.cull = pc.CULLFACE_NONE;
    mat.update();
    const domo = new pc.Entity('cielo-domo');
    domo.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, mat)] });
    domo.setLocalScale(1, 1, 1);
    app.root.addChild(domo);
    this.domo = domo;
    // Estrellas fijas en la bóveda.
    const em = new Malla();
    let semilla = 1234.567;
    const rnd = (): number => {
      semilla = Math.sin(semilla * 12.9898) * 43758.5453;
      return semilla - Math.floor(semilla);
    };
    for (let i = 0; i < 230; i++) {
      const u = rnd() * 2 - 1;
      const ph = rnd() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const d: V3 = [s * Math.cos(ph), Math.abs(u) * 0.96 - 0.02, s * Math.sin(ph)];
      const tam = 1.4 + rnd() * 2.6;
      const col: V3 = rnd() > 0.72 ? [1, 0.8, 0.55] : rnd() > 0.5 ? [0.65, 0.9, 1] : [0.95, 0.96, 1];
      const c: V3 = [d[0] * 850, d[1] * 850, d[2] * 850];
      const sx = d[2] * tam, sz = -d[0] * tam;
      em.tri('fondo', [c[0] - sx, c[1] - tam, c[2] - sz], [c[0] + sx, c[1] - tam, c[2] + sz], [c[0], c[1] + tam, c[2]], col);
      em.tri('fondo', [c[0] + sx, c[1] - tam, c[2] + sz], [c[0] - sx, c[1] - tam, c[2] - sz], [c[0], c[1] + tam, c[2]], col);
    }
    this.estrellas = montarMalla(app, mats, em, 'cielo-estrellas').entidad;
    this.estrellas.enabled = false;
    // Discos de sol y lunas con halo.
    for (let i = 0; i < 2; i++) {
      const m = new pc.StandardMaterial();
      m.copy(mats.haloBase);
      m.emissive = new pc.Color(1, 1, 1);
      m.emissiveIntensity = 1;
      m.update();
      const e = new pc.Entity('sol-disco');
      e.addComponent('render', { meshInstances: [new pc.MeshInstance(quad, m)] });
      e.enabled = false;
      app.root.addChild(e);
      this.discos.push({ ent: e, mat: m });
    }
    this.aplicar(0, true);
  }

  get ambiente(): Ambiente {
    return this.actual;
  }

  fijar(ambiente: Ambiente, instantaneo = false): void {
    if (ambiente === this.actual && !instantaneo) return;
    this.actual = ambiente;
    if (instantaneo) this.v = valoresDe(PARES[ambiente]);
  }

  actualizar(dt: number, forzado?: Ambiente): void {
    if (forzado) this.fijar(forzado);
    const obj = valoresDe(PARES[this.actual]);
    const k = 1 - Math.exp(-dt * 1.35);
    this.v.cenit = lerpV(this.v.cenit, obj.cenit, k);
    this.v.horizonte = lerpV(this.v.horizonte, obj.horizonte, k);
    this.v.bajo = lerpV(this.v.bajo, obj.bajo, k);
    this.v.niebla = lerpV(this.v.niebla, obj.niebla, k);
    this.v.nieblaInicio = lerp(this.v.nieblaInicio, obj.nieblaInicio, k);
    this.v.nieblaFin = lerp(this.v.nieblaFin, obj.nieblaFin, k);
    this.v.ambiente = lerpV(this.v.ambiente, obj.ambiente, k);
    this.v.solColor = lerpV(this.v.solColor, obj.solColor, k);
    this.v.solIntensidad = lerp(this.v.solIntensidad, obj.solIntensidad, k);
    this.v.solGiro = lerpV(this.v.solGiro, obj.solGiro, k);
    this.v.estrellas = lerp(this.v.estrellas, obj.estrellas, k);
    this.aplicar(dt, false, PARES[this.actual]);
  }

  private aplicar(_dt: number, instantaneo: boolean, obj?: ParCielo): void {
    const s = this.app.scene;
    const v = this.v;
    s.fog.type = pc.FOG_LINEAR;
    s.fog.color = new pc.Color(v.niebla[0], v.niebla[1], v.niebla[2]);
    s.fog.start = v.nieblaInicio;
    s.fog.end = v.nieblaFin;
    s.ambientLight = new pc.Color(v.ambiente[0], v.ambiente[1], v.ambiente[2]);
    const luz = this.sol.light;
    if (luz) {
      luz.color = new pc.Color(v.solColor[0], v.solColor[1], v.solColor[2]);
      luz.intensity = v.solIntensidad;
    }
    this.sol.setEulerAngles(v.solGiro[0], v.solGiro[1], v.solGiro[2]);
    // Colores de la cúpula.
    const par = obj ?? PARES[this.actual];
    const solDir = par.soles[0]?.dir ?? [0, 1, 0];
    for (let i = 0; i < this.dirs.length; i++) {
      const d = this.dirs[i]!;
      const h = d[1];
      let c: V3;
      if (h >= 0) {
        // Banda de horizonte estrecha y cielo profundo por encima.
        const x = Math.max(0, Math.min(1, h / 0.26));
        const t = x * x * (3 - 2 * x);
        c = lerpV(v.horizonte, v.cenit, t);
      } else {
        c = lerpV(v.horizonte, v.bajo, Math.min(1, -h * 2.6));
      }
      const haciaSol = Math.max(0, d[0] * solDir[0] + d[2] * solDir[2]) * Math.max(0, 1 - Math.abs(h) * 3.0);
      const resplandor = haciaSol * 0.26 * (par.soles.length ? 1 : 0);
      this.coloresDomo[i * 3] = c[0] + (1 - c[0]) * resplandor;
      this.coloresDomo[i * 3 + 1] = c[1] + (0.86 - c[1]) * resplandor;
      this.coloresDomo[i * 3 + 2] = c[2] + (0.62 - c[2]) * resplandor;
    }
    this.mallaDomo.setColors(this.coloresDomo, 3);
    this.mallaDomo.update(pc.PRIMITIVE_TRIANGLES);
    const camPos = this.camara.getPosition();
    const camRot = this.camara.getRotation();
    this.domo.setPosition(camPos);
    this.estrellas.setPosition(camPos);
    this.estrellas.enabled = v.estrellas > 0.22;
    // Discos.
    for (let i = 0; i < this.discos.length; i++) {
      const disco = this.discos[i]!;
      const sd = par.soles[i];
      const fuerza = sd ? sd.fuerza * (instantaneo ? 1 : Math.min(1, 1 - v.estrellas * 0.0)) : 0;
      if (!sd || fuerza <= 0.01) {
        disco.ent.enabled = false;
        continue;
      }
      disco.ent.enabled = true;
      const d = sd.dir;
      disco.ent.setPosition(camPos.x + d[0] * 760, camPos.y + d[1] * 760, camPos.z + d[2] * 760);
      disco.ent.setRotation(camRot);
      const tam = sd.tam * (0.9 + 0.1 * (v.solIntensidad / 2));
      disco.ent.setLocalScale(tam, tam, 1);
      disco.mat.emissive = new pc.Color(sd.color[0], sd.color[1], sd.color[2]);
      disco.mat.emissiveIntensity = sd.fuerza;
    }
  }
}
