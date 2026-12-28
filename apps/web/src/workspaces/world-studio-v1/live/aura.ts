// TELETRANSPORTE_V1 - la explosión de aura: carga donde estás y estalla donde llegas. Las piezas se crean una vez y se apagan solas.
import * as pc from "playcanvas";

export const CARGA = 0.45, ESTALLIDO = 1.4;
const LLAMAS = 16, CHISPAS = 30, LADO = 128;
const fuera = (t: number) => 1 - (1 - t) ** 3;
type Forma = "sphere" | "cylinder" | "plane";
interface Pieza { e: pc.Entity; m: pc.StandardMaterial }

/** Las luces se pintan aquí mismo: ni fotos ni archivos de nadie. */
function luz(app: pc.AppBase, nombre: string, pinta: (g: CanvasRenderingContext2D) => void): pc.Texture {
  const c = document.createElement("canvas"); c.width = c.height = LADO; pinta(c.getContext("2d")!);
  const t = new pc.Texture(app.graphicsDevice, { name: nombre, width: LADO, height: LADO, format: pc.PIXELFORMAT_RGBA8, mipmaps: true, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE }); t.setSource(c); return t;
}
const halo = (g: CanvasRenderingContext2D, pasos: readonly (readonly [number, number])[]) => { const r = LADO / 2, d = g.createRadialGradient(r, r, 0, r, r, r); for (const [p, a] of pasos) d.addColorStop(p, `rgba(255,255,255,${a})`); g.fillStyle = d; g.fillRect(0, 0, LADO, LADO); };
const lengua = (g: CanvasRenderingContext2D) => { const n = LADO; g.filter = "blur(5px)"; const d = g.createLinearGradient(0, 0, 0, n); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(0.55, "rgba(255,255,255,.75)"); d.addColorStop(0.9, "rgba(255,255,255,1)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.beginPath(); g.moveTo(n * 0.56, n * 0.03); g.bezierCurveTo(n * 0.5, n * 0.4, n * 0.86, n * 0.55, n * 0.72, n * 0.93); g.lineTo(n * 0.3, n * 0.93); g.bezierCurveTo(n * 0.12, n * 0.6, n * 0.46, n * 0.45, n * 0.56, n * 0.03); g.fill(); };

export class Aura {
  private readonly raiz: pc.Entity; private readonly luces: pc.Texture[];
  private readonly cupula: Pieza; private readonly nucleo: Pieza; private readonly columna: Pieza; private readonly onda: Pieza; private readonly onda2: Pieza;
  private readonly fuego: pc.StandardMaterial; private readonly brasa: pc.StandardMaterial; private readonly chispa: pc.StandardMaterial;
  private readonly llamas: pc.Entity[] = []; private readonly chispas: { e: pc.Entity; a: number; v: number; sube: number; t: number }[] = [];
  private fase: "nada" | "carga" | "estalla" = "nada"; private t = 0; private giro = 0;
  constructor(app: pc.AppBase, /** Quien pide menos movimiento lo ve más suave y sin sacudida. */ private readonly suave = false) {
    this.raiz = new pc.Entity("aura", app); this.raiz.enabled = false; app.root.addChild(this.raiz);
    const punto = luz(app, "aura-punto", (g) => halo(g, [[0, 1], [0.25, 0.75], [0.6, 0.22], [1, 0]])), aro = luz(app, "aura-aro", (g) => halo(g, [[0, 0.1], [0.55, 0.12], [0.8, 0.55], [0.9, 1], [0.96, 0.4], [1, 0]]));
    const llama = luz(app, "aura-llama", lengua), rayo = luz(app, "aura-rayo", (g) => { const d = g.createLinearGradient(0, 0, 0, LADO); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = d; g.fillRect(0, 0, LADO, LADO); }); this.luces = [punto, aro, llama, rayo];
    const materia = (color: string, blend: number, mapa?: pc.Texture) => { const m = new pc.StandardMaterial(); m.useLighting = false; m.useFog = false; m.diffuse.set(0, 0, 0); m.emissive.fromString(color); m.opacity = 0; if (mapa) { m.opacityMap = mapa; m.opacityMapChannel = "a"; } m.blendType = blend; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.update(); return m; };
    const cuerpo = (type: Forma, material: pc.StandardMaterial) => { const e = new pc.Entity("aura", app); e.addComponent("render", { type, material, castShadows: false, receiveShadows: false }); this.raiz.addChild(e); return e; };
    const pieza = (type: Forma, color: string, mapa?: pc.Texture, blend: number = pc.BLEND_NORMAL): Pieza => { const m = materia(color, blend, mapa); return { e: cuerpo(type, m), m }; };
    this.onda = pieza("plane", "#7a22ff", aro); this.onda2 = pieza("plane", "#ffc62e", aro); this.cupula = pieza("sphere", "#7a2cf0"); this.columna = pieza("cylinder", "#a974ff", rayo); this.nucleo = pieza("plane", "#ffe9a8", punto, pc.BLEND_ADDITIVEALPHA);
    this.fuego = materia("#7d1fff", pc.BLEND_NORMAL, llama); this.brasa = materia("#ffcf4a", pc.BLEND_NORMAL, llama); this.chispa = materia("#ffdf6b", pc.BLEND_NORMAL, punto);
    for (let i = 0; i < LLAMAS; i++) this.llamas.push(cuerpo("plane", i % 4 === 0 ? this.brasa : this.fuego));
    for (let i = 0; i < CHISPAS; i++) this.chispas.push({ e: cuerpo("plane", this.chispa), a: (i / CHISPAS) * Math.PI * 2 + (i % 3) * 0.4, v: 3 + ((i * 7) % 8), sube: 3 + ((i * 5) % 7), t: 0.22 + ((i * 3) % 5) * 0.07 });
  }
  private empieza(fase: "carga" | "estalla", x: number, y: number, z: number) { this.fase = fase; this.t = 0; this.raiz.setPosition(x, y, z); this.raiz.enabled = true; this.pinta(0); }
  carga(x: number, y: number, z: number) { this.empieza("carga", x, y, z); }
  estalla(x: number, y: number, z: number) { this.empieza("estalla", x, y, z); }
  private pon(p: Pieza, alfa: number, y: number, sx: number, sy = sx, sz = sx) { p.m.opacity = Math.max(0, alfa); p.m.update(); p.e.enabled = alfa > 0.004; p.e.setLocalPosition(0, y, 0); p.e.setLocalScale(sx, sy, sz); }
  private pinta(k: number) {
    const carga = this.fase === "carga", s = this.suave ? 0.5 : 1, o = fuera(k), queda = 1 - k;
    if (carga) { this.pon(this.onda, 0.95 * k, 0.12, 9 - 6 * o); this.pon(this.onda2, 0.9 * k, 0.16, 6 - 4 * o); this.pon(this.cupula, 0, 1, 1); this.pon(this.columna, 0.45 * k * s, 6 * k, 1.5, 12 * k + 0.01); this.pon(this.nucleo, 0.5 * k * s, 1.1, 2.5 + 2 * k); }
    else { this.pon(this.onda, Math.min(1, queda * 1.7), 0.14, 2 + 24 * o); this.pon(this.onda2, Math.min(1, queda * 1.4), 0.2, 1 + 14 * o); this.pon(this.cupula, 0.34 * queda ** 3, 0.9, 2.5 + 9 * o, 2.5 + 7 * o); this.pon(this.columna, 0.6 * queda * queda * s, 14, 2.6 * queda + 0.2, 28, 2.6 * queda + 0.2); this.pon(this.nucleo, 0.8 * Math.max(0, 1 - k * 2.4) * s, 1.1, 5 + 9 * o); }
    this.nucleo.e.setLocalEulerAngles(90, this.giro, 0);
    const arde = carga ? k : Math.min(1, queda * 1.5); this.fuego.opacity = 0.85 * arde; this.fuego.update(); this.brasa.opacity = 0.9 * arde; this.brasa.update();
    this.llamas.forEach((e, i) => { const a = (i / LLAMAS) * Math.PI * 2 + k * (carga ? 5 : 1.6), r = carga ? 1.7 - 0.8 * k : 0.85 + 1.3 * o, alto = (carga ? 0.8 + 1.9 * k : 1 + 3 * queda) * (0.75 + 0.3 * Math.sin(k * 34 + i * 2.1)); e.setLocalPosition(Math.cos(a) * r, alto * 0.46, Math.sin(a) * r); e.setLocalEulerAngles(90, this.giro, 0); e.setLocalScale((i % 2 ? 1 : -1) * (0.75 + 0.2 * alto), 1, alto); });
    this.chispa.opacity = carga ? 0.9 * k : Math.min(1, queda * 1.8); this.chispa.update();
    for (const c of this.chispas) { const r = carga ? (1 - k) * c.v * 0.5 + 0.4 : c.v * o, y = carga ? 0.3 + k * c.sube * 0.5 : 0.8 + c.sube * k * 1.7 - 5.2 * k * k; c.e.setLocalPosition(Math.cos(c.a + k * 0.6) * r, Math.max(0.15, y), Math.sin(c.a + k * 0.6) * r); c.e.setLocalEulerAngles(90, this.giro, 0); c.e.setLocalScale(c.t, 1, c.t); }
  }
  /** Avanza el efecto, siempre de cara a la cámara, y devuelve cuánto debe temblar. */
  paso(dt: number, giro: number): number {
    if (this.fase === "nada") return 0;
    this.giro = giro; this.t += dt; const k = Math.min(1, this.t / (this.fase === "carga" ? CARGA : ESTALLIDO));
    if (k >= 1 && this.fase === "estalla") { this.fase = "nada"; this.raiz.enabled = false; return 0; }
    this.pinta(k); return this.fase === "estalla" && !this.suave ? 0.3 * Math.max(0, 1 - k * 2.4) : 0;
  }
  destroy() { this.raiz.destroy(); for (const m of [this.onda.m, this.onda2.m, this.cupula.m, this.columna.m, this.nucleo.m, this.fuego, this.brasa, this.chispa]) m.destroy(); for (const t of this.luces) t.destroy(); }
}
