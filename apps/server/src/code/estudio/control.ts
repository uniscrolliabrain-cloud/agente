// ESTUDIO_CONTROL_V1 - lee de agntia-gaming el plan, la mediateca, las recetas y el equipo. Solo lee: quien cambia esos archivos es el chat, con su rama y su PR.
import type { Control as Todo, HalladoControl } from "../../../../../packages/domain/src/estudio/tipos.ts";
import { Negado } from "./almacen.ts";

const RAIZ = "https://raw.githubusercontent.com/uniscrolliabrain-cloud/agntia-gaming/main/", FRESCO = 120_000;
interface Pieza { id: string; nombre: string; clase: string; familia: string; pack: string; archivo: string; licencia: string; triangulos?: number; kb?: number }
interface Baile { id: string; fuente: string; que: string; estado: string; es: string; familia: string }
const llano = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export class Control {
  private guardado = new Map<string, { hasta: number; que: Promise<unknown> }>();
  constructor(private readonly http: typeof fetch = fetch, private readonly llave: string | undefined = process.env.GH_TOKEN || process.env.GITHUB_TOKEN) {}
  private lee<T>(ruta: string): Promise<T> {
    const ya = this.guardado.get(ruta); if (ya && ya.hasta > Date.now()) return ya.que as Promise<T>;
    const que = (async () => {
      const mira = (llave?: string) => this.http(RAIZ + ruta, { redirect: "error", signal: AbortSignal.timeout(15_000), headers: llave ? { authorization: `token ${llave}` } : {} });
      // Hoy el repo es público. Si un día es privado, vale la llave de GitHub que ya tiene el puente.
      let r = await mira(); if (!r.ok && this.llave) r = await mira(this.llave); if (!r.ok) throw new Error(String(r.status)); return await r.json() as T;
    })();
    this.guardado.set(ruta, { hasta: Date.now() + FRESCO, que }); que.catch(() => this.guardado.delete(ruta)); return que;
  }
  async todo(): Promise<Todo> {
    try {
      const [plan, controles, aspectos, faltan, descargas, recetas, equipo, utensilios, piezas, movimientos] = await Promise.all(["planes/plan", "planes/controles", "planes/aspectos", "mediateca/faltan", "mediateca/descargas", "recetas/recetas", "equipo/equipo", "equipo/utensilios", "mediateca/piezas", "mediateca/movimientos"].map((x) => this.lee(x + ".json"))) as [Todo["plan"], Todo["controles"], Todo["aspectos"], Todo["faltan"], Todo["descargas"], Todo["recetas"], Todo["equipo"], Todo["utensilios"], unknown[], unknown[]];
      return { leido: new Date().toISOString(), plan, controles, aspectos, faltan, descargas, recetas, equipo, utensilios, cuantas: { piezas: piezas.length, movimientos: movimientos.length } };
    } catch { throw new Negado("No he podido leer agntia-gaming ahora mismo. Prueba en un momento."); }
  }
  async busca(que: "piezas" | "movimientos", texto: string, clase: string): Promise<{ total: number; clases: string[]; hay: HalladoControl[] }> {
    let filas: HalladoControl[];
    try {
      filas = que === "piezas" ? (await this.lee<Pieza[]>("mediateca/piezas.json")).map((p) => ({ id: p.id, nombre: p.nombre, clase: p.clase, licencia: p.licencia, donde: p.archivo, mas: [p.familia, p.triangulos ? `${p.triangulos} triángulos` : "", p.kb ? `${p.kb} KB` : ""].filter(Boolean).join(" · ") }))
        : (await this.lee<Baile[]>("mediateca/movimientos.json")).map((m) => ({ id: m.id, nombre: m.es || m.que, clase: m.familia, licencia: "", donde: m.fuente, mas: m.estado.replaceAll("-", " ") }));
    } catch { throw new Negado("No he podido leer la mediateca de agntia-gaming ahora mismo."); }
    const palabras = llano(texto).split(/\s+/).filter(Boolean), vale = filas.filter((f) => (!clase || f.clase === clase) && palabras.every((w) => llano(`${f.nombre} ${f.id} ${f.clase} ${f.mas}`).includes(w)));
    return { total: vale.length, clases: [...new Set(filas.map((f) => f.clase))].filter(Boolean).sort(), hay: vale.slice(0, 60) };
  }
}
