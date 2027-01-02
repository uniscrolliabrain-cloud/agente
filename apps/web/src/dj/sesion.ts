// MESA_DJ_V1 - junta la mesa, las canciones y el DJ. Vive aunque cierres la pantalla: la música sigue sonando en el juego.
import { txt } from "../i18n";
import { golpeEn, siguiente, type Ondas } from "../../../../packages/domain/src/dj/analiza";
import type { TrackLibrary } from "../workspaces/world-studio-v1/live/sound";
import { cuantoPega, type Gusto } from "./banda";
import { candidatas } from "./estilos";
import { Canciones, type Ficha, type Tema } from "./canciones";
import { Mesa, OTRO, type Lado } from "./motor";
import { Pinchadiscos } from "./pincha";

export class SesionDJ {
  readonly mesa: Mesa; readonly canciones: Canciones; readonly dj: Pinchadiscos; ondas: Record<Lado, Ondas | null> = { a: null, b: null }; temas: Tema[] = []; frase = ""; /** Lo que pide el momento del juego. Sin esto, el DJ solo mira qué pega con lo que suena. */ gusto: Gusto | null = null; /** ESTILOS_DJ_V1 - solo de este estilo. Vacío, de todos. */ estilo = ""; private sonadas: string[] = []; private oyentes = new Set<() => void>(); private v = 0;
  constructor(ctx: AudioContext, lib: TrackLibrary) { this.mesa = new Mesa(ctx); this.canciones = new Canciones(lib, ctx); this.dj = new Pinchadiscos(this.mesa, { cuenta: (t) => { this.frase = t; this.avisa(); }, trae: (l) => this.busca(l), fin: () => this.avisa() }); }
  suscribe = (f: () => void) => { this.oyentes.add(f); return () => { this.oyentes.delete(f); }; }; version = () => this.v; private avisa() { this.v++; for (const f of this.oyentes) f(); }
  async refresca() { this.temas = await this.canciones.lista(); this.avisa(); }
  /** La persona ha tocado un mando: el DJ se aparta. */
  toque() { if (this.dj.activo) this.dj.deja(txt("Toda tuya.")); }
  async pon(l: Lado, id: string): Promise<void> { if (this.mesa.estado[l].toca) throw new Error(txt("El plato {touppercase} está sonando. Páralo o usa el otro.", { touppercase: l.toUpperCase() })); this.mesa.cargando(l, true); try { const x = await this.canciones.abre(id); this.ondas[l] = x.ficha.ondas; this.mesa.carga(l, x.cancion, x.l, x.r); this.sonadas = [...this.sonadas.filter((y) => y !== id), id].slice(-40); await this.refresca(); } catch (e) { this.mesa.cargando(l, false); throw e; } }
  /** La que mejor sigue a la que suena, sin repetir las últimas. */
  private async busca(l: Lado): Promise<boolean> { await this.refresca(); const otra = this.mesa.estado[OTRO[l]].cancion, todas = candidatas(this.temas, this.estilo), sinEsa = todas.filter((t) => t.id !== otra?.id), van = sinEsa.length ? sinEsa : todas; if (!van.length) return false; const suerte = new Map(van.map((t) => [t.id, Math.random() * 8])); const nota = (t: Tema) => (otra && t.ficha ? siguiente(otra.analisis, t.ficha.analisis) : 50) * (this.gusto ? 0.35 : 1) + (this.gusto ? cuantoPega(t, this.gusto) : 0) - (this.sonadas.includes(t.id) ? 200 - (this.sonadas.length - this.sonadas.indexOf(t.id)) : 0) + suerte.get(t.id)!; for (const t of van.sort((a, b) => nota(b) - nota(a)).slice(0, 3)) try { await this.pon(l, t.id); return true; } catch { if (this.mesa.estado[l].toca) return false; }
    // Si no baja ninguna (sin conexión, un archivo que este móvil no abre), una de la casa antes que el silencio.
    const casa = this.temas.filter((t) => t.casa && t.id !== otra?.id); if (!casa.length || van.some((t) => t.casa)) return false; try { await this.pon(l, casa[Math.floor(Math.random() * casa.length)]!.id); return true; } catch { return false; } }
  /** MUSICA_ESTUDIO_V1 - la mesa recién abierta: dos tuyas si las hay; si no, las dos primeras de la casa. Los platos se marcan ocupados desde ya, para que nadie ponga otra a la vez. */
  async estrena(): Promise<void> {
    const { a, b } = this.mesa.estado; if (a.cancion || a.cargando) { await this.refresca(); return; } const conB = !b.cancion && !b.cargando; this.mesa.cargando("a", true); if (conB) this.mesa.cargando("b", true);
    try { await this.refresca(); const mias = candidatas(this.temas, "").filter((t) => !t.casa).length > 1; for (const [l, casa] of [["a", "casa-0"], ["b", "casa-1"]] as const) if (l === "a" || conB) { if (!mias || !await this.busca(l)) await this.pon(l, casa); } }
    catch (e) { this.mesa.cargando("a", false); if (conB) this.mesa.cargando("b", false); throw e; }
  }
  /** Pone en ese plato otra que pegue, sin arrancarla. */
  otra(l: Lado): Promise<boolean> { return this.busca(l); }
  async ficha(id: string, x: Partial<Ficha>): Promise<void> { const t = this.temas.find((y) => y.id === id); if (!t?.ficha) return; await this.canciones.guarda(id, { ...t.ficha, ...x }); const { nombre, artista, analisis, puntos } = x; for (const l of ["a", "b"] as const) if (this.mesa.estado[l].cancion?.id === id) this.mesa.cambia(l, { ...(nombre === undefined ? {} : { nombre }), ...(artista === undefined ? {} : { artista }), ...(analisis ? { analisis } : {}), ...(puntos ? { puntos } : {}) }); await this.refresca(); }
  /** El golpe por el que va lo que más se oye, para bailar con ello. */
  golpe(): number | null { const { a, b, cruce } = this.mesa.estado, l: Lado | null = a.toca && b.toca ? (cruce <= 0 ? "a" : "b") : a.toca ? "a" : b.toca ? "b" : null, c = l && this.mesa.estado[l].cancion; return l && c ? golpeEn(this.mesa.donde(l), c.analisis) : null; }
  get sonando() { const { a, b, cruce } = this.mesa.estado, c = a.toca && b.toca ? (cruce <= 0 ? a : b) : a.toca ? a : b.toca ? b : null; return c?.cancion ?? null; }
  get suena() { return this.mesa.estado.a.toca || this.mesa.estado.b.toca; }
  cierra() { if (this.dj.activo) this.dj.deja(""); this.mesa.apaga(); this.canciones.cierra(); this.oyentes.clear(); }
}
