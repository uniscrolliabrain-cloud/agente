// PATRIMONIO_V1 - contrato de ramas y propuestas de cambio del patrimonio. Lo sirve el servidor; aquí solo se lee y se comprueba. Guía: docs/manual/PATRIMONIO.md.
import { ApiError, apiFetch } from "./client";
import { txt } from "../i18n";

export interface Rama { nombre: string; principal: boolean; cambios: number }
export type EstadoPropuesta = "esperando" | "fusionada" | "cambios_pedidos" | "rechazada" | "incierta";
export interface ResumenPropuesta { id: string; titulo: string; origen: string; destino: string; autor: string; creadaAt: string; estado: EstadoPropuesta }
export interface EstadoPatrimonio { ramas: Rama[]; propuestas: ResumenPropuesta[] }
export interface CambioArchivo { ruta: string; mas: number; menos: number }
/** Lo dice el kernel. La pantalla no calcula ni supone ninguna. */
export interface Comprobacion { id: "identidad" | "permiso" | "procedencia" | "firma"; estado: "ok" | "espera" | "falla"; detalle: string }
export interface Propuesta extends ResumenPropuesta {
  /** Se devuelve al decidir: si la propuesta cambió mientras tanto, el servidor responde 409. */
  revision: number;
  archivos: CambioArchivo[]; versionesNuevas: number; relaciones: number;
  revisada: { quien: string; at: string; texto: string; aprobada: boolean } | null;
  comprobaciones: Comprobacion[];
  puede: { aprobar: boolean; pedirCambios: boolean };
  /** Lo que ha cambiado aquí y también en su sitio: la persona elige qué queda. */
  choques?: { clave: string; nombre: string; elegida: "nuestra" | "suya" | null }[];
  /** Lo que no se ha podido guardar en su sitio. */
  fallos?: unknown[];
}

const esObjeto = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const ESTADOS: readonly string[] = ["esperando", "fusionada", "cambios_pedidos", "rechazada", "incierta"], COMPROBACIONES: readonly string[] = ["identidad", "permiso", "procedencia", "firma"];
const textos = (v: Record<string, unknown>, ...claves: string[]) => claves.every((k) => typeof v[k] === "string"), numeros = (v: Record<string, unknown>, ...claves: string[]) => claves.every((k) => Number.isSafeInteger(v[k]) && (v[k] as number) >= 0);
const esResumen = (v: unknown): v is ResumenPropuesta => esObjeto(v) && textos(v, "id", "titulo", "origen", "destino", "autor", "creadaAt") && ESTADOS.includes(v.estado as string);

export const esEstado = (v: unknown): v is EstadoPatrimonio => esObjeto(v) && Array.isArray(v.ramas) && v.ramas.every((r) => esObjeto(r) && textos(r, "nombre") && typeof r.principal === "boolean" && numeros(r, "cambios")) && Array.isArray(v.propuestas) && v.propuestas.every(esResumen);
export const esPropuesta = (v: unknown): v is Propuesta => esResumen(v) && esObjeto(v) && numeros(v, "revision", "versionesNuevas", "relaciones")
  && Array.isArray(v.archivos) && v.archivos.every((a) => esObjeto(a) && textos(a, "ruta") && numeros(a, "mas", "menos"))
  && (v.revisada === null || (esObjeto(v.revisada) && textos(v.revisada, "quien", "at", "texto") && typeof v.revisada.aprobada === "boolean"))
  && Array.isArray(v.comprobaciones) && v.comprobaciones.every((c) => esObjeto(c) && COMPROBACIONES.includes(c.id as string) && ["ok", "espera", "falla"].includes(c.estado as string) && textos(c, "detalle"))
  && esObjeto(v.puede) && typeof v.puede.aprobar === "boolean" && typeof v.puede.pedirCambios === "boolean";
const segura = (v: unknown): Propuesta => { if (!esPropuesta(v)) throw new Error(txt("La propuesta ha llegado incompleta. No se puede decidir sobre ella.")); return v; };

/** `null`: el servidor todavía no tiene esta parte. No es un fallo ni una lista vacía. */
export async function leerPatrimonio(signal?: AbortSignal): Promise<EstadoPatrimonio | null> {
  try { const v = await apiFetch<unknown>("/api/patrimonio", { signal }); if (!esEstado(v)) throw new Error(txt("Las versiones han llegado incompletas.")); return v; }
  catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; }
}
const ruta = (id: string) => `/api/patrimonio/propuestas/${encodeURIComponent(id)}`;
export const leerPropuesta = async (id: string, signal?: AbortSignal) => segura(await apiFetch<unknown>(ruta(id), { signal }));
const hace = async (que: string, datos: object) => segura(await apiFetch<unknown>(`/api/patrimonio/hacer/${que}`, { method: "POST", body: datos }));
export const elegirEnChoque = (id: string, clave: string, queda: "nuestra" | "suya") => hace("resolver", { id, elige: { [clave]: queda } });
export const rechazarPropuesta = (id: string) => hace("descartar", { id });
/** Manda la decisión de la persona. Quien autoriza y une es el kernel: vale el estado que devuelva. */
export const decidirPropuesta = async (p: Propuesta, decision: "aprobar" | "pedir_cambios", motivo = "") => segura(await apiFetch<unknown>(`${ruta(p.id)}/decision`, { method: "POST", body: { decision, revision: p.revision, ...(motivo ? { motivo } : {}) } }));
