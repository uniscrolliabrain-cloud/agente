// ARCHIVOS_V1 - permisos de los agentes sobre los archivos, fichas y preguntas a Neo. Guía: docs/manual/PATRIMONIO.md.
import type { ChatAgent } from "../../../../packages/domain/src/agent-timeline";
import type { FichaArchivo } from "../../../../packages/domain/src/ficha-archivo";
import type { Operacion, Quien, Regla, Valor } from "../../../../packages/domain/src/permisos-agentes";
import { apiFetch } from "./client";

export interface PedidoPermiso { id: string; agente: ChatAgent; op: Operacion | "persona"; clave: string; nombre: string; /** Con `persona`: lo que haría en tu nombre. */ que?: string; at: string }
export interface EstadoPermisos { reglas: Regla[]; pedidos: PedidoPermiso[]; camino?: { en: string; nombre: string }[]; carpeta?: boolean; ajeno?: boolean }
export interface FichaVista { nombre: string; mio: boolean; ficha: FichaArchivo | null; autor: string; version: number; updatedAt: string | null; propuesta: { ficha: FichaArchivo; autor: string; at: string } | null }
export type FichaEnLista = Omit<FichaVista, "mio"> & { clave: string; at: string };
export interface RespuestaNeo { respuesta: string; fuentes: { clave: string; nombre: string; dice: string }[] }

const root = "/api/archivos", manda = <T>(method: string, path: string, body: unknown, signal?: AbortSignal) => apiFetch<T>(`${root}${path}`, { method, body, signal });
const de = (clave: string) => `/fichas/${encodeURIComponent(clave)}`;
export const leePermisos = (en: string | null, signal?: AbortSignal) => apiFetch<EstadoPermisos>(`${root}/permisos${en ? `?en=${encodeURIComponent(en)}` : ""}`, { signal });
export const ponPermiso = (en: string, quien: Quien, permisos: Partial<Record<Operacion, Valor | null>>, hasta?: string | null) => manda<{ reglas: Regla[] }>("PUT", "/permisos", { en, quien, permisos, ...(hasta === undefined ? {} : { hasta }) });
export const contestaPedido = (id: string, vale: boolean) => manda<{ pedidos: PedidoPermiso[] }>("POST", `/permisos/pedidos/${id}`, { vale });
export const leeFichas = (signal?: AbortSignal) => apiFetch<{ items: FichaEnLista[] }>(`${root}/fichas`, { signal });
export const leeFicha = (clave: string, signal?: AbortSignal) => apiFetch<FichaVista>(root + de(clave), { signal });
export const guardaFicha = (clave: string, version: number, ficha: FichaArchivo) => manda<FichaVista>("PUT", de(clave), { version, ficha });
export const descartaPropuesta = (clave: string) => manda<FichaVista>("DELETE", `${de(clave)}/propuesta`, {});
/** Escribe un borrador con IA. No guarda nada y gasta: solo al pulsar. */
export const escribeFicha = (clave: string, apunte: string, ficha: FichaArchivo | null, signal?: AbortSignal) => manda<{ ficha: FichaArchivo; quitado: number; corto: boolean }>("POST", `${de(clave)}/escribir`, { apunte, ficha }, signal);
export const preguntaNeo = (pregunta: string, signal?: AbortSignal) => manda<RespuestaNeo>("POST", "/preguntar", { pregunta }, signal);
