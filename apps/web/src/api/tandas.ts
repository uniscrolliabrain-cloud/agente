// TALLER_V1 - contrato de las siete versiones de un archivo: una por agente, con su nota. El servidor manda; aquí se lee y se comprueba. Guía: docs/manual/PATRIMONIO.md.
import { ApiError, apiFetch } from "./client";
import { txt } from "../i18n";

export interface Criterio { nombre: string; nota: number }
export interface VersionAgente {
  agente: string; rama: string; estado: "trabajando" | "lista" | "fallo";
  /** De 0 a 10. `null`: nadie la ha puntuado, y sin nota no pasa. */
  nota: number | null; criterios: Criterio[]; juicio: string;
  /** Texto de cada parte del archivo, por identificador. */
  textos: Record<string, string>;
}
/** `vueltas`: cuántas veces puede repetir quien no llega a la nota. */
export interface Flujo { minima: number; vueltas: number; sops: Record<string, string[]> }
export interface Tanda {
  id: string; revision: number; archivo: string; partes: { id: string; titulo: string; original: string }[];
  versiones: VersionAgente[]; flujo: Flujo; sops: { id: string; nombre: string }[]; puede: { montar: boolean; cambiarFlujo: boolean };
}
const esObjeto = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const texto = (v: unknown): v is string => typeof v === "string", esNota = (v: unknown): v is number => typeof v === "number" && v >= 0 && v <= 10;
const lista = (v: unknown, vale: (x: unknown) => boolean) => Array.isArray(v) && v.every(vale);
export const esTanda = (v: unknown): v is Tanda => esObjeto(v) && texto(v.id) && Number.isSafeInteger(v.revision) && texto(v.archivo)
  && lista(v.partes, (p) => esObjeto(p) && texto(p.id) && texto(p.titulo) && texto(p.original))
  && lista(v.versiones, (x) => esObjeto(x) && texto(x.agente) && texto(x.rama) && ["trabajando", "lista", "fallo"].includes(x.estado as string) && (x.nota === null || esNota(x.nota)) && texto(x.juicio) && esObjeto(x.textos) && Object.values(x.textos).every(texto) && lista(x.criterios, (c) => esObjeto(c) && texto(c.nombre) && esNota(c.nota)))
  && lista(v.sops, (s) => esObjeto(s) && texto(s.id) && texto(s.nombre))
  && esObjeto(v.flujo) && esNota(v.flujo.minima) && Number.isSafeInteger(v.flujo.vueltas) && esObjeto(v.flujo.sops) && Object.values(v.flujo.sops).every((s) => lista(s, texto))
  && esObjeto(v.puede) && typeof v.puede.montar === "boolean" && typeof v.puede.cambiarFlujo === "boolean";
const segura = (v: unknown): Tanda => { if (!esTanda(v)) throw new Error(txt("Las versiones han llegado incompletas.")); return v; };

const raiz = "/api/patrimonio/tandas", una = (id: string) => `${raiz}/${encodeURIComponent(id)}`;
/** «sin_conectar»: el servidor aún no tiene esta parte. `null`: este archivo todavía no tiene versiones. */
export async function leerTanda(archivo: string, signal?: AbortSignal): Promise<Tanda | null | "sin_conectar"> {
  try { const v = await apiFetch<unknown>(`${raiz}?archivo=${encodeURIComponent(archivo)}`, { signal }); return esObjeto(v) && v.tanda === null ? null : segura(esObjeto(v) ? v.tanda : v); }
  catch (e) { if (e instanceof ApiError && e.status === 404) return "sin_conectar"; throw e; }
}
/** Encarga las versiones. Gasta: solo se llama cuando la persona lo confirma. */
export const pedirTanda = async (archivo: string, agentes: readonly string[]) => segura(await apiFetch<unknown>(raiz, { method: "POST", body: { archivo, agentes } }));
export const guardarFlujo = async (t: Tanda, flujo: Flujo) => segura(await apiFetch<unknown>(`${una(t.id)}/flujo`, { method: "PUT", body: { revision: t.revision, flujo } }));
/** Lo montado no se guarda en el archivo: nace como propuesta de cambio, que firma el kernel. */
export async function llevarAPropuesta(t: Tanda, elegidas: Record<string, string>): Promise<string> {
  const v = await apiFetch<unknown>(`${una(t.id)}/montaje`, { method: "POST", body: { revision: t.revision, elegidas } });
  if (!esObjeto(v) || !texto(v.propuesta)) throw new Error(txt("No sé si se ha creado la propuesta. Míralo en el historial antes de repetir.")); return v.propuesta;
}
