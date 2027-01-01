// BANDA_SONORA_V1 - la música del juego: mira dónde estás y qué pasa, decide qué pega y se lo pide al DJ, que lo mezcla. Decidir es pura cuenta, sin IA ni red.
import { txt } from "../i18n";
import { candidatas } from "./estilos";
import type { SesionDJ } from "./sesion";

/** Lo que el juego sabe de este momento. */
export interface Momento { sitio: string; detalle: string; hora: number; mision: string | null; vuela: boolean; /** Metros hasta la pista de la fiesta. */ fiesta: number; /** Lo último que se ha dicho cerca. */ charla: string }
export interface Gusto { /** Cambia cuando cambia el momento. */ clave: string; sitios: readonly string[]; energia: number; /** Para enseñarlo: «porque estás en el lago». */ porque: string }
/** A esta distancia ya se oye la fiesta y manda ella. */
export const SE_OYE = 85;
const llano = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
/** El ánimo de lo que se habla, por palabras sueltas. Solo inclina la balanza. */
export function animo(texto: string): "aventura" | "calma" | null { const t = llano(texto); return /\b(peligro|corre|corred|rapido|huye|monstruo|batalla|escapa|cuidado|socorro|danger|run|hurry|monster|battle|escape|help|watch out|cours|vite|fuis|monstre|bataille|attention|au secours)\b/.test(t) ? "aventura" : /\b(triste|tranquil[oa]|descans|calma|dormir|llor|despacio|silencio|sad\b|calm|sleep|cry|slowly|quiet|tranquill|pleur|doucement|silence)/.test(t) ? "calma" : null; }
const g = (clave: string, sitios: string[], energia: number, porque: string): Gusto => ({ clave, sitios, energia, porque });
export function gustoDe(m: Momento): Gusto {
  const h = ((m.hora % 24) + 24) % 24, noche = h >= 21 || h < 7, s = llano(`${m.sitio} ${m.detalle}`), a = animo(m.charla);
  if (m.fiesta < SE_OYE) return noche ? g("fiesta-noche", ["Fiesta"], 9, txt("la fiesta está en lo mejor")) : g("fiesta-dia", ["Fiesta", "Chill out"], 7, txt("estás en la fiesta"));
  if (m.vuela) return g("vuelo", ["Aventura"], 8, txt("vas volando")); if (a === "aventura") return g("peligro", ["Aventura"], 8, txt("se habla de peligro")); if (m.mision) return g("mision", ["Aventura"], 7, txt("estás en la misión «{mision}»", { mision: m.mision }));
  if (a === "calma") return g("calma", ["Chill out", noche ? "Noche" : "Lago"], 2, txt("se habla con calma")); if (noche) return g("noche", ["Noche"], 2, txt("es de noche"));
  if (/navegando|nadando|orilla del lago|en el muelle|sailing|swimming|lakeshore|at the pier|navigue|nage dans|bord du lac|au ponton/.test(s)) return g("lago", ["Lago"], 3, txt("estás en el lago")); if (/campus/.test(s)) return g("campus", ["Campus"], 5, txt("estás en el campus")); if (/\bisla|\bisland|\bile\b/.test(s) && !/ m (de la isla|from the island|de l.ile)/.test(s)) return g("isla", ["Isla", "Bosque"], 4, txt("estás en la isla"));
  if (/bosque|forest|foret/.test(s)) return g("bosque", ["Bosque"], 3, txt("estás en el bosque")); return g("prado", ["Prado"], 3, txt("estás en el prado"));
}
/** MUSICA_MOVIDA_V1 - lo mismo, con más marcha. La fiesta ya la lleva, y si se habla con calma se respeta. */
export function conMarcha(x: Gusto): Gusto { return x.clave === "calma" || x.clave.startsWith("fiesta") ? x : { ...x, clave: `${x.clave}-movida`, sitios: ["Fiesta", "Aventura", "Campus"], energia: Math.max(7, x.energia) }; }
/** De 0 a 100, lo que pega una canción con el momento. Las tuyas van por delante de las de la casa. */
export function cuantoPega(t: { sitios: readonly string[]; energia: number; casa: boolean }, x: Gusto): number { const i = x.sitios.findIndex((s) => t.sitios.includes(s)), sitio = i === 0 ? 60 : i > 0 ? 48 : t.sitios.length ? 0 : 25; return sitio + Math.max(0, 28 - Math.abs(t.energia - x.energia) * 7) + (t.casa ? 0 : 20); }

/** Dónde puede pegar una canción recién subida, por su velocidad y su energía. Se corrige a mano en su ficha. */
export function sugiere(a: { bpm: number; energia: number }): string[] { const e = a.energia; return e >= 7 && a.bpm >= 112 && a.bpm <= 134 ? ["Fiesta", ...(e >= 9 ? ["Aventura"] : [])] : e >= 7 ? ["Aventura"] : e <= 3 ? ["Lago", "Noche", "Chill out"] : ["Prado", "Campus", "Isla", "Bosque"]; }

const ESPERA = 6000, DESCANSO = 25_000;
/** Lleva la música mientras juegas. No cambia a lo loco: el momento tiene que durar un poco y la canción no pegar. */
export class Banda {
  private filtro: BiquadFilterNode; private vol: GainNode; private nuevo: { clave: string; at: number } | null = null; private cambio = 0; private momento: Momento | null = null; private movida = false; private pendiente: "trae" | "entra" | null = null; encendida = false;
  constructor(readonly s: SesionDJ, private readonly ahora: () => number = () => performance.now(), /** Fuera del juego no hay sitio ni hora: pide siempre lo mismo. */ private readonly fijo?: (movida: boolean) => Gusto) { const c = s.mesa.ctx; this.filtro = c.createBiquadFilter(); this.filtro.type = "lowpass"; this.filtro.frequency.value = 20_000; this.vol = c.createGain(); this.filtro.connect(this.vol); }
  /** Por aquí entra la mesa cuando está cerrada: con la distancia a la fiesta puesta. */
  async enchufa(destino: AudioNode) { this.vol.disconnect(); this.vol.connect(destino); await this.s.mesa.enchufa(this.filtro); }
  private pide(m: Momento): Gusto { if (this.fijo) return this.fijo(this.movida); const x = gustoDe(m); return this.movida ? conMarcha(x) : x; }
  /** Más movida o más tranquila. Si ya suena, trae otra que pegue y entra con ella. */
  marcha(movida: boolean) { if (movida === this.movida) return; this.movida = movida; if (this.encendida && this.momento) { this.s.gusto = this.pide(this.momento); this.nuevo = null; this.pendiente = "trae"; this.sigue(); } }
  /** ESTILOS_DJ_V1 - solo de ese estilo, o de todos. Si ya suena, trae una y entra con ella. */
  estilo(cual: string) { if (cual === this.s.estilo) return; this.s.estilo = cual; if (this.encendida) { this.nuevo = null; this.pendiente = "trae"; this.sigue(); } }
  /** Otra canción, ya. Si aún se está preparando, entra en cuanto esté. */
  otra(): void { if (!this.encendida) return; this.pendiente ??= "entra"; this.sigue(); }
  private sigue(): void {
    if (this.pendiente === "trae") { if (this.s.dj.recarga()) this.pendiente = "entra"; }
    else if (this.pendiente === "entra" && this.s.dj.salta()) { this.pendiente = null; this.cambio = this.ahora(); }
  }
  empieza() { this.encendida = true; if (this.momento) this.s.gusto = this.pide(this.momento); this.s.dj.empieza(); }
  para() { this.encendida = false; this.pendiente = null; this.s.gusto = null; if (this.s.dj.activo) this.s.dj.deja(""); for (const l of ["a", "b"] as const) if (this.s.mesa.estado[l].toca) this.s.mesa.para(l); }
  get gusto() { return this.s.gusto; }
  siente(m: Momento) {
    this.momento = m; const x = this.pide(m), t = this.s.mesa.ctx.currentTime, lejos = m.fiesta < SE_OYE ? Math.max(0, (m.fiesta - 16) / (SE_OYE - 16)) : 0;
    // De lejos, la fiesta llega apagada; al acercarte se abre.
    this.filtro.frequency.setTargetAtTime(20_000 * Math.pow(0.03, lejos), t, 0.4); this.vol.gain.setTargetAtTime(m.fiesta < 16 ? 1.35 : 1 - 0.55 * lejos, t, 0.4);
    if (!this.encendida || !this.s.dj.activo) return; if (this.pendiente) { this.sigue(); return; } if (!this.s.gusto) this.s.gusto = x;
    if (x.clave === this.s.gusto.clave) { this.nuevo = null; return; } const n = this.ahora(); if (this.nuevo?.clave !== x.clave) { this.nuevo = { clave: x.clave, at: n }; return; }
    if (n - this.nuevo.at < ESPERA || (this.cambio && n - this.cambio < DESCANSO) || this.s.dj.mezclando) return;
    const antes = this.s.gusto; this.s.gusto = x; const suena = this.s.temas.find((q) => q.id === this.s.sonando?.id), mejor = Math.max(...candidatas(this.s.temas, this.s.estilo).map((q) => cuantoPega(q, x))); if (!suena || cuantoPega(suena, x) < mejor - 20) { if (!this.s.dj.cambia()) { this.s.gusto = antes; return; } this.cambio = n; } this.nuevo = null;
  }
}
