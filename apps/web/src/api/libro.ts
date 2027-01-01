// EL_LIBRO_V1 - cliente del libro de Agntia. Leer y buscar no llama a ningún modelo.
import type { Entrada, Indice, Leida, Parte, ParteId } from "@agente/domain/libro";
import { ApiError, apiFetch, captureSession, isDemoSession } from "./client";
import { txt } from "../i18n";

const e = encodeURIComponent, root = "/api/libro";
export const abreIndice = (signal?: AbortSignal) => apiFetch<Indice>(root, { signal });
export const abreParte = (id: ParteId, grupo?: string, signal?: AbortSignal) => apiFetch<Parte>(`${root}/parte?id=${id}${grupo ? `&grupo=${e(grupo)}` : ""}`, { signal });
export const buscaLibro = (q: string, signal?: AbortSignal) => apiFetch<{ paginas: Entrada[] }>(`${root}/buscar?q=${e(q)}`, { signal });
export const abrePagina = (id: string, signal?: AbortSignal) => apiFetch<Leida>(`${root}/pagina?id=${e(id)}`, { signal });
export const abreCodigo = (ruta: string, desde: number, signal?: AbortSignal) => apiFetch<{ ruta: string; desde: number; total: number; texto: string }>(`${root}/codigo?ruta=${e(ruta)}&desde=${desde}`, { signal });
/** El ebook, para guardarlo en el teléfono y leerlo en cualquier lector. */
export async function bajaEbook(parte: ParteId | "todo"): Promise<void> {
  const { session, assertCurrent } = captureSession(); if (isDemoSession() || !session?.tenantId) throw new ApiError(403, txt("En el espacio de ejemplo no se descarga."));
  const r = await fetch(`${root}/epub?parte=${parte}`, { cache: "no-store", redirect: "error", headers: { Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId } }); assertCurrent();
  if (!r.ok) throw new ApiError(r.status, txt("No se ha podido descargar."));
  const u = URL.createObjectURL(await r.blob()), a = document.createElement("a"); a.href = u; a.download = `libro-agntia-${parte}.epub`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60_000);
}
