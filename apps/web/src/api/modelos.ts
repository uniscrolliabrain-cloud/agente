// MODELOS_CHAT_V1 - hablar con cada modelo en su aplicación: chats, proyectos, ajustes y la respuesta según llega.
import type { AjustesModelo, ChatModelo, MensajeChat, ModeloAppId, ProyectoModelo, VistaModelo } from "@agente/domain/modelos-chat";
import { demoDecir } from "../demo/modelos";
import { ApiError, apiFetch, captureSession, handleUnauthorized, isSyntheticWorkspace } from "./client";
import { txt, txtDato } from "../i18n";

const at = (app: ModeloAppId, rest = "") => `/api/modelos/${app}${rest}`;
export const readModelo = (app: ModeloAppId, signal?: AbortSignal) => apiFetch<VistaModelo>(at(app), { signal });
export const setAjustes = (app: ModeloAppId, body: Partial<AjustesModelo>) => apiFetch<AjustesModelo>(at(app, "/ajustes"), { method: "PUT", body });
export const readChat = (app: ModeloAppId, id: string, signal?: AbortSignal) => apiFetch<{ chat: ChatModelo; mensajes: MensajeChat[] }>(at(app, `/chats/${id}`), { signal });
export const setChat = (app: ModeloAppId, id: string, body: { titulo?: string; proyecto?: string | null; fijado?: boolean }) => apiFetch<ChatModelo>(at(app, `/chats/${id}`), { method: "PATCH", body });
export const dropChat = (app: ModeloAppId, id: string) => apiFetch<{ ok: boolean }>(at(app, `/chats/${id}`), { method: "DELETE" });
export const dropChats = (app: ModeloAppId) => apiFetch<{ ok: boolean }>(at(app, "/chats"), { method: "DELETE" });
export const addProyecto = (app: ModeloAppId, nombre: string, instrucciones: string) => apiFetch<ProyectoModelo>(at(app, "/proyectos"), { method: "POST", body: { nombre, instrucciones } });
export const setProyecto = (app: ModeloAppId, id: string, body: { nombre?: string; instrucciones?: string }) => apiFetch<ProyectoModelo>(at(app, `/proyectos/${id}`), { method: "PATCH", body });
export const dropProyecto = (app: ModeloAppId, id: string) => apiFetch<{ ok: boolean }>(at(app, `/proyectos/${id}`), { method: "DELETE" });

export interface Envio { chat?: string; proyecto?: string; texto: string; foto?: string; desde?: string; /** Botón «Coding»: el modelo puede usar tu GitHub en ese chat. */ coding?: boolean }
export interface Paso { empieza?: { chat: ChatModelo; mensaje: MensajeChat }; piensa?: true; t?: string; acaba?: { mensaje: MensajeChat | null; fallo?: string } }
export async function decir(app: ModeloAppId, body: Envio, paso: (p: Paso) => void, signal: AbortSignal): Promise<void> {
  if (isSyntheticWorkspace()) return demoDecir(app, body, paso, signal);
  const { session, assertCurrent } = captureSession();
  if (!session?.tenantId) throw new ApiError(403, txt("Empresa de sesión no resuelta"));
  const res = await fetch(at(app, "/decir"), { method: "POST", signal, cache: "no-store", redirect: "error", body: JSON.stringify(body), headers: { "Content-Type": "application/json", Accept: "text/event-stream", Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId } });
  assertCurrent();
  if (res.status === 401) { handleUnauthorized(); throw new ApiError(401, txt("Sesión expirada")); }
  if (!res.ok || !res.body) { const said = await res.json().catch(() => null) as { error?: string } | null; throw new ApiError(res.status, (said?.error && txtDato(said.error)) || txt("No ha contestado. Prueba otra vez.")); }
  const reader = res.body.getReader(), decoder = new TextDecoder(); let buf = "", end = false;
  try {
    while (!end) {
      const { done, value } = await reader.read(); assertCurrent();
      buf += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buf.split(/\r?\n/); buf = lines.pop() ?? "";
      for (const line of lines) if (line.startsWith("data:")) { const p = JSON.parse(line.slice(5)) as Paso; paso(p); if (p.acaba) end = true; }
      if (done) break;
    }
    if (!end) throw new Error(txt("Se ha cortado la conexión."));
  } finally { void reader.cancel().catch(() => undefined); }
}
