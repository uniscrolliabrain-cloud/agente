// MUSICA_LLAMADA_V1 - la música de fondo de El Mundo, en el chat y en las llamadas: una sola para todo, con las canciones de la casa y las que haya subido la persona. Baja sola cuando alguien habla.
import { txtDato } from "../i18n/index.ts";
import { MAQUETAS } from "../../../../packages/domain/src/dj/prueba";
import type { Encargo } from "../dj/prepara.worker";
import { TrackLibrary } from "../workspaces/world-studio-v1/live/sound";

export interface Gustos { on: boolean; /** 0 a 100. */ vol: number; cual: string; /** Con marcha o tranquila. */ movida: boolean }
export interface Tema { id: string; nombre: string }
/** Quien enseña el reproductor. Mientras haya alguno, hay música. */
export interface Uso { habla(): boolean; llamada: boolean }
const CLAVE = "agntia.llamada.musica", HZ = 24000;
/** Las subidas vienen mucho más fuertes: se dejan a la altura de las de la casa. */
const HABLANDO = 0.48, SUBIDA = 0.35, SIN_VOZ = 1.4, IGUAL = 0.08;
/** Primero las que entran con todo. */
const ORDEN = ["pop", "club", "marcha"];
export const TRANQUILAS: readonly Tema[] = MAQUETAS.flatMap((m, i) => m.aire === "calma" ? [{ id: `casa-${i}`, nombre: m.nombre }] : []);
export const MOVIDAS: readonly Tema[] = ORDEN.flatMap((aire) => MAQUETAS.flatMap((m, i) => m.aire === aire ? [{ id: `casa-${i}`, nombre: m.nombre }] : []));

export function leeGustos(): Gustos {
  const de: Gustos = { on: true, vol: 50, cual: "", movida: true };
  try {
    const x = JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Gustos>;
    return { on: typeof x.on === "boolean" ? x.on : de.on, vol: typeof x.vol === "number" && x.vol >= 0 && x.vol <= 100 ? x.vol : de.vol, cual: typeof x.cual === "string" ? x.cual : de.cual, movida: typeof x.movida === "boolean" ? x.movida : de.movida };
  } catch { return de; }
}
export function guardaGustos(g: Gustos): void { try { localStorage.setItem(CLAVE, JSON.stringify(g)); } catch { /* solo se olvida al salir */ } }
export const volumen = (vol: number, hablan: boolean): number => (vol / 100) ** 1.5 * (hablan ? HABLANDO : 1);
/** La que va detrás. Si la de ahora ya no está, la primera. */
export const siguienteDe = (temas: readonly Tema[], cual: string): Tema => temas[(temas.findIndex((t) => t.id === cual) + 1) % temas.length]!;
/** Las de baile empiezan con el bombo solo: se entra cuando ya hay música. */
const entrada = (i: number): number => { const m = MAQUETAS[i]!; return (m.aire === "club" ? 2 : m.aire === "marcha" ? 1 : 0) * 32 * 60 / m.bpm; };

/** Suena por su propio altavoz: si algo falla aquí, la llamada sigue igual. */
class Altavoz {
  private readonly ctx = new AudioContext(); private readonly sale = this.ctx.createGain();
  private vez = 0; private para: (() => void) | null = null; private obrero: Worker | null = null; private cerrado = false; private ultimo = -1;
  constructor(private readonly lib: TrackLibrary, private readonly alAcabar: () => void) { this.sale.gain.value = 0; this.sale.connect(this.ctx.destination); }
  nivel(valor: number): void { if (valor === this.ultimo || this.cerrado) return; this.sale.gain.setTargetAtTime(valor, this.ctx.currentTime, valor < this.ultimo ? 0.08 : 0.5); this.ultimo = valor; }
  calla(): void { this.vez += 1; this.obrero?.terminate(); this.obrero = null; this.para?.(); this.para = null; }
  async pon(id: string): Promise<void> {
    this.calla(); const vez = this.vez, sigue = () => vez === this.vez && !this.cerrado;
    void this.ctx.resume().catch(() => undefined);
    if (id.startsWith("casa-")) {
      const i = Number(id.slice(5)), pcm = await this.compone(i); if (!sigue()) return;
      const b = this.ctx.createBuffer(1, pcm.length, HZ), d = b.getChannelData(0); let e = 0; for (let k = 0; k < d.length; k += 1) { d[k] = pcm[k]! / 32768; e += d[k]! * d[k]!; }
      // Todas a la misma altura: las de baile vienen más fuertes que las tranquilas.
      const s = this.ctx.createBufferSource(), igual = this.ctx.createGain(); igual.gain.value = Math.min(2, IGUAL / Math.sqrt(e / d.length + 1e-9)); s.buffer = b; s.connect(igual).connect(this.sale); s.onended = () => { if (sigue()) this.alAcabar(); }; s.start(0, entrada(i));
      this.para = () => { s.onended = null; s.stop(); s.disconnect(); igual.disconnect(); };
    } else {
      const blob = await this.lib.blob(id); if (!sigue()) return; if (!blob) throw new Error(txtDato("Esa canción ya no está en este móvil."));
      const url = URL.createObjectURL(blob), audio = new Audio(url), s = this.ctx.createMediaElementSource(audio), igual = this.ctx.createGain(); igual.gain.value = SUBIDA; s.connect(igual).connect(this.sale);
      audio.onended = () => { if (sigue()) this.alAcabar(); };
      this.para = () => { audio.onended = null; audio.pause(); s.disconnect(); igual.disconnect(); URL.revokeObjectURL(url); };
      await audio.play().catch(() => { if (sigue()) throw new Error(txtDato("No he podido poner esa canción.")); });
    }
  }
  /** Las de la casa se hacen con cuentas, fuera del hilo de la pantalla: no hay nada que descargar. */
  private compone(maqueta: number): Promise<Int16Array> {
    return new Promise((ya, no) => {
      const o = this.obrero = new Worker(new URL("../dj/prepara.worker.ts", import.meta.url), { type: "module" });
      const fin = () => { o.terminate(); if (this.obrero === o) this.obrero = null; };
      o.onmessage = ({ data }: MessageEvent<{ error?: true; l: Int16Array }>) => { fin(); if (data.error) no(new Error(txtDato("No he podido poner la música."))); else ya(data.l); };
      o.onerror = () => { fin(); no(new Error(txtDato("No he podido poner la música."))); };
      o.postMessage({ id: 1, hz: HZ, escucha: false, maqueta } satisfies Encargo);
    });
  }
  cierra(): void { this.calla(); this.cerrado = true; void this.ctx.close().catch(() => undefined); }
}

class MusicaFondo {
  gustos: Gustos = { on: true, vol: 50, cual: "", movida: true }; fallo = "";
  private suyas: Tema[] = []; private lib: TrackLibrary | null = null; private altavoz: Altavoz | null = null; private reloj = 0; private sonando = ""; private readonly usos = new Set<Uso>(); private readonly oyentes = new Set<() => void>(); private v = 0;
  readonly suscribe = (f: () => void) => { this.oyentes.add(f); return () => { this.oyentes.delete(f); }; };
  readonly version = () => this.v;
  private avisa(): void { this.v += 1; for (const f of this.oyentes) f(); }
  private get lista(): readonly Tema[] { return [...(this.gustos.movida ? MOVIDAS : TRANQUILAS), ...this.suyas]; }
  get tema(): Tema { return this.lista.find((t) => t.id === this.gustos.cual) ?? this.lista[0]!; }
  cambia(x: Partial<Gustos>): void { this.gustos = { ...this.gustos, ...x }; guardaGustos(this.gustos); this.ajusta(); }
  otra(): void { this.cambia({ cual: siguienteDe(this.lista, this.tema.id).id, on: true }); }
  /** Del chat a la llamada la música sigue: solo se apaga si un momento después no queda nadie. */
  usa(uso: Uso): () => void {
    if (!this.usos.size) this.gustos = leeGustos();
    this.usos.add(uso); this.ajusta();
    return () => { this.usos.delete(uso); window.setTimeout(() => this.ajusta(), 250); };
  }
  private ajusta(): void {
    if (!this.usos.size) { window.clearInterval(this.reloj); this.altavoz?.cierra(); this.altavoz = null; this.sonando = ""; return; }
    if (!this.altavoz) {
      this.lib ??= new TrackLibrary();
      try { this.altavoz = new Altavoz(this.lib, () => this.otra()); } catch { this.fallo = txtDato("Este navegador no deja poner música."); this.avisa(); return; }
      void this.lib.list().then((t) => { this.suyas = t.map(({ id, nombre }) => ({ id, nombre })); this.ajusta(); }, () => undefined);
      this.reloj = window.setInterval(() => this.mide(), 120);
    }
    const quiere = this.gustos.on ? this.tema.id : "";
    if (quiere !== this.sonando) { this.sonando = quiere; this.fallo = ""; if (quiere) this.altavoz.pon(quiere).catch((e: unknown) => { if (this.sonando !== quiere) return; this.fallo = e instanceof Error ? e.message : txtDato("No he podido poner la música."); this.avisa(); }); else this.altavoz.calla(); }
    this.avisa();
  }
  private mide(): void {
    const usos = [...this.usos], llamada = usos.some((u) => u.llamada);
    // Con la app detrás solo sigue si hay una llamada. Sin voces, puede sonar un poco más.
    this.altavoz?.nivel(!this.gustos.on || (document.hidden && !llamada) ? 0 : volumen(this.gustos.vol, usos.some((u) => u.habla())) * (llamada ? 1 : SIN_VOZ));
  }
}
export const musica = new MusicaFondo();
