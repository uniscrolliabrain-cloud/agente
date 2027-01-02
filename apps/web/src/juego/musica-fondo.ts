// MUSICA_LLAMADA_V1 - la música de fondo de El Mundo, en el chat y en las llamadas: una sola para todo, y la mezcla el DJ de la casa con la misma mesa del juego. Baja sola cuando alguien habla. También presta esa mesa para abrirla fuera del juego.
import { txt } from "../i18n/index.ts";
import type { Banda, Gusto, Momento } from "../dj/banda";
import { estilosQueHay } from "../dj/estilos";
import type { SesionDJ } from "../dj/sesion";
import { TrackLibrary } from "../workspaces/world-studio-v1/live/sound";

export interface Gustos { on: boolean; /** 0 a 100. */ vol: number; /** Con marcha o tranquila. */ movida: boolean; /** ESTILOS_DJ_V1 - solo de este estilo. Vacío, de todos. */ estilo: string }
/** Quien enseña el reproductor. Mientras haya alguno, hay música. */
export interface Uso { habla(): boolean; llamada: boolean; /** Que no suene ahora, aunque siga puesta: se está grabando la voz, por ejemplo. */ mudo?(hayLlamada: boolean): boolean }
const CLAVE = "agntia.llamada.musica";
/** La mesa suena a volumen de fiesta; de fondo, a la mitad. */
const HABLANDO = 0.48, SIN_VOZ = 1.4, DE_FONDO = 0.52;

export function leeGustos(): Gustos {
  const de: Gustos = { on: true, vol: 50, movida: true, estilo: "" };
  try {
    const x = JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Gustos>;
    return { on: typeof x.on === "boolean" ? x.on : de.on, vol: typeof x.vol === "number" && x.vol >= 0 && x.vol <= 100 ? x.vol : de.vol, movida: typeof x.movida === "boolean" ? x.movida : de.movida, estilo: typeof x.estilo === "string" ? x.estilo.slice(0, 40) : de.estilo };
  } catch { return de; }
}
export function guardaGustos(g: Gustos): void { try { localStorage.setItem(CLAVE, JSON.stringify(g)); } catch { /* solo se olvida al salir */ } }
export const volumen = (vol: number, hablan: boolean): number => (vol / 100) ** 1.5 * (hablan ? HABLANDO : 1);
/** Fuera del juego no hay lago ni noche: movida o tranquila, y ya. */
export const gustoDeFondo = (movida: boolean): Gusto => movida ? { clave: "fondo-movida", sitios: ["Campus", "Fiesta", "Prado"], energia: 7, porque: "la has pedido movida" } : { clave: "fondo-tranquila", sitios: ["Chill out", "Prado", "Lago", "Noche"], energia: 2, porque: "la has pedido tranquila" };
const NADA: Momento = { sitio: "", detalle: "", hora: 12, mision: null, vuela: false, fiesta: Infinity, charla: "" };

/** La mesa con su propio altavoz: si algo falla aquí, la llamada sigue igual. */
interface Equipo { ctx: AudioContext; sale: GainNode; s: SesionDJ; b: Banda; ultimo: number }
class MusicaFondo {
  gustos: Gustos = { on: true, vol: 50, movida: true, estilo: "" }; fallo = "";
  private lib: TrackLibrary | null = null; private equipo: Equipo | null = null; private montando: Promise<Equipo> | null = null; private turno = 0; private mesaAbierta = false; private reloj = 0; private readonly usos = new Set<Uso>(); private readonly oyentes = new Set<() => void>(); private v = 0;
  readonly suscribe = (f: () => void) => { this.oyentes.add(f); return () => { this.oyentes.delete(f); }; };
  readonly version = () => this.v;
  /** MUSICA_AL_ABRIR_V1 - el navegador no deja sonar nada hasta el primer toque: cualquiera vale, sea donde sea. También la despierta si el móvil la había parado. */
  private readonly despierta = (): void => { const c = this.equipo?.ctx; if (c && c.state !== "running" && (this.gustos.on || this.mesaAbierta)) void c.resume().catch(() => undefined); };
  private escucha(si: boolean): void { for (const e of ["pointerdown", "pointerup", "click", "keydown"] as const) if (si) document.addEventListener(e, this.despierta, true); else document.removeEventListener(e, this.despierta, true); }
  private avisa(): void { this.v += 1; for (const f of this.oyentes) f(); }
  get nombre(): string { return this.equipo?.s.sonando?.nombre ?? (this.gustos.on ? txt("Preparando la música…", undefined, "juego") : txt("Música", undefined, "juego")); }
  get estilos(): string[] { return this.equipo ? estilosQueHay(this.equipo.s.temas) : []; }
  cambia(x: Partial<Gustos>): void { this.gustos = { ...this.gustos, ...x }; guardaGustos(this.gustos); this.ajusta(); this.despierta(); }
  otra(): void { const estaba = this.gustos.on && this.equipo?.b.encendida; this.cambia({ on: true }); if (estaba) this.equipo?.b.otra(); }
  /** Del chat a la llamada la música sigue: solo se apaga si un momento después no queda nadie. */
  usa(uso: Uso): () => void {
    if (!this.usos.size && !this.mesaAbierta) this.gustos = leeGustos();
    this.usos.add(uso); this.ajusta();
    return () => { this.usos.delete(uso); window.setTimeout(() => this.ajusta(), 250); };
  }
  /** APRENDER_DJ_V1 - la misma mesa, a su volumen, para abrirla desde el menú o el chat. Se llama con un toque: el navegador solo deja sonar así. */
  async abreMesa(): Promise<SesionDJ> { if (!this.usos.size && !this.mesaAbierta) this.gustos = leeGustos(); this.mesaAbierta = true; try { const e = await this.monta(); void e.ctx.resume(); this.ajusta(); return e.s; } catch (x) { this.mesaAbierta = false; this.ajusta(); throw x; } }
  cierraMesa(): void { this.mesaAbierta = false; const s = this.equipo?.s; if (s) { if (s.mesa.estado.cascos) s.mesa.cascos(false); if (s.mesa.estado.graba) void s.mesa.paraCinta(); s.mesa.baja(1); if (!this.gustos.on) this.equipo!.b.para(); else if (!s.dj.activo) this.equipo!.b.encendida = false; } this.ajusta(); }
  private monta(): Promise<Equipo> {
    if (this.equipo) return Promise.resolve(this.equipo); if (this.montando) return this.montando; const turno = ++this.turno, ctx = new AudioContext(); void ctx.resume().catch(() => undefined);
    const p = this.montando = (async () => {
      const [{ SesionDJ: S }, { Banda: B }] = await Promise.all([import("../dj/sesion"), import("../dj/banda")]), sale = ctx.createGain(); sale.gain.value = 0; sale.connect(ctx.destination); const s = new S(ctx, this.lib ??= new TrackLibrary()), b = new B(s, undefined, gustoDeFondo); b.marcha(this.gustos.movida); b.estilo(this.gustos.estilo); await b.enchufa(sale); await s.refresca();
      if (turno !== this.turno) { s.cierra(); throw new Error("Ya no hace falta."); } s.suscribe(() => this.avisa()); s.mesa.suscribe(() => this.cambiaTema()); this.equipo = { ctx, sale, s, b, ultimo: -1 }; return this.equipo;
    })().catch((e: unknown) => { void ctx.close().catch(() => undefined); throw e; }).finally(() => { if (this.montando === p) this.montando = null; });
    return p;
  }
  private suena = ""; private cambiaTema(): void { const n = this.equipo?.s.sonando?.nombre ?? ""; if (n !== this.suena) { this.suena = n; this.avisa(); } }
  private ajusta(): void {
    if (!this.usos.size && !this.mesaAbierta) { window.clearInterval(this.reloj); this.reloj = 0; this.escucha(false); this.turno += 1; const e = this.equipo; this.equipo = null; this.montando = null; this.suena = ""; if (e) { e.s.cierra(); void e.ctx.close().catch(() => undefined); } return; }
    if (!this.reloj) { this.reloj = window.setInterval(() => this.mide(), 120); this.escucha(true); }
    if (!this.equipo) { this.fallo = ""; this.avisa(); void this.monta().then(() => this.ajusta(), () => { if (!this.equipo && this.usos.size) { this.fallo = txt("Este navegador no deja poner música.", undefined, "juego"); this.avisa(); } }); return; }
    const { b } = this.equipo; b.marcha(this.gustos.movida); b.estilo(this.gustos.estilo);
    // Con la mesa abierta manda quien pincha: ni se enciende ni se apaga sola.
    if (!this.mesaAbierta && this.gustos.on !== b.encendida) { if (this.gustos.on) { b.siente(NADA); b.empieza(); } else b.para(); }
    this.avisa();
  }
  private mide(): void {
    const e = this.equipo; if (!e) return; const usos = [...this.usos], llamada = usos.some((u) => u.llamada); if (!this.mesaAbierta) e.b.siente(NADA);
    // Con la app detrás solo sigue si hay una llamada. Sin voces, puede sonar un poco más.
    const quiere = this.mesaAbierta ? 1 : !this.gustos.on || usos.some((u) => u.mudo?.(llamada)) || (document.hidden && !llamada) ? 0 : volumen(this.gustos.vol, usos.some((u) => u.habla())) * (llamada ? 1 : SIN_VOZ) * DE_FONDO;
    if (quiere !== e.ultimo) { e.sale.gain.setTargetAtTime(quiere, e.ctx.currentTime, quiere < e.ultimo ? 0.08 : 0.5); e.ultimo = quiere; }
  }
}
export const musica = new MusicaFondo();
