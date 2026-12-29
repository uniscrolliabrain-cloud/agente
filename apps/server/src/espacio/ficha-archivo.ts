// FICHA_ARCHIVO_V1 - la ficha de cada archivo: la escribe la persona o la propone la IA, y al guardarla pasa a la memoria en tarjetas.
//
// Lo que propone la IA nunca entra solo: se queda como propuesta hasta que la persona la guarda. Una ficha no copia el
// archivo ni da permisos; sus tarjetas viven y se borran con él.
import { z } from "zod";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import type { RagService } from "../engine/rag.ts";
import { contrasta, estaVacia, textoDeTarjetas, TOPES, type FichaArchivo } from "../../../../packages/domain/src/ficha-archivo.ts";
import { MEDIA, partition } from "./permisos.ts";

export const FICHAS = "archivo-fichas";
export interface Propuesta { ficha: FichaArchivo; autor: string; at: string }
/** `version` 0: todavía no la ha guardado nadie, solo hay propuesta. */
export interface FichaGuardada { id: string; ficha: FichaArchivo | null; autor: string; version: number; updatedAt: string; propuesta: Propuesta | null }

const texto = (max: number) => z.string().trim().max(max), lista = z.array(texto(TOPES.palabra).min(1)).max(TOPES.lista).default([]).transform((xs) => [...new Set(xs)]);
export const fichaSchema = z.strictObject({
  resumen: texto(TOPES.resumen).default(""), tipo: texto(TOPES.tipo).default(""), etiquetas: lista, temas: lista, personas: lista, empresas: lista, fechas: lista,
  datos: z.array(z.strictObject({ nombre: texto(TOPES.palabra).min(1), valor: texto(TOPES.valor).min(1) })).max(TOPES.datos).default([]),
  tarjetas: z.array(z.strictObject({ pregunta: texto(TOPES.pregunta).min(3), respuesta: texto(TOPES.respuesta).min(1), cita: texto(TOPES.cita).optional() })).max(TOPES.tarjetas).default([]),
});
// El modelo se pasa de largo o deja huecos: se recorta y se salta lo que no vale, en vez de perder la ficha entera.
const corta = (v: unknown, n: number) => typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim().slice(0, n) : "";
const palabras = (v: unknown) => [...new Set((Array.isArray(v) ? v : []).map((x) => corta(x, TOPES.palabra)).filter(Boolean))].slice(0, TOPES.lista);
export function deModelo(raw: unknown): FichaArchivo {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>, filas = (v: unknown) => (Array.isArray(v) ? v : []).filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object");
  return { resumen: corta(o.resumen, TOPES.resumen), tipo: corta(o.tipo, TOPES.tipo), etiquetas: palabras(o.etiquetas), temas: palabras(o.temas), personas: palabras(o.personas), empresas: palabras(o.empresas), fechas: palabras(o.fechas),
    datos: filas(o.datos).map((d) => ({ nombre: corta(d.nombre, TOPES.palabra), valor: corta(d.valor, TOPES.valor) })).filter((d) => d.nombre && d.valor).slice(0, TOPES.datos),
    tarjetas: filas(o.tarjetas).map((t) => { const cita = corta(t.cita, TOPES.cita); return { pregunta: corta(t.pregunta, TOPES.pregunta), respuesta: corta(t.respuesta, TOPES.respuesta), ...(cita ? { cita } : {}) }; }).filter((t) => t.pregunta.length >= 3 && t.respuesta).slice(0, TOPES.tarjetas) };
}
export { contrasta };

export class FichasArchivo {
  constructor(private readonly db: Store | TenantScopedStore, private readonly now: () => number = Date.now) {}
  private iso() { return new Date(this.now()).toISOString(); }
  una(owner: string, clave: string) { return this.db.get<FichaGuardada>(partition(owner), FICHAS, clave); }
  todas(owner: string) { return this.db.list<FichaGuardada>(partition(owner), FICHAS, { limit: 20_000 }); }
  quita(owner: string, clave: string) { return this.db.remove(partition(owner), FICHAS, clave); }
  /** Guarda la persona. `version` es la que tenía delante: si cambió en otro sitio, se avisa. */
  async guarda(owner: string, clave: string, ficha: FichaArchivo, version: number, autor: string): Promise<FichaGuardada> {
    const next = { ficha: estaVacia(ficha) ? null : ficha, autor, version: version + 1, updatedAt: this.iso(), propuesta: null };
    const saved = version === 0 && await this.db.insertIfAbsent<FichaGuardada>(partition(owner), FICHAS, { id: clave, ...next }) || await this.db.compareAndSwap<FichaGuardada>(partition(owner), FICHAS, clave, { version }, next);
    if (!saved) throw new AppError("Esta ficha ha cambiado en otro sitio. Vuelve a abrirla.", 409);
    return saved;
  }
  /** Propone un agente: no cambia la ficha ni llega a la memoria. La última propuesta sustituye a la anterior. */
  async propone(owner: string, clave: string, ficha: FichaArchivo, autor: string): Promise<void> {
    if (estaVacia(ficha)) throw new AppError("La ficha está vacía", 422);
    const propuesta: Propuesta = { ficha, autor, at: this.iso() };
    if (!await this.db.insertIfAbsent<FichaGuardada>(partition(owner), FICHAS, { id: clave, ficha: null, autor: "", version: 0, updatedAt: propuesta.at, propuesta })) await this.db.compareAndSwap<FichaGuardada>(partition(owner), FICHAS, clave, {}, { propuesta });
  }
  async descarta(owner: string, clave: string): Promise<FichaGuardada | null> { return this.db.compareAndSwap<FichaGuardada>(partition(owner), FICHAS, clave, {}, { propuesta: null }); }
  async stamp(owner: string) { const all = await this.todas(owner); return `${all.length}|${all.reduce((n, f) => n + f.version, 0)}`; }
  /** Las de Conocimiento pasan a la memoria como una fuente aparte, al lado del archivo. Una por llamada; false si no queda. */
  async indexPending(owner: string, rag: Pick<RagService, "source" | "ingestSource" | "removeSource">): Promise<boolean> {
    for (const f of await this.todas(owner)) {
      const id = /^empresa:(.+)$/.exec(f.id)?.[1]; if (!id) continue;
      const sourceId = `ficha:${id}`, item = await this.db.get<{ title: string }>(owner, MEDIA, id), tiene = await rag.source(owner, sourceId);
      if (!item || !f.ficha) { if (tiene) { await rag.removeSource(owner, sourceId); return true; } continue; }
      const revision = `f${f.version}|${item.title}`;
      if (tiene?.revision === revision) continue;
      await rag.ingestSource(owner, { sourceId, sourceName: item.title, kind: "upload", revision }, textoDeTarjetas(item.title, f.ficha));
      return true;
    }
    return false;
  }
}
