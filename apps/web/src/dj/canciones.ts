// MESA_DJ_V1 - la biblioteca de la mesa. Es la misma música que ya guarda el juego en este móvil, con su ficha al lado.
import { txt } from "../i18n";
import type { Analisis, Ondas } from "../../../../packages/domain/src/dj/analiza";
import { MAQUETAS } from "../../../../packages/domain/src/dj/prueba";
import { leeClips, sonidoDe, type Clip } from "../api/clips";
import type { TrackLibrary } from "../workspaces/world-studio-v1/live/sound";
import { sugiere } from "./banda";
import type { Cancion } from "./motor";
import type { Encargo } from "./prepara.worker";

export const SITIOS = ["Prado", "Lago", "Bosque", "Isla", "Campus", "Noche", "Aventura", "Fiesta", "Chill out"] as const;
export interface Ficha { nombre: string; artista: string; estilo: string; sitios: string[]; /** De quién es, para saber dónde puede sonar. */ licencia: "mia" | "comercial" | "ia" | "sin-mirar"; enlace: string; analisis: Analisis; ondas: Ondas; puntos: (number | null)[] }
export interface Tema { id: string; casa: boolean; /** CLIPS_V1 - está en el servidor, no en este móvil. */ nube?: true; estilo?: string; ficha: Ficha | null; nombre: string; sitios: readonly string[]; energia: number }
interface Vuelta { id: number; error?: true; l: Int16Array; r: Int16Array; analisis: Analisis | null; ondas: Ondas | null }

/** Título y artista, si el MP3 los trae escritos por dentro. */
export function etiquetas(b: Uint8Array): { nombre?: string; artista?: string } {
  if (b.length < 20 || b[0] !== 0x49 || b[1] !== 0x44 || b[2] !== 0x33) return {}; const v = b[3]!, siete = (i: number) => (b[i]! << 21) | (b[i + 1]! << 14) | (b[i + 2]! << 7) | b[i + 3]!, ocho = (i: number) => ((b[i]! << 24) | (b[i + 1]! << 16) | (b[i + 2]! << 8) | b[i + 3]!) >>> 0, fin = Math.min(b.length, 10 + siete(6)), sale: { nombre?: string; artista?: string } = {}; if (v < 3) return {};
  for (let i = 10; i + 10 < fin;) { const id = String.fromCharCode(b[i]!, b[i + 1]!, b[i + 2]!, b[i + 3]!), n = v === 4 ? siete(i + 4) : ocho(i + 4); if (!/^[A-Z0-9]{4}$/.test(id) || !n || i + 10 + n > fin) break; if (id === "TIT2" || id === "TPE1") { const c = b[i + 10]!, t = new TextDecoder(c === 0 ? "windows-1252" : c === 3 ? "utf-8" : c === 2 ? "utf-16be" : "utf-16").decode(b.subarray(i + 11, i + 10 + n)).replace(/\0.*$/s, "").trim().slice(0, 60); if (t) sale[id === "TIT2" ? "nombre" : "artista"] = t; } i += 10 + n; } return sale;
}
export class Canciones {
  private obrero: Worker | null = null; private n = 0; private espera = new Map<number, (v: Vuelta) => void>(); private casa = new Map<string, Ficha>();
  private nube = new Map<string, Clip>(); private bajados = new Map<string, Promise<File>>(); private mirado = -Infinity; private mirando: Promise<void> | null = null;
  constructor(private readonly lib: TrackLibrary, private readonly ctx: AudioContext) {}
  private prepara(m: Omit<Encargo, "id"> & ({ l: Float32Array; r: Float32Array } | { maqueta: number })): Promise<Vuelta> {
    if (!this.obrero) { this.obrero = new Worker(new URL("./prepara.worker.ts", import.meta.url), { type: "module" }); this.obrero.onmessage = (e: MessageEvent<Vuelta>) => { this.espera.get(e.data.id)?.(e.data); this.espera.delete(e.data.id); }; this.obrero.onerror = () => { for (const [id, f] of this.espera) f({ id, error: true } as Vuelta); this.espera.clear(); this.obrero?.terminate(); this.obrero = null; }; }
    const id = ++this.n, van = "l" in m ? (m.l === m.r ? [m.l.buffer] : [m.l.buffer, m.r.buffer]) : []; return new Promise((ya, no) => { this.espera.set(id, (v) => v.error ? no(new Error(txt("No he podido preparar esa canción."))) : ya(v)); this.obrero!.postMessage({ ...m, id }, van as Transferable[]); });
  }
  /** Lo del servidor, mirado como mucho una vez por minuto. Sin conexión se sigue con lo que ya se sabía. */
  private async delServidor(): Promise<Tema[]> {
    // Si ya se está mirando, se espera a la misma respuesta: si no, el primero en llegar creería que no hay nada. Si falla, se vuelve a probar en diez segundos.
    if (performance.now() - this.mirado > 60_000) { this.mirado = performance.now(); this.mirando = leeClips().then(({ clips }) => { const hay = new Set(clips.map((c) => c.id)); for (const id of [...this.nube.keys()]) if (!hay.has(id)) this.olvida(id); for (const c of clips) this.conoce(c); }, () => { this.mirado = performance.now() - 50_000; }).finally(() => { this.mirando = null; }); }
    await this.mirando;
    return [...this.nube.values()].filter((c) => c.cancion).map((c) => { const id = `nube-${c.id}`, ficha = this.casa.get(id) ?? null; return { id, casa: false, nube: true as const, estilo: c.estilo, ficha, nombre: c.nombre, sitios: ficha?.sitios ?? [], energia: ficha?.analisis.energia ?? 5 }; });
  }
  /** Un clip que se acaba de ver o cambiar. Si ahora suena distinto, se vuelve a bajar. Devuelve su nombre en la mesa. */
  conoce(c: Clip): string { const id = `nube-${c.id}`, antes = this.nube.get(c.id); if (antes && antes.limpio !== c.limpio) { this.bajados.delete(c.id); this.casa.delete(id); } const f = this.casa.get(id); if (f && antes && antes.estilo !== c.estilo) this.casa.set(id, { ...f, estilo: c.estilo }); this.nube.set(c.id, c); return id; }
  olvida(id: string) { this.nube.delete(id); this.bajados.delete(id); this.casa.delete(`nube-${id}`); }
  sonido(c: Clip): Promise<File> { this.conoce(c); let f = this.bajados.get(c.id); if (!f) { f = sonidoDe(c); this.bajados.set(c.id, f); f.catch(() => this.bajados.delete(c.id)); if (this.bajados.size > 12) this.bajados.delete(this.bajados.keys().next().value!); } return f; }
  async lista(): Promise<Tema[]> { return [...await this.delServidor(), ...(await this.lib.fichas<Ficha>()).map(({ info, ficha }) => ({ id: info.id, casa: false, ficha, nombre: ficha?.nombre ?? info.nombre, sitios: ficha?.sitios ?? [], energia: ficha?.analisis.energia ?? 5 })), ...MAQUETAS.map((m, i) => ({ id: `casa-${i}`, casa: true, ficha: this.casa.get(`casa-${i}`) ?? null, nombre: m.nombre, sitios: this.casa.get(`casa-${i}`)?.sitios ?? m.sitios, energia: m.energia }))]; }
  /** Sube un archivo y le hace la ficha. */
  async sube(f: File, sabe: Partial<Ficha> = {}): Promise<string> { const info = await this.lib.add(f); try { const { ficha } = await this.abre(info.id); if (Object.keys(sabe).length) await this.guarda(info.id, { ...ficha, ...sabe }); } catch (e) { await this.lib.remove(info.id); throw e; } return info.id; }
  borra(id: string) { return this.lib.remove(id); }
  async guarda(id: string, ficha: Ficha) { if (id.startsWith("casa-") || id.startsWith("nube-")) this.casa.set(id, ficha); else await this.lib.apunta(id, ficha); }
  /** La canción lista para el plato. La primera vez la escucha entera y apunta su ficha. */
  async abre(id: string): Promise<{ cancion: Cancion; ficha: Ficha; l: Int16Array; r: Int16Array }> {
    const hz = this.ctx.sampleRate; let ficha: Ficha | null, v: Vuelta;
    if (id.startsWith("casa-")) { const i = Number(id.slice(5)), m = MAQUETAS[i]!; ficha = this.casa.get(id) ?? null; v = await this.prepara({ hz, escucha: !ficha, maqueta: i }); ficha ??= { nombre: m.nombre, artista: m.artista, estilo: m.aire === "calma" ? "Ambiente" : m.aire === "marcha" ? "Tambores" : m.aire === "pop" ? "Pop" : "House", sitios: [...m.sitios], licencia: "mia", enlace: "", analisis: v.analisis!, ondas: v.ondas!, puntos: [] }; }
    else {
      const clip = id.startsWith("nube-") ? this.nube.get(id.slice(5)) : undefined, blob = clip ? await this.sonido(clip) : await this.lib.blob(id); if (!blob) throw new Error(txt("Esa canción ya no está en este móvil.")); const datos = await blob.arrayBuffer(), dice = etiquetas(new Uint8Array(datos, 0, Math.min(datos.byteLength, 262_144))); let audio: AudioBuffer; try { audio = await this.ctx.decodeAudioData(datos); } catch { throw new Error(txt("Este móvil no sabe abrir ese archivo. Prueba con MP3, M4A o WAV.")); }
      if (audio.duration > 15 * 60) throw new Error(txt("Es muy larga para el móvil: hasta 15 minutos.")); if (audio.duration < 5) throw new Error(txt("Es demasiado corta para mezclarla."));
      const guardada = clip ? { ficha: this.casa.get(id) ?? null, info: { nombre: clip.nombre } } : (await this.lib.fichas<Ficha>()).find((x) => x.info.id === id); ficha = guardada?.ficha ?? null; const l = audio.getChannelData(0).slice(), r = audio.numberOfChannels > 1 ? audio.getChannelData(1).slice() : l; v = await this.prepara({ hz, escucha: !ficha, l, r });
      ficha ??= { nombre: (clip ? undefined : dice.nombre) ?? guardada?.info.nombre ?? txt("Sin nombre"), artista: dice.artista ?? "", estilo: clip?.estilo ?? "", sitios: sugiere(v.analisis!), licencia: "sin-mirar", enlace: "", analisis: v.analisis!, ondas: v.ondas!, puntos: [] };
    }
    if (v.analisis) await this.guarda(id, ficha); return { ficha, l: v.l, r: v.r, cancion: { id, nombre: ficha.nombre, artista: ficha.artista, analisis: ficha.analisis, puntos: ficha.puntos } };
  }
  cierra() { this.obrero?.terminate(); this.obrero = null; }
}
