// MUSICA_LLAMADA_V1 - la música bajita de las llamadas: pone las canciones tranquilas de la casa y las que haya subido la persona, y baja sola cuando alguien habla.
import { MAQUETAS } from "../../../../packages/domain/src/dj/prueba";
import type { Encargo } from "../dj/prepara.worker";
import { TrackLibrary } from "../workspaces/world-studio-v1/live/sound";

export interface Gustos { on: boolean; /** 0 a 100. */ vol: number; cual: string }
export interface Tema { id: string; nombre: string }
const CLAVE = "agntia.llamada.musica", HZ = 24000;
/** Las subidas vienen mucho más fuertes que las de la casa: se igualan. */
const HABLANDO = 0.48, SUBIDA = 0.35;
export const DE_CASA: readonly Tema[] = MAQUETAS.flatMap((m, i) => m.aire === "calma" ? [{ id: `casa-${i}`, nombre: m.nombre }] : []);

export function leeGustos(): Gustos {
  const de: Gustos = { on: true, vol: 50, cual: DE_CASA[0]!.id };
  try {
    const x = JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Gustos>;
    return { on: typeof x.on === "boolean" ? x.on : de.on, vol: typeof x.vol === "number" && x.vol >= 0 && x.vol <= 100 ? x.vol : de.vol, cual: typeof x.cual === "string" ? x.cual : de.cual };
  } catch { return de; }
}
export function guardaGustos(g: Gustos): void { try { localStorage.setItem(CLAVE, JSON.stringify(g)); } catch { /* solo se olvida al salir */ } }
export const volumen = (vol: number, hablan: boolean): number => (vol / 100) ** 1.5 * (hablan ? HABLANDO : 1);
/** La que va detrás. Si la de ahora ya no está, la primera. */
export const siguienteDe = (temas: readonly Tema[], cual: string): Tema => temas[(temas.findIndex((t) => t.id === cual) + 1) % temas.length]!;

/** Suena por su propio altavoz: si algo falla aquí, la llamada sigue igual. */
export class MusicaFondo {
  private readonly ctx = new AudioContext(); private readonly sale = this.ctx.createGain(); private readonly lib = new TrackLibrary();
  private vez = 0; private para: (() => void) | null = null; private obrero: Worker | null = null; private cerrada = false; private ultimo = -1;
  constructor(private readonly alAcabar: () => void) { this.sale.gain.value = 0; this.sale.connect(this.ctx.destination); }
  async temas(): Promise<Tema[]> { return [...DE_CASA, ...(await this.lib.list().catch(() => [])).map(({ id, nombre }) => ({ id, nombre }))]; }
  nivel(valor: number): void { if (valor === this.ultimo || this.cerrada) return; this.sale.gain.setTargetAtTime(valor, this.ctx.currentTime, valor < this.ultimo ? 0.08 : 0.5); this.ultimo = valor; }
  calla(): void { this.vez += 1; this.obrero?.terminate(); this.obrero = null; this.para?.(); this.para = null; }
  async pon(id: string): Promise<void> {
    this.calla(); const vez = this.vez, sigue = () => vez === this.vez && !this.cerrada;
    void this.ctx.resume().catch(() => undefined);
    if (id.startsWith("casa-")) {
      const pcm = await this.compone(Number(id.slice(5))); if (!sigue()) return;
      const b = this.ctx.createBuffer(1, pcm.length, HZ), d = b.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = pcm[i]! / 32768;
      const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.sale); s.onended = () => { if (sigue()) this.alAcabar(); }; s.start();
      this.para = () => { s.onended = null; s.stop(); s.disconnect(); };
    } else {
      const blob = await this.lib.blob(id); if (!sigue()) return; if (!blob) throw new Error("Esa canción ya no está en este móvil.");
      const url = URL.createObjectURL(blob), audio = new Audio(url), s = this.ctx.createMediaElementSource(audio), igual = this.ctx.createGain(); igual.gain.value = SUBIDA; s.connect(igual).connect(this.sale);
      audio.onended = () => { if (sigue()) this.alAcabar(); };
      this.para = () => { audio.onended = null; audio.pause(); s.disconnect(); igual.disconnect(); URL.revokeObjectURL(url); };
      await audio.play().catch(() => { if (sigue()) throw new Error("No he podido poner esa canción."); });
    }
  }
  /** Las de la casa se hacen con cuentas, fuera del hilo de la pantalla: no hay nada que descargar. */
  private compone(maqueta: number): Promise<Int16Array> {
    return new Promise((ya, no) => {
      const o = this.obrero = new Worker(new URL("../dj/prepara.worker.ts", import.meta.url), { type: "module" });
      const fin = () => { o.terminate(); if (this.obrero === o) this.obrero = null; };
      o.onmessage = ({ data }: MessageEvent<{ error?: true; l: Int16Array }>) => { fin(); if (data.error) no(new Error("No he podido poner la música.")); else ya(data.l); };
      o.onerror = () => { fin(); no(new Error("No he podido poner la música.")); };
      o.postMessage({ id: 1, hz: HZ, escucha: false, maqueta } satisfies Encargo);
    });
  }
  cierra(): void { this.calla(); this.cerrada = true; void this.ctx.close().catch(() => undefined); }
}
