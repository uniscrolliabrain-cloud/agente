// Núcleo de render: aplicación PlayCanvas, materiales con color por vértice, mallas y halos. Reutiliza el patrón de infra/world-computer/motor.
import * as pc from 'playcanvas';
import type { Capa, Malla, V3 } from './geometria.ts';
import { rgb } from './geometria.ts';

export type Materiales = Record<Capa | 'haloBase', pc.StandardMaterial>;

export function crearAplicacion(canvas: HTMLCanvasElement): pc.Application {
  const app = new pc.Application(canvas, {
    graphicsDeviceOptions: { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true },
  });
  app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(pc.RESOLUTION_AUTO);
  app.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  app.scene.fog.type = pc.FOG_LINEAR;
  app.scene.fog.color = new pc.Color(0.1, 0.3, 0.4);
  app.scene.fog.start = 30;
  app.scene.fog.end = 220;
  app.scene.ambientLight = new pc.Color(0.55, 0.62, 0.68);
  window.addEventListener('resize', () => app.resizeCanvas(window.innerWidth, window.innerHeight));
  return app;
}

function base(mat: pc.StandardMaterial): pc.StandardMaterial {
  mat.useSkybox = false;
  mat.cull = pc.CULLFACE_NONE;
  mat.useFog = true;
  return mat;
}

/** Crea los materiales únicos por capa. El color viene de los vértices de cada malla. */
export function crearMateriales(app: pc.Application): Materiales {
  const mate = base(new pc.StandardMaterial());
  mate.diffuse = new pc.Color(1, 1, 1);
  mate.diffuseVertexColor = true;
  mate.diffuseVertexColorChannel = 'rgb';
  mate.useLighting = true;
  mate.useMetalness = false;
  mate.specular = new pc.Color(0.08, 0.08, 0.08);
  mate.gloss = 0.25;
  mate.ambient = new pc.Color(1, 1, 1);
  mate.update();

  const brillo = base(new pc.StandardMaterial());
  brillo.diffuse = new pc.Color(0, 0, 0);
  brillo.emissive = new pc.Color(1, 1, 1);
  brillo.emissiveVertexColor = true;
  brillo.emissiveVertexColorChannel = 'rgb';
  brillo.emissiveIntensity = 1.35;
  brillo.useLighting = false;
  brillo.update();

  const agua = base(new pc.StandardMaterial());
  agua.diffuse = new pc.Color(1, 1, 1);
  agua.diffuseVertexColor = true;
  agua.diffuseVertexColorChannel = 'rgb';
  agua.useLighting = true;
  agua.specular = new pc.Color(0, 0, 0);
  agua.gloss = 0.05;
  agua.useMetalness = false;
  agua.opacity = 0.58;
  agua.blendType = pc.BLEND_NORMAL;
  agua.depthWrite = false;
  agua.update();

  const membrana = base(new pc.StandardMaterial());
  membrana.diffuse = new pc.Color(1, 1, 1);
  membrana.diffuseVertexColor = true;
  membrana.diffuseVertexColorChannel = 'rgb';
  membrana.emissive = new pc.Color(1, 1, 1);
  membrana.emissiveVertexColor = true;
  membrana.emissiveVertexColorChannel = 'rgb';
  membrana.emissiveIntensity = 0.32;
  membrana.useLighting = true;
  membrana.opacity = 0.24;
  membrana.blendType = pc.BLEND_NORMAL;
  membrana.depthWrite = false;
  membrana.update();

  const fondo = base(new pc.StandardMaterial());
  fondo.diffuse = new pc.Color(1, 1, 1);
  fondo.diffuseVertexColor = true;
  fondo.diffuseVertexColorChannel = 'rgb';
  fondo.emissive = new pc.Color(1, 1, 1);
  fondo.emissiveVertexColor = true;
  fondo.emissiveVertexColorChannel = 'rgb';
  fondo.emissiveIntensity = 0.8;
  fondo.useLighting = false;
  fondo.useFog = false;
  fondo.depthWrite = true;
  fondo.update();

  const haloBase = new pc.StandardMaterial();
  haloBase.useLighting = false;
  haloBase.useSkybox = false;
  haloBase.useFog = false;
  haloBase.diffuse = new pc.Color(0, 0, 0);
  haloBase.emissive = new pc.Color(1, 1, 1);
  haloBase.emissiveMap = texturaHalo(app.graphicsDevice);
  haloBase.emissiveIntensity = 1.1;
  haloBase.blendType = pc.BLEND_ADDITIVE;
  haloBase.depthWrite = false;
  haloBase.cull = pc.CULLFACE_NONE;
  haloBase.update();

  return { mate, brillo, agua, membrana, fondo, haloBase };
}

let haloCache: pc.Texture | null = null;
function texturaHalo(device: pc.GraphicsDevice): pc.Texture {
  if (haloCache) return haloCache;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  // El mapa emisivo usa RGB (no alfa): negro fuera y brillo blanco en el centro; con mezcla aditiva el negro no suma.
  g.fillStyle = '#000000';
  g.fillRect(0, 0, 128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgb(255,255,255)');
  grad.addColorStop(0.16, 'rgb(190,190,190)');
  grad.addColorStop(0.38, 'rgb(78,78,78)');
  grad.addColorStop(0.68, 'rgb(20,20,20)');
  grad.addColorStop(1, 'rgb(0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new pc.Texture(device, {
    width: 128, height: 128, format: pc.PIXELFORMAT_RGBA8, mipmaps: true,
    minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR,
    addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE, srgb: true,
  });
  tex.setSource(c);
  haloCache = tex;
  return tex;
}

/** Crea las entidades de una malla (una por capa) bajo un nodo raíz. */
export function montarMalla(app: pc.Application, mats: Materiales, malla: Malla, nombre: string, padre?: pc.Entity): { entidad: pc.Entity; mallas: pc.Entity[] } {
  const root = new pc.Entity(nombre);
  (padre ?? app.root).addChild(root);
  const mallas: pc.Entity[] = [];
  const volcado = malla.volcar();
  for (const [capa, v] of Object.entries(volcado) as [Capa, NonNullable<ReturnType<Malla['volcar']>[Capa]>][]) {
    const mesh = new pc.Mesh(app.graphicsDevice);
    mesh.setPositions(v.posiciones, 3);
    mesh.setNormals(v.normales, 3);
    mesh.setColors(v.colores, 3);
    mesh.setIndices(v.indices);
    mesh.update(pc.PRIMITIVE_TRIANGLES);
    const ent = new pc.Entity(`${nombre}-${capa}`);
    ent.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, mats[capa])] });
    root.addChild(ent);
    mallas.push(ent);
  }
  return { entidad: root, mallas };
}

/** Malla de un cuadrilátero plano en XY con UV, para halos y etiquetas. */
export function mallaQuad(app: pc.Application): pc.Mesh {
  const mesh = new pc.Mesh(app.graphicsDevice);
  mesh.setPositions(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3);
  mesh.setNormals(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3);
  mesh.setUvs(0, new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2);
  mesh.setIndices(new Uint32Array([0, 1, 2, 0, 2, 3]));
  mesh.update(pc.PRIMITIVE_TRIANGLES);
  return mesh;
}

export function colorPC(c: V3, k = 1): pc.Color {
  const x = rgb(c);
  return new pc.Color(x[0] * k, x[1] * k, x[2] * k);
}

/** Haz de luz: luz direccional principal del mundo. */
export function crearSol(app: pc.Application, padre: pc.Entity): pc.Entity {
  const sol = new pc.Entity('sol');
  sol.addComponent('light', { type: 'directional', color: new pc.Color(1, 0.92, 0.8), intensity: 1.5, castShadows: false });
  sol.setEulerAngles(52, -35, 0);
  padre.addChild(sol);
  return sol;
}

/** Crea un halo aditivo que mira a la cámara. */
export class Halo {
  entidad: pc.Entity;
  private mat: pc.StandardMaterial;
  private baseEscala: number;
  constructor(app: pc.Application, mats: Materiales, quad: pc.Mesh, pos: V3, tam: number, color: V3, o: { intensidad?: number; pulso?: number } = {}) {
    const mat = new pc.StandardMaterial();
    mat.copy(mats.haloBase);
    mat.emissive = colorPC(color);
    mat.emissiveIntensity = (o.intensidad ?? 1.6);
    mat.update();
    this.mat = mat;
    this.baseEscala = tam;
    const ent = new pc.Entity('halo');
    ent.addComponent('render', { meshInstances: [new pc.MeshInstance(quad, mat)] });
    ent.setPosition(pos[0], pos[1], pos[2]);
    ent.setLocalScale(tam, tam, tam);
    app.root.addChild(ent);
    this.entidad = ent;
    (ent as pc.Entity & { __halo?: Halo }).__halo = this;
  }
  aplicar(camara: pc.Entity, tiempo: number): void {
    const e = this.entidad;
    if (!e.enabled) return;
    e.setRotation(camara.getRotation());
    void tiempo;
    void this.baseEscala;
    void this.mat;
  }
  escala(tam: number): void {
    this.entidad.setLocalScale(tam, tam, tam);
  }
  visible(v: boolean): void {
    this.entidad.enabled = v;
  }
  intensidad(v: number): void {
    this.mat.emissiveIntensity = v;
  }
}
