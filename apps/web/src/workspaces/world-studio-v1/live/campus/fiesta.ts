// FIESTA_V1 - la fiesta del anfiteatro: la cabina de Marea, gente que baila al golpe de la música que suena de verdad, luces y un chill out.
// Las formas fijas van con la zona (`cabina`); lo que se mueve lo lleva `Fiesta`, y solo existe si estás cerca.
import * as pc from "playcanvas";
import { haceFigura, type Figura, type Traza } from "./figura";
import type { Pintor } from "./pintor";
import { nivel } from "./plano";
import { azar, C, type Obra } from "./taller";

/** El centro de la pista, en metros del campus. */
export const PISTA = { x: 240, z: -124 } as const;
/** Donde pincha Marea, respecto al centro de la pista. El escenario está a 1,1 m. */
export const CABINA = { x: 15, y: 1.12, z: 0 } as const;
const MESA_X = 13.95, CHILL = { x: 11, z: 24 } as const, ROSA = "#f0559b", CIAN = "#2bd5bf", AMBAR = "#f6b53c";
const PUFS: readonly (readonly [number, number, string])[] = [[-2.6, 0.4, ROSA], [-1.2, 2.6, C.violeta], [1.5, 2.4, CIAN], [2.8, 0.2, AMBAR], [1.2, -2.3, ROSA], [-1.6, -2, CIAN], [6.6, 1.2, C.violeta], [8.4, -1.4, AMBAR], [5.4, -2.6, CIAN]];

/** Lo que no se mueve. Se llama con el origen puesto en el centro de la pista. */
export function cabina(o: Obra) {
  if (o.lejos) return; const y = CABINA.y;
  // La cámara no atraviesa la pantalla del fondo cuando te pones a pinchar.
  o.solido(21.3, y, 0, 0.4, 7, 10);
  // La mesa: dos platos y el mezclador en medio, con el frente encendido.
  o.caja("liso", "#17121f", MESA_X, y, 0, 0.9, 0.92, 3.4, { solido: true }); o.caja("liso", "#2a2138", MESA_X, y + 0.92, 0, 1, 0.06, 3.6); for (let i = 0; i < 17; i++) o.caja("luz", [ROSA, C.violeta, CIAN][i % 3]!, MESA_X - 0.47, y + 0.12 + (i % 2) * 0.1, -1.55 + i * 0.194, 0.02, 0.55, 0.08);
  for (const s of [-1, 1]) { o.caja("liso", "#cfd3da", MESA_X, y + 0.98, s * 1.02, 0.56, 0.07, 0.7); o.barra("liso", "#8d93a0", [MESA_X + 0.18, y + 1.12, s * 1.02 + 0.28], [MESA_X - 0.02, y + 1.1, s * 1.02 + 0.13], 0.018); } o.caja("liso", "#0f0c15", MESA_X, y + 0.98, 0, 0.54, 0.08, 0.6);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) o.bola("luz", [AMBAR, CIAN, ROSA, "#ffffff"][i]!, MESA_X - 0.14 + k * 0.1, y + 1.07, -0.2 + i * 0.13, 0.018, 0.014, 0.018, { lados: 6, pisos: 4 }); o.letrero("MAREA", MESA_X - 0.5, y + 0.6, 0, -90, 0.3, "#ffffff");
  // Torres de altavoces y puente de luces.
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { o.caja("liso", "#17121f", 11.6, y + i * 1.02, s * 6.2, 1, 1, 1.3, i ? {} : { solido: true });  o.caja("liso", "#4a4260", 11.09, y + i * 1.02 + 0.18, s * 6.2, 0.02, 0.62, 0.62); o.caja("liso", "#0b0910", 11.07, y + i * 1.02 + 0.34, s * 6.2, 0.02, 0.3, 0.3); } o.barra("liso", "#8d93a0", [11.2, 0, s * 8.2], [11.2, 7.2, s * 8.2], 0.22); o.cilindro(11.2, 0, s * 8.2, 0.25, 7); }
  o.barra("liso", "#8d93a0", [11.2, 7.2, -8.3], [11.2, 7.2, 8.3], 0.26); for (let i = 0; i < 6; i++) { const z = -6.5 + i * 2.6; o.caja("liso", "#17121f", 11.2, 6.72, z, 0.34, 0.34, 0.34); o.bola("luz", [ROSA, C.violeta, CIAN][i % 3]!, 11.02, 6.86, z, 0.1, 0.13, 0.13, { lados: 8, pisos: 5 }); }
  // Chill out: alfombras, pufs, mesas bajas y guirnaldas de bombillas.
  o.en(CHILL.x, 0, CHILL.z, 0, () => {
    for (const [x, r, c] of [[0, 4.2, "#5a3a7e"], [6.8, 3, "#2c5a6e"]] as const) { o.disco("liso", c, x, 0.06, 0, r, 32); o.disco("liso", C.oroClaro, x, 0.07, 0, r - 0.25, 32, 0, r - 0.4); o.torno("madera", C.nogal, x, 0, [[0.62, 0.07], [0.62, 0.38], [0.7, 0.4], [0.7, 0.45]], 14); o.cilindro(x, 0, 0, 0.7, 0.5); o.bola("luz", AMBAR, x, 0.58, 0, 0.1, 0.13, 0.1, { lados: 8, pisos: 6 }); }
    for (const [x, z, c] of PUFS) { o.bola("liso", c, x, 0.24, z, 0.56, 0.3, 0.56, { lados: 14, pisos: 8 }); const cx = x > 4.2 ? 6.8 : 0; o.asiento(x, 0.42, z, (Math.atan2(cx - x, -z) * 180) / Math.PI); }
    const P = [[-4.6, -4], [-4.6, 4], [10.4, 4], [10.4, -4]] as const; P.forEach(([x, z], i) => { const [a, b] = P[(i + 1) % 4]!; o.barra("madera", C.nogal, [x, 0, z], [x, 3.3, z], 0.12); o.cilindro(x, 0, z, 0.15, 3); const n = Math.round(Math.hypot(a - x, b - z) / 1.2); let q: readonly [number, number, number] = [x, 3.2, z]; for (let k = 1; k <= n; k++) { const t = k / n, p: readonly [number, number, number] = [x + (a - x) * t, 3.2 - Math.sin(t * Math.PI) * 0.6, z + (b - z) * t]; o.barra("liso", "#2a2138", q, p, 0.02); if (k < n) o.bola("luz", "#ffd27a", p[0], p[1] - 0.09, p[2], 0.06, 0.08, 0.06, { lados: 6, pisos: 5 }); q = p; } }); o.farol(3, 3.4, 0, 6);
    o.letrero("Chill out", 3, 3.6, -4.1, 180, 0.42, "#ffffff", "#5a3a7e"); });
}

const CUANTOS = { alta: 13, media: 9, baja: 5 } as const, SENTADOS = { alta: 4, media: 3, baja: 2 } as const;
/** Gente distinta cada vez, siempre la misma para el mismo número. */
export function invitado(n: number): Traza {
  const r = azar(n * 31 + 7); for (let i = 0; i < 4; i++) r(); const de = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!, color = de(["#f0559b", "#2bd5bf", "#f6b53c", "#7a5fd0", "#e2574c", "#3d7fd0", "#f4efe6", "#24202c", "#6fae4f"]);
  return { piel: de(["#f0c4a4", "#dda67e", "#c98a62", "#8f5a3c", "#6b4230", "#edbf9f"]), pelo: de(["#2c1b14", "#5d4637", "#a83c17", "#d7a94f", "#1b1a20", "#7a5fd0", "#c03a6b"]), ojos: de(["#4a3426", "#5f7a5a", "#4c6f8f"]), alto: 1.6 + r() * 0.28, talle: 0.86 + r() * 0.34, peinado: de(["revuelto", "rizado-corto", "ondas", "media-melena", "casquete", "recogido-rizado", "gorra", "rapado"] as const), ropa: de(["camiseta", "camiseta", "sudadera", "chaqueta", "jersey"] as const), color, color2: "#f4f1ea", pantalon: de(["#2d2c36", "#3f5f86", "#8a7356", "#24202c", "#e6dac2"]), zapato: de(["#ffffff", "#24202c", "#f0705c"]), ...(r() < 0.25 ? { gafas: "#20182b" } : {}) };
}
interface Baila { x: number; y: number; z: number; ry: number; gesto: string; n: number; f: Figura | null; fuera: number }

export class Fiesta {
  /** El golpe de la música que suena, para bailar con ella. Lo pone la pantalla del juego. */
  golpe: (() => number | null) | null = null;
  /** Lo que se escribe en la pantalla del escenario. */
  titulo: (() => string) | null = null;
  private readonly gente: Baila[]; private haz: { e: pc.Entity; haces: pc.Entity[]; platos: pc.Entity[]; suelta: () => void } | null = null; private lienzo: { c: HTMLCanvasElement; t: pc.Texture; at: number } | null = null; private at = 0; private propio = 0; private antes = 0;
  constructor(private readonly app: pc.AppBase, private readonly pintor: Pintor, private readonly raiz: pc.Entity, private readonly pantalla: (t: pc.Texture | null) => void, private readonly calidad: () => keyof typeof CUANTOS) {
    const r = azar(99), y = nivel(PISTA.x) + 0.05; for (let i = 0; i < 5; i++) r();
    // En filas al tresbolillo delante del escenario, mirando a la cabina.
    this.gente = Array.from({ length: CUANTOS.alta }, (_, n): Baila => { const fila = Math.floor(n / 4), x = 6.6 - fila * 2.5 + r() * 0.9, z = ((n % 4) - 1.5) * 2.7 + (fila % 2) * 1.2 + r() * 0.8; return { x: PISTA.x + x, y, z: PISTA.z + z, ry: (Math.atan2(CABINA.x - x, -z) * 180) / Math.PI + (r() - 0.5) * 40, gesto: `Fiesta ${n % 4}`, n, f: null, fuera: CUANTOS.alta }; });
    PUFS.filter((_, i) => i % 2 === 0).slice(0, SENTADOS.alta).forEach(([x, z], i) => { const cx = x > 4.2 ? 6.8 : 0; this.gente.push({ x: PISTA.x + CHILL.x + x, y: y - 0.05 + 0.1, z: PISTA.z + CHILL.z + z, ry: (Math.atan2(cx - x, -z) * 180) / Math.PI, gesto: i % 2 ? "Sentarse" : "Hablar sentado", n: 40 + i, f: null, fuera: 0 }); });
  }
  private monta() {
    const a = this.app as pc.Application, e = new pc.Entity("fiesta", a), y = nivel(PISTA.x), haces: pc.Entity[] = [], mats: pc.StandardMaterial[] = [], cono = new pc.Mesh(a.graphicsDevice), pos: number[] = [0, 0, 0], idx: number[] = [], N = 14;
    for (let i = 0; i < N; i++) { const q = (i / N) * Math.PI * 2; pos.push(Math.cos(q) * 1.5, -11, Math.sin(q) * 1.5); idx.push(0, i + 1, ((i + 1) % N) + 1); } cono.setPositions(pos); cono.setIndices(idx); cono.update();
    [ROSA, CIAN, AMBAR, "#8a5cff"].forEach((c, i) => { const m = new pc.StandardMaterial(); m.useLighting = false; m.useFog = false; m.diffuse.set(0, 0, 0); m.emissive.fromString(c); m.opacity = 0.12; m.blendType = pc.BLEND_ADDITIVEALPHA; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.update(); mats.push(m); const h = new pc.Entity("haz", a); h.addComponent("render", { castShadows: false, receiveShadows: false, meshInstances: [new pc.MeshInstance(cono, m)] }); h.setLocalPosition(PISTA.x + 11, y + 6.8, PISTA.z - 6 + i * 4); e.addChild(h); haces.push(h); });
    const vinilo = new pc.StandardMaterial(); vinilo.diffuse.set(0.05, 0.04, 0.07); vinilo.update(); mats.push(vinilo); const etiqueta = [AMBAR, CIAN].map((c) => { const m = new pc.StandardMaterial(); m.diffuse.fromString(c); m.emissive.fromString(c); m.emissiveIntensity = 0.5; m.update(); mats.push(m); return m; });
    const platos = [-1, 1].map((s, i) => { const p = new pc.Entity("plato", a); p.setLocalPosition(PISTA.x + MESA_X, y + CABINA.y + 1.08, PISTA.z + s * 1.02); for (const [w, h, x, m] of [[0.5, 0.02, 0, vinilo], [0.17, 0.026, 0, etiqueta[i]!], [0.04, 0.03, 0.17, etiqueta[i]!]] as const) { const d = new pc.Entity("d", a); d.addComponent("render", { type: "cylinder", material: m, castShadows: false }); d.setLocalScale(w, h, w); d.setLocalPosition(x, 0, 0); p.addChild(d); } e.addChild(p); return p; });
    this.raiz.addChild(e); this.haz = { e, haces, platos, suelta: () => { e.destroy(); cono.destroy(); for (const m of mats) m.destroy(); } };
    const c = document.createElement("canvas"); c.width = 384; c.height = 184; const t = new pc.Texture(a.graphicsDevice, { width: c.width, height: c.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: false, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE }); this.lienzo = { c, t, at: 0 }; this.pinta(0); this.pantalla(t);
  }
  private pinta(b: number) {
    const L = this.lienzo!, g = L.c.getContext("2d")!, W = L.c.width, H = L.c.height, late = 1 - (b - Math.floor(b)); g.fillStyle = "#140c24"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 32; i++) { const v = (0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + Math.floor(b * 2) * 2.3))) * (0.35 + 0.65 * late) * H * 0.56; g.fillStyle = [ROSA, "#8a5cff", CIAN][i % 3]!; g.fillRect(i * 12 + 2, H * 0.6 - v, 8, v); }
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "800 40px Manrope, system-ui, sans-serif"; g.fillText("MAREA", W / 2, H * 0.6 + 40); g.font = "600 21px Manrope, system-ui, sans-serif"; g.fillText(this.titulo?.() ?? "", W / 2, H * 0.6 + 66, W - 24); L.t.setSource(L.c);
  }
  private desmonta() { if (!this.haz) return; this.pantalla(null); this.haz.suelta(); this.haz = null; this.lienzo?.t.destroy(); this.lienzo = null; for (const q of this.gente) { q.f?.destroy(); q.f = null; } }
  /** `noche` de 0 a 1: de día hay menos gente y los focos apenas se ven. */
  actualiza(dt: number, t: number, x: number, z: number, noche: number) {
    const lejos = Math.hypot(x - PISTA.x, z - PISTA.z); if (lejos > 105) { this.desmonta(); return; } if (!this.haz) { if (lejos > 90) return; this.monta(); }
    // Sin música, se mueven despacio a su aire. La cuenta no salta hacia atrás: con el scratch, el público aguanta.
    const real = this.golpe?.() ?? null; this.propio += dt * (real === null ? 1.1 : 0); const b = real ?? this.propio; const salto = Math.abs(b - this.antes) > 4; this.antes = b; const h = this.haz!;
    const tope = Math.round(CUANTOS[this.calidad()] * (noche > 0.4 ? 1 : 0.65)), pufs = SENTADOS[this.calidad()];
    // Uno por cuadro como mucho: hacer un cuerpo cuesta, y todos a la vez pararían el juego.
    let i = 0, hecho = false; for (const q of this.gente) { const sienta = q.fuera === 0, cabe = sienta ? i - CUANTOS.alta < pufs : i < tope; i++; if (!cabe || lejos > 75) { if (q.f && (lejos > 85 || !cabe)) { q.f.destroy(); q.f = null; } continue; } if (!q.f) { if (hecho || t - this.at < 0.12) continue; hecho = true; this.at = t; q.f = haceFigura(this.app, this.pintor, invitado(q.n)); q.f.root.setLocalPosition(q.x, q.y, q.z); q.f.root.setLocalEulerAngles(0, q.ry, 0); for (const r of q.f.root.findComponents("render") as pc.RenderComponent[]) r.castShadows = false; this.raiz.addChild(q.f.root); } if (!salto) q.f.pose(sienta ? t + q.n : b + q.n * 8, 0, q.gesto); }
    h.haces.forEach((f, k) => { f.enabled = noche > 0.15; f.setLocalEulerAngles(Math.sin(b * Math.PI / 4 + k * 1.3) * 26, 0, -52 + Math.sin(b * Math.PI / 8 + k * 2) * 20); f.setLocalScale(1, 1, 1); const m = f.render!.meshInstances[0]!.material as pc.StandardMaterial, v = noche * (0.05 + 0.13 * (1 - (b - Math.floor(b)))) * (Math.floor(b / 2) % 4 === k ? 1.7 : 0.8); if (Math.abs(m.opacity - v) > 0.004) { m.opacity = v; m.update(); } });
    h.platos.forEach((p, k) => p.setLocalEulerAngles(0, -b * (k ? 96 : 100), 0)); if (t - this.lienzo!.at > 0.12 && lejos < 60) { this.lienzo!.at = t; this.pinta(b); }
  }
  destroy() { this.desmonta(); }
}
