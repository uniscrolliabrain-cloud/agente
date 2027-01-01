// ESTUDIO_V1 - la pantalla habla con el motor del Estudio. Los archivos se bajan con la sesión y quedan en memoria.
import { txt } from "../../../i18n";
import type { EstadoNano, Control, HalladoControl, HerramientaId, Medio, Proyecto, Trabajo, VistaEstudio } from "../../../../../../packages/domain/src/estudio/tipos";
import { ApiError, apiFetch, captureSession, handleUnauthorized } from "../../../api/client";

const RAIZ = "/api/code/estudio";
const pide = <T,>(ruta: string, body?: unknown, method = body === undefined ? "GET" : "POST") => apiFetch<T>(RAIZ + ruta, { method, realCode: true, ...(body === undefined ? {} : { body }) } as Parameters<typeof apiFetch>[1]);
async function crudo(ruta: string, init: RequestInit = {}) {
  const { session, assertCurrent } = captureSession();
  if (!session?.tenantId || session.mode !== "live") throw new ApiError(403, txt("Sin sesión"));
  const r = await fetch(RAIZ + ruta, { ...init, headers: { ...init.headers, Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId }, redirect: "error" });
  assertCurrent(); if (r.status === 401) { handleUnauthorized(); throw new ApiError(401, txt("Sin sesión")); }
  if (!r.ok) { const v = await r.json().catch(() => ({})) as { error?: string }; throw new ApiError(r.status, v.error ?? "estudio"); }
  return r;
}
export const vista = () => pide<VistaEstudio | { enabled: false }>("");
export const control = () => pide<Control>("/control");
export const buscaControl = (que: "piezas" | "movimientos", texto: string, clase: string) => pide<{ total: number; clases: string[]; hay: HalladoControl[] }>("/control/buscar", { que, texto, clase });
export const latido = () => pide<{ vale: boolean; nano?: EstadoNano }>("/latido", {});
export const crea = (herramienta: HerramientaId, nombre: string) => pide<Proyecto>("/proyectos", { herramienta, nombre });
export const abre = (id: string) => pide<Proyecto>(`/proyectos/${id}`);
export interface Hecho { proyecto: Proyecto; texto: string; trabajo?: Trabajo; medio?: string }
export const manda = (id: string, comando: string, args: unknown) => pide<Hecho>(`/proyectos/${id}/mando`, { comando, args });
export const deshace = (id: string, rehacer: boolean) => pide<Proyecto>(`/proyectos/${id}/${rehacer ? "rehacer" : "deshacer"}`, {});
export const renombra = (id: string, nombre: string) => pide<Proyecto>(`/proyectos/${id}/nombre`, { nombre });
export const borraProyecto = (id: string) => pide(`/proyectos/${id}`, undefined, "DELETE");
export const cambiaMedio = (id: string, que: { nombre?: string; origen?: string; licencia?: string }) => pide<Medio>(`/medios/${id}`, que);
export const borraMedio = (id: string) => pide(`/medios/${id}`, undefined, "DELETE");
export const para = (id: string) => pide<Trabajo>(`/trabajos/${id}/parar`, {});
export const pantalla = async (id: string) => (await crudo(`/proyectos/${id}/pantalla`, { cache: "no-store" })).blob();
export async function sube(b: Blob, nombre: string, licencia: string, origen?: string): Promise<Medio> {
  if (b.size > 60 * 1024 * 1024) throw new ApiError(413, txt("El archivo pasa de 60 MB."));
  return await (await crudo("/medios", { method: "POST", body: b, headers: { "content-type": b.type || "application/octet-stream", "x-nombre": encodeURIComponent(nombre), "x-licencia": encodeURIComponent(licencia), ...(origen ? { "x-origen": encodeURIComponent(origen) } : {}) } })).json() as Medio;
}
const bajados = new Map<string, Promise<Blob>>();
export function baja(id: string): Promise<Blob> {
  let v = bajados.get(id);
  if (!v) { bajados.set(id, v = crudo(`/medios/${id}`).then((r) => r.blob())); v.catch(() => bajados.delete(id)); if (bajados.size > 40) bajados.delete(bajados.keys().next().value!); }
  return v;
}
export function guardaEnMovil(b: Blob, nombre: string) { const url = URL.createObjectURL(b), a = document.createElement("a"); a.href = url; a.download = nombre; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 60_000); }
export const porQue = (e: unknown) => e instanceof ApiError ? ({ code_forbidden: txt("Solo lo abre el dueño."), code_unavailable: txt("El Estudio no responde."), estudio_disabled: txt("El Estudio está apagado."), invalid_request: txt("Eso no vale."), body_too_large: txt("El archivo es demasiado grande."), estudio_error: txt("Ha fallado por dentro. Prueba otra vez.") }[e.message] ?? e.message) : e instanceof Error && e.message === "glb" ? txt("Ese modelo no se puede abrir.") : e instanceof Error && e.message.startsWith("No puedo usar") ? e.message : txt("No se ha podido hablar con el Estudio.");
