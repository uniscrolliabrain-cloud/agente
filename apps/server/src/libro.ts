// EL_LIBRO_V1 - abre el libro que se hizo al publicar, decide qué páginas ve cada persona y lee el código que el libro nombra.
import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { Buscador, type Libro, type PaginaLibro } from "../../../packages/domain/src/libro.ts";

export interface Abierto { libro: Libro; porId: Map<string, PaginaLibro>; buscador: Buscador }
export class LibroDeAgntia {
  private abierto: Promise<Abierto | null> | null = null;
  constructor(private readonly archivo = resolve(process.env.LIBRO_ARCHIVO ?? "dist/libro/libro.json"), private readonly raiz = process.cwd()) {}
  /** Se abre la primera vez que alguien lo pide y se queda abierto. Si no está, se vuelve a mirar en la siguiente. */
  async abre(): Promise<Abierto | null> {
    this.abierto ??= readFile(this.archivo, "utf8").then((t) => { const libro = JSON.parse(t) as Libro; return { libro, porId: new Map(libro.paginas.map((p) => [p.id, p])), buscador: new Buscador(libro.paginas) }; }, () => null);
    const a = await this.abierto; if (!a) this.abierto = null; return a;
  }
  /** Unas líneas de un archivo del programa. Solo de los que el libro nombra: ni claves, ni rutas de fuera. */
  async lineas(ruta: string, desde = 1, cuantas = 160): Promise<{ ruta: string; desde: number; total: number; texto: string } | null> {
    const a = await this.abre(); if (!a?.libro.archivos.includes(ruta)) return null;
    const sitio = resolve(this.raiz, ruta); if (!sitio.startsWith(resolve(this.raiz) + sep)) return null;
    const todo = (await readFile(sitio, "utf8").catch(() => null))?.split("\n"); if (!todo) return null;
    const d = Math.max(1, Math.min(Math.trunc(desde), todo.length)); return { ruta, desde: d, total: todo.length, texto: todo.slice(d - 1, d - 1 + cuantas).join("\n") };
  }
  /** Dónde aparece un texto tal cual en el programa. */
  async rastrea(texto: string, carpeta = "", signal?: AbortSignal): Promise<{ ruta: string; linea: number; dice: string }[]> {
    const a = await this.abre(), out: { ruta: string; linea: number; dice: string }[] = [], busca = texto.toLowerCase(); if (!a) return out;
    for (const ruta of a.libro.archivos.filter((f) => f.startsWith(carpeta))) {
      signal?.throwIfAborted(); const t = await readFile(resolve(this.raiz, ruta), "utf8").catch(() => ""); if (!t.toLowerCase().includes(busca)) continue;
      let n = 0; for (const [i, l] of t.split("\n").entries()) if (l.toLowerCase().includes(busca)) { out.push({ ruta, linea: i + 1, dice: l.trim().slice(0, 220) }); if (++n === 4) break; }
      if (out.length >= 40) break;
    }
    return out;
  }
}
export const visible = (funda: boolean) => (p: PaginaLibro) => funda || !p.interna;
