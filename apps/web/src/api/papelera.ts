// Cliente de la papelera de la mediateca y de los archivos de la empresa.
import { apiFetch } from "./client";
import { txt } from "../i18n";

export interface Tirado { id: string; nombre: string; mimeType: string; size: number; at: string }
const en = (id: string) => `/api/papelera/${encodeURIComponent(id)}`;
export const listaPapelera = (signal?: AbortSignal) => apiFetch<{ items: Tirado[] }>("/api/papelera", { signal });
export const tiraArchivo = (id: string) => apiFetch(en(id), { method: "PUT" });
export const recuperaArchivo = (id: string) => apiFetch(`${en(id)}/recuperar`, { method: "POST" });
export const borraArchivo = (id: string) => apiFetch(en(id), { method: "DELETE" });
/** Borra para siempre todo lo que hay en la papelera. Devuelve cuántos archivos ha borrado. */
export const vaciarPapelera = () => apiFetch<{ borrados: number }>("/api/papelera", { method: "DELETE" });
/** Lo que se dice antes de tirar algo. */
export const AVISO_PAPELERA = txt("Va a la papelera. Desde ahí puedes recuperarlo. Mientras tanto deja de verse, también en los chats, y tus agentes no lo leen.");
