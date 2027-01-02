// CAMPUS_V1 - el Campus AgntiaPro dentro del gran mundo: carga las zonas según te acercas, abre puertas, no deja
// atravesar paredes y lleva a los animales y a la gente. El motor del mundo solo lo llama en cuatro sitios.
import { txt } from "../../../../i18n";
import * as pc from "playcanvas";
import { AGUAS } from "./aguas";
import { Animales } from "./animales";
import { ARBOLES, Bosque } from "./bosque";
import { Cielo } from "./cielo";
import { Ciudad } from "./ciudad";
import { CIUDAD, paradas } from "./ciudad-datos";
import { Criaturas } from "./criaturas";
import { Fiesta, PISTA } from "./fiesta";
import { Gente } from "./gente";
import { ponLetras } from "./letras";
import { hojaMapa } from "./mapa";
import { Orilla } from "./orilla";
import { vida } from "./orilla-datos";
import { haciendo, hoy, minuto, nombreCorto, SITIOS, type Semana } from "./semana";
import { SEMANA } from "./semanas";
import { Pintor, type Hecho } from "./pintor";
import { alturaCampus, cabeCampus, dentroCampus, nivel, ORIGEN, ZONAS, zona, zonaEn } from "./plano";
import { Indice } from "./solidos";
import { suelo } from "./suelo";
import { C, Obra, type Asiento, type Capa, type Farol, type Hueco, type Puerta } from "./taller";
import { ASCENSORES } from "./zonas-centro";
import { OBRAS } from "./zonas";

export { alturaCampus, cabeCampus, dentroCampus, hundido, ORIGEN, zonaEn } from "./plano";
export type CalidadCampus = "alta" | "media" | "baja";
const VISTA: Record<CalidadCampus, { fino: number; simple: number; arbol: number; medio: number; cerca: number; dentro: number; reflejo: boolean }> = { alta: { fino: 44, simple: 150, arbol: 70, medio: 220, cerca: 150, dentro: 42, reflejo: true }, media: { fino: 24, simple: 90, arbol: 34, medio: 120, cerca: 95, dentro: 30, reflejo: true }, baja: { fino: 13, simple: 50, arbol: 16, medio: 60, cerca: 60, dentro: 16, reflejo: false } };
interface Pieza { e: pc.Entity; suelta: () => void; hecho: Hecho; extra: number; huecos: Hueco[]; puertas: Puerta[]; asientos: Asiento[]; faroles: Farol[] }
interface Hoja { d: Puerta; hojas: pc.Entity[] }
export interface CuentasCampus { zonas: number; triangulos: number; dibujos: number; zona: string }
export interface AccionCampus { texto: string; hacer: () => { x: number; y: number; z: number; ry?: number; sentado?: boolean } | null }

export class Campus {
  /** Las zonas que se levantan: todas menos las que se han despejado para construir otra cosa. */
  private readonly obras: readonly string[];
  readonly raiz: pc.Entity; readonly pintor: Pintor; readonly cielo: Cielo; readonly indice = new Indice();
  private readonly piezas = new Map<string, Pieza>(); private readonly cola: { id: string; capa: Capa; d: number }[] = []; private readonly hojas = new Map<string, Hoja[]>(); private readonly reflejos: pc.Entity[] = [];
  private readonly matHalo: pc.StandardMaterial; private readonly mallaHoja: Map<string, pc.Mesh> = new Map(); private miraAt = 0; private halos: pc.Entity | null = null; private suela: { suelta: () => void } | null = null; readonly gente: Gente; readonly animales: Animales; readonly criaturas: Criaturas; private readonly techos = new Map<string, number>(); private readonly bosque: Bosque; private readonly plantados = new Map<string, number[]>(); private arbolesAvenida: { e: pc.Entity; suelta: () => void } | null = null; private ojoY = 0; private reloj = 11; private tiempo = 0; private readonly extras: ((dt: number, t: number, x: number, z: number) => void)[] = [];
  constructor(readonly app: pc.Application, ojo: pc.Entity, sol: pc.Entity, private calidad: CalidadCampus, hora = 11, sin: readonly string[] = []) {
    this.obras = Object.keys(OBRAS).filter((id) => !sin.includes(id));
    this.raiz = new pc.Entity("campus", app); this.raiz.setPosition(ORIGEN.x, 0, ORIGEN.z); app.root.addChild(this.raiz); this.pintor = new Pintor(app, true); this.cielo = new Cielo(app, ojo, sol);
    this.matHalo = new pc.StandardMaterial(); const m = this.matHalo; m.useLighting = false; m.useFog = false; m.depthWrite = false; m.diffuse.set(0, 0, 0); m.emissiveMap = this.cielo.halo; m.opacityMap = this.cielo.halo; m.opacityMapChannel = "a"; m.emissive.set(1, 0.72, 0.4); m.blendType = pc.BLEND_ADDITIVEALPHA; m.cull = pc.CULLFACE_NONE; m.update();
    const s = new Obra("cerca", "suelo", true); suelo(s); const q = this.pintor.entidad(s, "suelo"); this.raiz.addChild(q.e); this.suela = q;
    for (const z of this.obras) this.levanta(z, "lejos"); this.bosque = new Bosque(app, this.pintor, this.plantados); this.raiz.addChild(this.bosque.e); this.hora(hora);
    const lejos = () => (this.calidad === "baja" ? 45 : this.calidad === "media" ? 70 : 100), h = () => this.reloj;
    this.gente = new Gente(app, this.pintor, this.raiz, (gx, gz, y) => this.indice.suelo(gx, gz, y, nivel(gx)), h, lejos); this.animales = new Animales(app, this.pintor, this.raiz, h, lejos); this.criaturas = new Criaturas(app, this.pintor, this.raiz, (id, p) => this.gente.monta(id, p)); this.fiesta = this.obras.includes("anfiteatro") ? new Fiesta(app, this.pintor, this.raiz, (q) => this.ponContenido("anfiteatro/pantalla", q), () => this.calidad) : null; this.gente.choca = (gx, gz, y) => this.indice.empuja(gx, gz, y, 0.3);
  }
  /** FIESTA_V1 - la fiesta del anfiteatro, si esa zona sigue en pie. */
  readonly fiesta: Fiesta | null;
  /** Marea te deja la mesa. Lo pone la pantalla del juego. */
  alPinchar: (() => void) | null = null;
  /** CULTURA_V1 - en la puerta de la Biblioteca se lee y en la del Auditorio se ve cine. */
  alCulturizarse: ((sala: "libros" | "cine") => void) | null = null;
  /** Metros hasta la pista. */
  aLaFiesta(wx: number, wz: number) { return this.fiesta ? Math.hypot(wx - ORIGEN.x - PISTA.x, wz - ORIGEN.z - PISTA.z) : Infinity; }
  /** Las casas de la orilla del lago. */
  orilla: Orilla | null = null;
  private dentro(wx: number, wz: number, m = 0) { return dentroCampus(wx, wz, m) || !!this.orilla?.dentro(wx, wz) || !!this.ciudad?.dentro(wx, wz) || this.paradas.some((p) => Math.hypot(p.x - wx, p.z - wz) < 5); }
  /** CIUDAD_V1 - la ciudad, si este mundo la tiene. */
  ciudad: Ciudad | null = null; private paradas: { x: number; z: number }[] = [];
  ponCiudad(alto: (wx: number, wz: number) => number, seed: number) { if (this.ciudad) return; this.ciudad = new Ciudad(this.app, this.pintor, this.raiz, this.indice, alto, seed); this.paradas = Object.values(paradas(seed)); }
  /** SEMANA_V1 - lo que cada uno ha escrito que hace. El reloj es el de verdad, no la luz del juego. */
  semana: Semana = SEMANA; reloj0: () => Date = () => new Date(); private puerto: { x: number; z: number } | null = null;
  /** Cómo se llega a un sitio de la semana y por dónde se anda allí, en metros del campus. */
  private paraje(sitio: string, turno = 0): { ronda: [number, number][]; y?: number; alto: number; llega: { x: number; z: number; ry: number } } | null {
    const [clase, quien] = sitio.split("-"), s = quien ? this.orilla?.sitios.find((q) => nombreCorto(q.h.id) === quien) : undefined, k = ((turno % 5) - 2) * 0.55;
    if (clase === "casa" && s) { const x = s.x - ORIGEN.x, z = s.z - ORIGEN.z, X = s.h.ancho / 2; return { ronda: [[x - X - s.h.porche / 2, z + k], [x - X - s.h.porche / 2, z - k * 0.5 + 0.2]], alto: s.y, llega: { x: s.paso - 2, z: s.z, ry: 90 } }; }
    if (clase === "muelle" && s) { const x = s.orilla - ORIGEN.x + 6 + (turno % 4) * 1.5, z = s.z - ORIGEN.z; return { ronda: [[x, z + 0.4], [x + 1.6, z - 0.4]], y: 0.85, alto: 0.85, llega: { x: s.orilla - 9, z: s.z, ry: 90 } }; }
    if (sitio === "embarcadero" && this.puerto) { const x = this.puerto.x - ORIGEN.x - 22 - (turno % 3) * 1.4, z = this.puerto.z - ORIGEN.z + k; return { ronda: [[x, z], [x - 2, z + 0.8]], alto: 60, llega: { x: this.puerto.x - 30, z: this.puerto.z, ry: 90 } }; }
    const q = ZONAS.find((c) => c.id === sitio); if (!q) return null; const a = (q.llegada.ry * Math.PI) / 180, x = q.llegada.x + Math.sin(a) * 2 + Math.cos(a) * k * 2, z = q.llegada.z + Math.cos(a) * 2 - Math.sin(a) * k * 2;
    return { ronda: [[x, z], [x + Math.cos(a) * 1.2, z - Math.sin(a) * 1.2]], alto: nivel(x) + 0.1, llega: { x: q.llegada.x - Math.sin(a) * 3 + ORIGEN.x, z: q.llegada.z - Math.cos(a) * 3 + ORIGEN.z, ry: q.llegada.ry } };
  }
  /** Qué hace cada uno ahora mismo y qué ha pasado hoy. Vacío si nadie ha escrito su semana. */
  vidas() {
    const min = minuto(this.semana, this.reloj0()), nombre = new Map(this.gente.donde().map((q) => [q.id, q.nombre])), pon = (r: { quien: string; sitio: string; hace: string; desde: number }) => ({ id: r.quien, nombre: nombre.get(r.quien) ?? r.quien, hace: r.hace, sitio: SITIOS[r.sitio] ?? r.sitio, duerme: r.sitio === "dormir", desde: r.desde });
    return { ahora: [...nombre.keys()].flatMap((id) => { const r = haciendo(this.semana, id, min); return r ? [pon(r)] : []; }), hoy: hoy(this.semana, min).map(pon) };
  }
  hace(id: string) { return haciendo(this.semana, id, minuto(this.semana, this.reloj0()))?.hace ?? null; }
  /** Dónde ir para encontrarse con alguien. */
  juntoA(id: string) { const r = haciendo(this.semana, id, minuto(this.semana, this.reloj0())); if (!r) return null; if (r.sitio === "dormir") return this.orilla?.llegar(id) ?? null; return this.paraje(r.sitio)?.llega ?? null; }
  /** Quién contesta cuando le hablas de cerca. Lo pone la pantalla del juego. */
  alHablar: ((quien: { id: string; nombre: string }) => boolean) | null = null;
  /** El motor dice cómo es el terreno de este mundo; con eso las criaturas ya saben por dónde ir y las casas dónde ponerse. */
  conecta(alto: (wx: number, wz: number) => number, puerto?: { x: number; z: number }, evita: readonly { x: number; z: number }[] = []) { if (puerto && !this.orilla) { this.puerto = puerto; this.gente.agenda = (id, i) => { const r = haciendo(this.semana, id, minuto(this.semana, this.reloj0())); if (!r) return null; if (r.sitio === "dormir") return { clave: "dormir", dormir: true, ronda: [], alto: 0 }; const p = this.paraje(r.sitio, i); return p ? { clave: r.sitio, dormir: false, ronda: p.ronda, alto: p.alto, ...(p.y === undefined ? {} : { y: p.y }) } : null; }; const l = this.orilla = new Orilla(this.app, this.pintor, this.raiz, this.indice, alto, puerto, evita); this.gente.muda(l.sitios.map(vida), (x, z, y) => this.indice.suelo(x, z, y, alto(x + ORIGEN.x, z + ORIGEN.z))); } const arboles = [...this.plantados.values()].flatMap((l) => Array.from({ length: l.length / 7 }, (_, i) => [l[i * 7]!, l[i * 7 + 2]!] as const)), a = (x: number, z: number) => alto(x + ORIGEN.x, z + ORIGEN.z); this.criaturas.conecta({ alto: a, piso: (x, z, y) => this.indice.suelo(x, z, y, a(x, z)), empuja: (x, z, y, r) => this.indice.empuja(x, z, y, r), orilla: 338 }, this.techos, arboles); }
  hora(h: number) { this.reloj = h; this.cielo.poner(h); this.pintor.ponNoche(this.cielo.noche); this.matHalo.opacity = this.cielo.noche * 0.5; this.matHalo.update(); if (this.halos) this.halos.enabled = this.cielo.noche > 0.02; }
  ponCalidad(c: CalidadCampus) { if (c === this.calidad) return; this.calidad = c; this.miraAt = 0; this.bosque.mira(1e6, 1e6, 0, 0); for (const r of this.reflejos.splice(0)) r.destroy(); this.haceReflejos(); }
  alCuadro(f: (dt: number, t: number, x: number, z: number) => void) { this.extras.push(f); }

  // ───────── Cargar y soltar ─────────
  private levanta(id: string, capa: Capa) {
    const k = `${id}|${capa}`; if (this.piezas.has(k)) return; const o = new Obra(capa, id, true); OBRAS[id]!(o); if (capa === "lejos") { let m = 0; for (const g of o.mallas.values()) for (let i = 1; i < g.pos.length; i += 3) m = Math.max(m, g.pos[i]!); this.techos.set(id, m); } if (capa === "lejos") for (const [n, l] of o.copias) if (ARBOLES.has(n)) { const y = this.plantados.get(n) ?? []; for (const v of l) y.push(v); this.plantados.set(n, y); } const q = this.pintor.entidad(o, k), l = capa === "lejos" ? null : ponLetras(this.app, o.letreros); if (l) q.e.addChild(l.e); if (capa === "cerca") { this.ponMapas(o.huecos, q.e); this.ponContenidos(o.huecos, q.e); } this.raiz.addChild(q.e); if (capa !== "lejos") this.indice.poner(k, o.solidos, o.suelos);
    this.piezas.set(k, { e: q.e, hecho: q, extra: l ? 1 : 0, suelta: () => { l?.suelta(); q.suelta(); this.indice.quitar(k); }, huecos: o.huecos, puertas: o.puertas, asientos: o.asientos, faroles: o.faroles });
    if (o.puertas.length) this.hojas.set(k, o.puertas.map((d) => ({ d, hojas: [-1, 1].map((s) => this.hoja(d, s, q.e)) }))); if (capa === "cerca") { const f = this.piezas.get(`${id}|lejos`); if (f) f.e.enabled = false; this.haceHalos(); } if (capa === "lejos" && this.piezas.size === this.obras.length) this.haceReflejos();
  }
  /** Los carteles que se llaman «mapa» o «cruce» enseñan el mapa del campus. */
  private ponMapas(l: readonly Hueco[], padre: pc.Entity) { for (const h of l) { if (h.tipo !== "cartel" || !h.w || !/\/(mapa|cruce)/.test(h.id)) continue; if (!this.matMapa) { const c = hojaMapa(), t = this.texMapa = new pc.Texture(this.app.graphicsDevice, { width: c.width, height: c.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4 }); t.setSource(c); this.matMapa = this.matLamina(t); } this.lamina(h, this.matMapa, padre); } }
  private matMapa: pc.StandardMaterial | null = null; private texMapa: pc.Texture | null = null; private readonly laminas = new Map<string, pc.StandardMaterial>();
  private matLamina(t: pc.Texture) { const m = new pc.StandardMaterial(); m.diffuse.set(0, 0, 0); m.emissive.set(1, 1, 1); m.emissiveMap = t; m.useLighting = false; m.update(); return m; }
  private lamina(h: Hueco, m: pc.StandardMaterial, padre: pc.Entity) { const e = new pc.Entity("lamina", this.app); e.addComponent("render", { type: "plane", material: m, castShadows: false, receiveShadows: false }); e.setLocalPosition(h.x + Math.sin(h.ry) * 0.03, h.y, h.z + Math.cos(h.ry) * 0.03); e.setLocalEulerAngles(0, (h.ry * 180) / Math.PI, 0); e.rotateLocal(90, 0, 0); e.setLocalScale(h.w, 1, h.h); padre.addChild(e); return e; }
  /** Poner un contenido (imagen, vídeo o lienzo) en una pantalla, pizarra o cartel por su nombre fijo. `null` lo quita. */
  ponContenido(id: string, t: pc.Texture | null) { this.contenidos.delete(id); this.laminas.get(id)?.destroy(); this.laminas.delete(id); if (t) this.contenidos.set(id, t); for (const p of this.piezas.values()) { const v = p.e.findByName(`c:${id}`); v?.destroy(); const h = p.huecos.find((q) => q.id === id); if (h) this.ponContenidos([h], p.e); } }
  private readonly contenidos = new Map<string, pc.Texture>();
  private ponContenidos(l: readonly Hueco[], padre: pc.Entity) { for (const h of l) { const t = this.contenidos.get(h.id); if (!t || !h.w) continue; let m = this.laminas.get(h.id); if (!m) { m = this.matLamina(t); this.laminas.set(h.id, m); } this.lamina(h, m, padre).name = `c:${h.id}`; } }
  private suelta(k: string) { const p = this.piezas.get(k); if (!p) return; this.piezas.delete(k); this.hojas.delete(k); p.suelta(); if (k.endsWith("|cerca")) { const f = this.piezas.get(k.replace("|cerca", "|lejos")); if (f) f.e.enabled = true; this.haceHalos(); } }
  private hoja(d: Puerta, s: number, padre: pc.Entity): pc.Entity {
    const w = d.ancho / 2, k = `${w.toFixed(2)}|${d.alto.toFixed(2)}|${d.color}`; let m = this.mallaHoja.get(k); if (!m) { const o = new Obra("cerca", "hoja", true); o.caja("liso", d.color, w / 2, 0.03, 0, w - 0.03, 0.5, 0.09); o.caja("liso", d.color, w / 2, d.alto - 0.3, 0, w - 0.03, 0.28, 0.09); for (const x of [0.08, w - 0.1]) o.caja("liso", d.color, x, 0.03, 0, 0.16, d.alto - 0.06, 0.09); o.caja("liso", C.oro, w - 0.2, d.alto * 0.36, 0, 0.05, 0.7, 0.2); o.caja("liso", C.lavanda, w / 2, 0.53, 0, w - 0.3, d.alto - 0.83, 0.02); m = this.pintor.malla(o.malla("liso")); m.incRefCount(); this.mallaHoja.set(k, m); }
    const e = new pc.Entity("hoja", this.app); e.addComponent("render", { meshInstances: [new pc.MeshInstance(m, this.pintor.material("liso"))] }); const c = Math.cos(d.ry), n = Math.sin(d.ry); e.setLocalPosition(d.x + s * w * c, d.y, d.z - s * w * n); padre.addChild(e); return e;
  }
  /** Bajo el agua de cada estanque, la escena del revés (en su versión ligera). */
  private haceReflejos() {
    if (!VISTA[this.calidad].reflejo) return; const pares: Record<string, string[]> = { entrada: ["entrada", "principal", "torre"], estanque: ["principal", "estanque"] };
    for (const [id, l] of Object.entries(pares)) for (const z of l) { const p = this.piezas.get(`${z}|lejos`); if (!p) continue; const y = alturaCampus(ORIGEN.x + AGUAS.find((a) => a.id === id)!.x0, ORIGEN.z, 0) - 0.12, r = this.pintor.espejo(p.e, y); r.name = `reflejo-${id}`; this.raiz.addChild(r); this.reflejos.push(r); }
    if (!this.obras.includes("entrada")) return;
    const o = new Obra("lejos", "entrada", true); OBRAS.entrada!(o); for (const k of [...o.copias.keys()]) if (!ARBOLES.has(k)) o.copias.delete(k); o.mallas.clear(); const q = this.pintor.entidad(o, "avenida", true), r = this.pintor.espejo(q.e, alturaCampus(ORIGEN.x - 308, ORIGEN.z, 0) - 0.12); this.arbolesAvenida?.suelta(); this.arbolesAvenida = q; this.raiz.addChild(r); this.reflejos.push(r);
  }
  /** Halos de los faroles: un disco de luz en el aire y otro en el suelo, solo de noche. */
  private haceHalos() {
    this.halos?.destroy(); this.halos = null; const pos: number[] = [], uv: number[] = [], idx: number[] = []; const quad = (p: readonly (readonly [number, number, number])[]) => { const b = pos.length / 3; p.forEach((q, i) => { pos.push(...q); uv.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0); }); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (const [k, p] of this.piezas) if (k.endsWith("|cerca")) for (const f of p.faroles) { const r = f.r, y = f.y - 3.62; quad([[f.x - r, y, f.z - r], [f.x + r, y, f.z - r], [f.x + r, y, f.z + r], [f.x - r, y, f.z + r]]); for (const [cx, cz] of [[1, 0], [0, 1]] as const) { const q = r * 0.2; quad([[f.x - cx * q, f.y - q, f.z - cz * q], [f.x + cx * q, f.y - q, f.z + cz * q], [f.x + cx * q, f.y + q, f.z + cz * q], [f.x - cx * q, f.y + q, f.z - cz * q]]); } }
    if (!idx.length) return; const m = new pc.Mesh(this.app.graphicsDevice); m.setPositions(pos); m.setUvs(0, uv); m.setIndices(idx); m.update(); const e = this.halos = new pc.Entity("halos", this.app); e.addComponent("render", { castShadows: false, meshInstances: [new pc.MeshInstance(m, this.matHalo)] }); e.enabled = this.cielo.noche > 0.02; this.raiz.addChild(e);
  }
  private lejania(id: string, x: number, z: number) { const c = ZONAS.find((q) => q.id === id); if (!c) return Infinity; return Math.hypot(Math.max(0, Math.abs(x - c.x) - c.w / 2), Math.max(0, Math.abs(z - c.z) - c.d / 2)); }
  private mira(x: number, z: number) {
    const v = VISTA[this.calidad]; this.bosque.mira(x, z, v.arbol, v.medio); for (const [k, p] of this.piezas) if (!k.endsWith("|lejos")) p.hecho.reparte(x, this.ojoY, z, v.fino, v.simple); this.cola.length = 0;
    for (const id of this.obras) { const c = ZONAS.some((q) => q.id === id), d = c ? this.lejania(id, x, z) : this.cercaCamino(id, x, z); for (const [capa, r] of [["cerca", v.cerca], ["dentro", v.dentro]] as const) { const k = `${id}|${capa}`; if (this.piezas.has(k)) { if (d > r * 1.18 + 8) this.suelta(k); } else if (d < r && (capa === "cerca" || this.pintor.listo)) this.cola.push({ id, capa, d: d + (capa === "dentro" ? 6 : 0) }); } }
    this.cola.sort((a, b) => a.d - b.d);
  }
  private cercaCamino(id: string, x: number, z: number) { const s = { "paseo-norte": -1, "paseo-sur": 1 }[id]; return s === undefined ? 0 : Math.max(0, s > 0 ? 40 - z : z + 40, Math.abs(x) - 340); }
  /** Espera a que esté cargado lo que rodea a un punto: al llegar de golpe no se cae nadie por el suelo. */
  cargaYa(wx: number, wz: number, capas: readonly Capa[] = ["cerca"]) { this.orilla?.cargaYa(wx, wz); this.ciudad?.cargaYa(wx, wz); const x = wx - ORIGEN.x, z = wz - ORIGEN.z; for (const id of this.obras) if (this.lejania(id, x, z) < 14) for (const c of capas) if (c === "cerca" || this.pintor.listo) this.levanta(id, c); }

  // ───────── Cada cuadro ─────────
  actualiza(dt: number, t: number, wx: number, wy: number, wz: number) {
    const x = wx - ORIGEN.x, z = wz - ORIGEN.z; this.tiempo = t; this.ojoY = wy; this.gente.actualiza(dt, t, x, wy, z); this.fiesta?.actualiza(dt, t, x, z, this.cielo.noche); this.animales.actualiza(dt, t, x, z); const a = VISTA[this.calidad].cerca; this.criaturas.actualiza(dt, t, x, wy, z, a * 0.75, a * 4.5); this.cielo.seguir(t); if (t - this.miraAt > 0.4 || !this.miraAt) { this.miraAt = t; this.mira(x, z); this.orilla?.mira(wx, wy, wz, a); this.ciudad?.mira(wx, wy, wz, a); } this.ciudad?.actualiza(dt, wx, wz);
    const q = this.cola.shift(); if (q) { this.levanta(q.id, q.capa); this.miraAt = 0; }
    for (const l of this.hojas.values()) for (const h of l) { const d = h.d, cerca = Math.hypot(x - d.x, z - d.z) < Math.max(3.4, d.ancho * 0.75) && Math.abs(wy - d.y) < 3, a = Math.min(1, Math.max(0, d.abierta + (cerca ? 2.6 : -1.6) * dt)); if (a === d.abierta && h.hojas[0]!.tags.has("p")) continue; d.abierta = a; const e = a * a * (3 - 2 * a) * 96; h.hojas.forEach((o, i) => { o.tags.add("p"); o.setLocalEulerAngles(0, (d.ry * 180) / Math.PI + (i ? 180 + e : -e), 0); }); }
    for (const f of this.extras) f(dt, t, x, z);
  }
  suelo(wx: number, wz: number, y: number, base: number) { return this.dentro(wx, wz, 30) ? this.indice.suelo(wx - ORIGEN.x, wz - ORIGEN.z, y, base) : base; }
  empuja(wx: number, wz: number, y: number, r = 0.34) { if (!this.dentro(wx, wz, 30)) return null; const q = this.indice.empuja(wx - ORIGEN.x, wz - ORIGEN.z, y, r); return q.tocado ? { x: q.x + ORIGEN.x, z: q.z + ORIGEN.z } : null; }
  /** Bajo techo la cámara se acerca más. */
  bajoTecho(wx: number, wy: number, wz: number) { return this.dentro(wx, wz) ? this.indice.techo(wx - ORIGEN.x, wz - ORIGEN.z, wy + 0.6) - wy : Infinity; }
  vista(a: readonly [number, number, number], b: readonly [number, number, number]) { return this.dentro(a[0], a[2], 20) ? this.indice.vista([a[0] - ORIGEN.x, a[1], a[2] - ORIGEN.z], [b[0] - ORIGEN.x, b[1], b[2] - ORIGEN.z]) : Infinity; }
  accion(wx: number, wy: number, wz: number): AccionCampus | null {
    if (!this.dentro(wx, wz)) return null; const x = wx - ORIGEN.x, z = wz - ORIGEN.z;
    for (const a of ASCENSORES) { if (Math.hypot(x - a.x - a.dx, z - a.z - a.dz) > 2.6) continue; const arriba = wy > (a.y0 + a.y1) / 2; if (Math.abs(wy - (arriba ? a.y1 : a.y0)) > 1.2) continue; return { texto: arriba ? txt("Bajar en ascensor") : txt("Subir a {alta}", { alta: a.nombre === "mirador" ? "lo alto" : "la planta alta" }), hacer: () => ({ x: wx, y: (arriba ? a.y0 : a.y1) + 0.05, z: wz }) }; }
    let m = null as Asiento | null, md = 1.15; const ve = (s: Asiento) => { const d = Math.hypot(s.x - x, s.z - z); if (d < md && Math.abs(s.y - wy) < 1.2) { m = s; md = d; } }; for (const [k, p] of this.piezas) if (!k.endsWith("|lejos")) for (const s of p.asientos) ve(s); for (const s of this.orilla?.asientos ?? []) ve(s); for (const s of this.ciudad?.asientos ?? []) ve(s);
    if (m) { const s = m; return { texto: "Sentarse", hacer: () => ({ x: s.x + ORIGEN.x, y: s.y, z: s.z + ORIGEN.z, ry: (s.ry * 180) / Math.PI, sentado: true }) }; }
    // Saludar y acariciar: un gesto. A quien hablas es quien te contesta después.
    const g = this.gente.cerca(x, wy, z); if (g?.id === "marea" && this.alPinchar) return { texto: txt("Pinchar con Marea"), hacer: () => { this.gente.gesto("marea", "Saludar", 3, this.tiempo); this.alPinchar?.(); return null; } }; if (g) return { texto: txt("Hablar con {nombre}", { nombre: g.nombre }), hacer: () => { this.alHablar?.(g); this.gente.gesto(g.id, "Hablar", 4, this.tiempo); return null; } };
    const b = this.animales.cerca(x, z); if (b) return { texto: txt("Acariciar a {nombre}", { nombre: b.nombre }), hacer: () => { this.animales.acaricia(b.id); return null; } };
    if (this.alCulturizarse) for (const [id, sala, texto] of [["biblioteca", "libros", txt("Leer un libro")], ["auditorio", "cine", txt("Ver una película")]] as const) if (this.obras.includes(id)) { const l = zona(id).llegada; if (Math.hypot(l.x - x, l.z - z) < 7) return { texto, hacer: () => { this.alCulturizarse?.(sala); return null; } }; }
    return null;
  }
  donde(wx: number, wz: number) { return this.ciudad?.donde(wx, wz) ?? this.orilla?.donde(wx, wz) ?? zonaEn(wx, wz)?.nombre ?? txt("Campus AgntiaPro"); }
  huecos(): Hueco[] { return [...this.piezas.values()].flatMap((p) => p.huecos); }
  /** Llegar a una zona desde el mapa. */
  llegar(id: string) { if (id === "ciudad" && this.ciudad) return { x: CIUDAD.x + 66, z: CIUDAD.z + 1, ry: -90 }; const c = this.orilla?.llegar(id); if (c) return c; const l = zona(id).llegada; return { x: l.x + ORIGEN.x, z: l.z + ORIGEN.z, ry: l.ry }; }
  get cuentas() { let t = this.bosque.tris, d = this.bosque.dibujos; for (const p of this.piezas.values()) if (p.e.enabled) { t += p.hecho.tris; d += p.hecho.dibujos + p.extra; } const c = this.criaturas.cuentas; t += c.triangulos; d += c.dibujos; return { triangulos: t, dibujos: d, cargadas: [...this.piezas.keys()].filter((k) => !k.endsWith("|lejos")).length, cola: this.cola.length }; }
  destroy() { this.ciudad?.destroy(); this.orilla?.destroy(); this.bosque.destroy(); this.arbolesAvenida?.suelta(); this.fiesta?.destroy(); this.gente.destroy(); this.animales.destroy(); this.criaturas.destroy(); for (const k of [...this.piezas.keys()]) { const p = this.piezas.get(k)!; this.piezas.delete(k); p.suelta(); } for (const r of this.reflejos) r.destroy(); this.halos?.destroy(); this.suela?.suelta(); for (const m of this.mallaHoja.values()) { m.decRefCount(); m.destroy(); } this.matMapa?.destroy(); this.texMapa?.destroy(); for (const m of this.laminas.values()) m.destroy(); this.matHalo.destroy(); this.cielo.destroy(); this.pintor.destroy(); this.raiz.destroy(); }
}
export { cabeCampus as cabe };
