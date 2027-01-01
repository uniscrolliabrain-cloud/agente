// Habla con el servidor de Agntia Render: proyectos 3D, cambios, piezas y permisos. Nada de esto llama a una IA.
import { txt } from "../i18n";
import type { Cambio3D, Encargo3D, Nivel, Permisos3D, Portada3D, Vista3D } from "@agente/domain/render";
import { ApiError, apiFetch, captureSession } from "./client";

const root = "/api/render", con = (method: string, body: unknown = {}) => ({ method, body }), e = encodeURIComponent;
export const portada3d = (signal?: AbortSignal) => apiFetch<Portada3D>(root, { ...(signal ? { signal } : {}) });
export const abre3d = (id: string, signal?: AbortSignal) => apiFetch<Vista3D>(`${root}/${id}`, { ...(signal ? { signal } : {}) });
export const nuevo3d = (nombre: string) => apiFetch<Vista3D>(root, con("POST", { nombre }));
export const cambia3d = (id: string, version: number, cambios: Cambio3D[]) => apiFetch<Vista3D>(`${root}/${id}/cambios`, con("POST", { version, cambios }));
export const deshaz3d = (id: string, version: number) => apiFetch<Vista3D>(`${root}/${id}/deshacer`, con("POST", { version }));
export const ajusta3d = (id: string, c: { nombre?: string; empresa?: boolean }) => apiFetch<Vista3D>(`${root}/${id}`, con("PATCH", c));
export const borra3d = (id: string) => apiFetch<{ ok: true }>(`${root}/${id}`, { method: "DELETE" });
export const haz3d = (id: string) => apiFetch<Vista3D>(`${root}/${id}/piezas`, con("POST"));
export const encarga3d = (id: string, encargo: Encargo3D) => apiFetch<Vista3D>(`${root}/${id}/encargos`, con("POST", encargo));
export const para3d = (id: string, pieza: string) => apiFetch<Vista3D>(`${root}/${id}/piezas/${e(pieza)}/parar`, con("POST"));
export const aprueba3d = (id: string, pieza: string) => apiFetch<Vista3D>(`${root}/${id}/piezas/${e(pieza)}/aprobar`, con("POST"));
export const permisos3d = (signal?: AbortSignal) => apiFetch<Permisos3D>(`${root}/permisos`, { ...(signal ? { signal } : {}) });
export const permiteAgente3d = (agente: string, nivel: Nivel) => apiFetch<Permisos3D>(`${root}/permisos/agente`, con("PUT", { agente, nivel }));
export const permitePersona3d = (id: string, entra: boolean) => apiFetch<Permisos3D>(`${root}/permisos/persona`, con("PUT", { id, entra }));
export async function archivo3d(id: string, pieza: string, cual: "glb" | "blend" | "foto", signal?: AbortSignal): Promise<Blob> {
  const { session, assertCurrent } = captureSession(); if (!session?.tenantId) throw new ApiError(401, txt("Vuelve a entrar."));
  const r = await fetch(`${root}/${id}/piezas/${e(pieza)}/${cual}`, { cache: "no-store", redirect: "error", headers: { Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId }, ...(signal ? { signal } : {}) }); assertCurrent();
  if (!r.ok) throw new ApiError(r.status, txt("No se ha podido abrir la pieza.")); return r.blob();
}
