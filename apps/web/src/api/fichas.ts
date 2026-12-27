// FICHAS_V1 - cliente de las fichas de la empresa.
import type { Ficha, ModuloId, Valor } from "@agente/domain/fichas";
import { apiFetch } from "./client";

export type { Ficha, ModuloId, Valor };
export type Datos = Record<string, Valor | null>;
const base = (m: ModuloId) => `/api/fichas/${m}`;
export const listFichas = (m: ModuloId, signal?: AbortSignal) => apiFetch<{ dirige: boolean; items: Ficha[] }>(base(m), { signal });
export interface Aviso { modulo: ModuloId; id: string; nombre: string; aviso: string }
export const listAvisos = (signal?: AbortSignal) => apiFetch<{ hay: number; items: Aviso[] }>("/api/fichas/avisos", { signal });
export const linkPortal = (id: string) => apiFetch<{ llave: string; hasta: string; ficha: Ficha }>(`${base("portal")}/${id}/enlace`, { method: "POST" });
export const createFicha = (m: ModuloId, f: { id: string; nombre: string; estado?: string; datos: Datos }) => apiFetch<Ficha>(base(m), { method: "POST", body: f });
export const changeFicha = (m: ModuloId, f: Pick<Ficha, "id" | "version">, change: { nombre?: string; estado?: string; datos?: Datos; archivada?: boolean }) => apiFetch<Ficha>(`${base(m)}/${f.id}`, { method: "PATCH", body: { version: f.version, ...change } });
export const eraseFicha = (m: ModuloId, id: string) => apiFetch<{ ok: boolean }>(`${base(m)}/${id}`, { method: "DELETE" });
export interface Repaso { titulo: string; lineas: { texto: string; valor?: string; mira?: boolean }[]; nota: string }
export const readGestoria = (signal?: AbortSignal) => apiFetch<{ unida: boolean; donde: ModuloId[] }>("/api/gestoria", { signal });
export const askGestoria = (m: ModuloId) => apiFetch<{ repasos: Repaso[]; nota: string }>(`/api/gestoria/${m}`, { method: "POST", body: {} });
