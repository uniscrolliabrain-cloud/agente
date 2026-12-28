// ESTUDIO_V1 - proyectos guardados como archivos, con versiones, y la mediateca. Todo en el disco del motor.
import { randomBytes } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { HerramientaId, Medio, Proyecto, Quien, ResumenProyecto, TipoMedio } from "../../../../../packages/domain/src/estudio/tipos.ts";

export const ID = /^[a-f0-9]{32}$/;
export const nuevoId = () => randomBytes(16).toString("hex");
export class Negado extends Error {}
const VERSIONES = 100;
interface Marca { n: number; fecha: string; quien: Quien; que: string }
interface Guardado { id: string; herramienta: HerramientaId; nombre: string; creado: string; cambiado: string; actual: number; versiones: Marca[] }

const EXT: Record<string, { ext: string; tipo: TipoMedio }> = {
  "image/png": { ext: "png", tipo: "imagen" }, "image/jpeg": { ext: "jpg", tipo: "imagen" }, "image/webp": { ext: "webp", tipo: "imagen" },
  "video/mp4": { ext: "mp4", tipo: "video" }, "video/webm": { ext: "webm", tipo: "video" },
  "audio/wav": { ext: "wav", tipo: "sonido" }, "audio/mpeg": { ext: "mp3", tipo: "sonido" }, "audio/ogg": { ext: "ogg", tipo: "sonido" }, "audio/mp4": { ext: "m4a", tipo: "sonido" }, "audio/webm": { ext: "weba", tipo: "sonido" },
  "model/gltf-binary": { ext: "glb", tipo: "modelo" }, "text/html": { ext: "html", tipo: "pagina" }, "application/json": { ext: "json", tipo: "otro" },
};
/** Se mira el contenido: el nombre y lo que diga el móvil no bastan. */
export function mimeDe(b: Uint8Array, dicho = ""): string | null {
  const t = Buffer.from(b.buffer, b.byteOffset, Math.min(b.length, 16)).toString("latin1");
  if (t.startsWith("\x89PNG")) return "image/png";
  if (t.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (t.startsWith("glTF")) return "model/gltf-binary";
  if (t.startsWith("RIFF")) return t.slice(8, 12) === "WEBP" ? "image/webp" : t.slice(8, 12) === "WAVE" ? "audio/wav" : null;
  if (t.startsWith("OggS")) return "audio/ogg";
  if (t.startsWith("ID3") || (b[0] === 0xff && ((b[1] ?? 0) & 0xe0) === 0xe0)) return "audio/mpeg";
  if (t.slice(4, 8) === "ftyp") return dicho.startsWith("audio/") || t.slice(8, 11) === "M4A" ? "audio/mp4" : "video/mp4";
  if (t.startsWith("\x1aE\xdf\xa3")) return dicho.startsWith("audio/") ? "audio/webm" : "video/webm";
  return null;
}

export class Almacen {
  private turno = new Map<string, Promise<unknown>>();
  private lista: Medio[] | null = null;
  constructor(readonly raiz: string) {}
  /** Uno detrás de otro por proyecto: la persona y la IA no se pisan. */
  enTurno<T>(clave: string, hace: () => Promise<T>): Promise<T> {
    const sigue = (this.turno.get(clave) ?? Promise.resolve()).then(hace, hace);
    const fin = sigue.catch(() => undefined).then(() => { if (this.turno.get(clave) === fin) this.turno.delete(clave); });
    this.turno.set(clave, fin); return sigue;
  }
  private async escribe(ruta: string, texto: string) { const t = `${ruta}.${randomBytes(4).toString("hex")}.tmp`; await writeFile(t, texto, { mode: 0o600, flush: true }); await rename(t, ruta); }
  private casa(id: string) { if (!ID.test(id)) throw new Negado("Ese proyecto no existe."); return join(this.raiz, "proyectos", id); }
  private async ficha(id: string): Promise<Guardado> {
    try { return JSON.parse(await readFile(join(this.casa(id), "proyecto.json"), "utf8")) as Guardado; }
    catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") throw new Negado("Ese proyecto no existe."); throw e; }
  }
  private async junta(g: Guardado): Promise<Proyecto> {
    const datos = JSON.parse(await readFile(join(this.casa(g.id), `v${g.versiones[g.actual]!.n}.json`), "utf8")) as Proyecto["datos"];
    return { id: g.id, herramienta: g.herramienta, nombre: g.nombre, version: g.versiones[g.actual]!.n, creado: g.creado, cambiado: g.cambiado, datos, puede: { deshacer: g.actual > 0, rehacer: g.actual < g.versiones.length - 1 } };
  }
  async proyectos(): Promise<ResumenProyecto[]> {
    const nombres = await readdir(join(this.raiz, "proyectos")).catch(() => [] as string[]);
    const todos = await Promise.all(nombres.filter((n) => ID.test(n)).map((n) => this.ficha(n).catch(() => null)));
    return todos.filter((g) => g !== null).map((g) => ({ id: g.id, herramienta: g.herramienta, nombre: g.nombre, version: g.versiones[g.actual]!.n, cambiado: g.cambiado })).sort((a, b) => b.cambiado.localeCompare(a.cambiado));
  }
  async proyecto(id: string) { return this.junta(await this.ficha(id)); }
  async versiones(id: string) { const g = await this.ficha(id); return g.versiones.map((v, i) => ({ ...v, actual: i === g.actual })); }
  async crea(herramienta: HerramientaId, nombre: string, datos: unknown, quien: Quien): Promise<Proyecto> {
    const id = nuevoId(), ya = new Date().toISOString(); await mkdir(this.casa(id), { recursive: true, mode: 0o700 });
    await this.escribe(join(this.casa(id), "v1.json"), JSON.stringify(datos));
    const g: Guardado = { id, herramienta, nombre, creado: ya, cambiado: ya, actual: 0, versiones: [{ n: 1, fecha: ya, quien, que: "Empieza" }] };
    await this.escribe(join(this.casa(id), "proyecto.json"), JSON.stringify(g)); return this.junta(g);
  }
  async guarda(id: string, datos: unknown, quien: Quien, que: string): Promise<Proyecto> {
    const texto = JSON.stringify(datos); if (texto.length > 2_000_000) throw new Negado("El proyecto se ha hecho demasiado grande.");
    const g = await this.ficha(id), n = Math.max(...g.versiones.map((v) => v.n)) + 1, fuera = g.versiones.splice(g.actual + 1);
    await this.escribe(join(this.casa(id), `v${n}.json`), texto);
    g.versiones.push({ n, fecha: g.cambiado = new Date().toISOString(), quien, que: que.slice(0, 200) }); if (g.versiones.length > VERSIONES) fuera.push(g.versiones.shift()!); g.actual = g.versiones.length - 1;
    await this.escribe(join(this.casa(id), "proyecto.json"), JSON.stringify(g));
    for (const v of fuera) await rm(join(this.casa(id), `v${v.n}.json`), { force: true });
    return this.junta(g);
  }
  async mueve(id: string, paso: -1 | 1): Promise<Proyecto> {
    const g = await this.ficha(id), va = g.actual + paso;
    if (!g.versiones[va]) throw new Negado(paso < 0 ? "No hay nada más que deshacer." : "No hay nada que rehacer.");
    g.actual = va; g.cambiado = new Date().toISOString(); await this.escribe(join(this.casa(id), "proyecto.json"), JSON.stringify(g)); return this.junta(g);
  }
  async renombra(id: string, nombre: string) { const g = await this.ficha(id); g.nombre = nombre; await this.escribe(join(this.casa(id), "proyecto.json"), JSON.stringify(g)); return this.junta(g); }
  async borra(id: string) { await this.ficha(id); await rm(this.casa(id), { recursive: true }); }

  // ───────── mediateca ─────────
  private async indice(): Promise<Medio[]> {
    if (!this.lista) { try { this.lista = JSON.parse(await readFile(join(this.raiz, "mediateca.json"), "utf8")) as Medio[]; } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; this.lista = []; } }
    return this.lista;
  }
  private async apunta() { await mkdir(this.raiz, { recursive: true, mode: 0o700 }); await this.escribe(join(this.raiz, "mediateca.json"), JSON.stringify(this.lista)); }
  async medio(id: string): Promise<Medio> { const m = (await this.indice()).find((x) => x.id === id); if (!m) throw new Negado("Ese archivo no está en la mediateca."); return m; }
  ruta(m: Pick<Medio, "id" | "mime">) { return join(this.raiz, "medios", `${m.id}.${EXT[m.mime]!.ext}`); }
  async entra(que: { nombre: string; mime: string; origen: string; licencia: string; quien: Quien; segundos?: number }, de: Uint8Array | string): Promise<Medio> {
    const clase = EXT[que.mime]; if (!clase) throw new Negado("Ese tipo de archivo no se puede guardar.");
    const m: Medio = { id: nuevoId(), tipo: clase.tipo, fecha: new Date().toISOString(), bytes: 0, ...que, nombre: que.nombre.replace(/[\x00-\x1f\x7f/\\]+/g, " ").trim().slice(0, 120) || "Sin nombre" };
    await mkdir(join(this.raiz, "medios"), { recursive: true, mode: 0o700 });
    if (typeof de === "string") await copyFile(de, this.ruta(m)); else await writeFile(this.ruta(m), de, { mode: 0o600 });
    m.bytes = (await stat(this.ruta(m))).size;
    return this.enTurno("mediateca", async () => { (await this.indice()).unshift(m); await this.apunta(); return m; });
  }
  cambiaMedio(id: string, que: Partial<Pick<Medio, "nombre" | "origen" | "licencia">>) { return this.enTurno("mediateca", async () => { const m = await this.medio(id); Object.assign(m, que); await this.apunta(); return m; }); }
  /** Dónde se usa cada archivo, mirando los proyectos tal como están ahora. */
  async medios(): Promise<Medio[]> {
    const lista = await this.indice(), usos = new Map<string, { id: string; nombre: string }[]>();
    for (const p of await this.proyectos()) { const { datos } = await this.proyecto(p.id); for (const id of new Set(JSON.stringify(datos).match(/\b[a-f0-9]{32}\b/g) ?? [])) usos.set(id, [...(usos.get(id) ?? []), { id: p.id, nombre: p.nombre }]); }
    return lista.map((m) => ({ ...m, usos: usos.get(m.id) ?? [] }));
  }
  async borraMedio(id: string) {
    const m = (await this.medios()).find((x) => x.id === id); if (!m) throw new Negado("Ese archivo no está en la mediateca.");
    if (m.usos?.length) throw new Negado(`No se borra: se usa en ${m.usos.map((u) => `«${u.nombre}»`).join(", ")}.`);
    await this.enTurno("mediateca", async () => { this.lista = (await this.indice()).filter((x) => x.id !== id); await this.apunta(); }); await rm(this.ruta(m), { force: true });
  }
}
