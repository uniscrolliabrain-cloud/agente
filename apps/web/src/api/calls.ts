// CALLS_V1 - llamadas con los profesionales. Las llaves viven en el servidor.
import { serverTimes, type ServerTimes } from "../lib/call-timing";
import { apiFetch, ApiError, captureSession, handleUnauthorized } from "./client";

export interface CallPick { id: string; name: string }
/** Quién pone la cara. Sin decirlo, Anam. */
export type FaceProvider = "anam" | "simli";
export interface FacePick extends CallPick { provider?: FaceProvider }
export interface CallAgent { key: string; name: string; role: string; portrait: string | null; voice: CallPick | null; face: FacePick | null }
export interface CallsStatus { voice: boolean; video: boolean; agents: CallAgent[]; /** ASISTENTE_VOZ_V1 - Claude y Codex, si esta persona puede abrir Agntia Code. */ tools?: CallAgent[] }
export interface CallOptions {
  voices: { items: { id: string; name: string; preview: string | null }[]; error: string | null };
  faces: { items: { id: string; name: string; image: string | null; provider?: FaceProvider }[]; error: string | null };
}

export const callsStatus = () => apiFetch<CallsStatus>("/api/calls");
export const callOptions = () => apiFetch<CallOptions>("/api/calls/options");
export const saveCallAgent = (key: string, look: { voice?: CallPick | null; face?: FacePick | null }) =>
  apiFetch<CallAgent>(`/api/calls/agents/${encodeURIComponent(key)}`, { method: "PUT", body: look });
export const openFaceToken = async (agent: string, signal?: AbortSignal): Promise<{ token: string; provider?: FaceProvider }> =>
  apiFetch<{ token: string; provider?: FaceProvider }>("/api/calls/face", { method: "POST", body: { agent }, ...(signal ? { signal } : {}) });

export const openEar = async (): Promise<string> => (await apiFetch<{ token: string }>("/api/calls/ear", { method: "POST" })).token;
/** Adelanta lo que se va entendiendo para que la respuesta se prepare. Si no llega, no pasa nada. */
export const tellHearing = (threadId: string, text: string, agent?: string): void => { void apiFetch<void>("/api/calls/hearing", { method: "POST", body: { threadId, text, ...(agent ? { agent } : {}) } }).catch(() => {}); };

/** Lo que ha contestado Claude o Codex, en una o dos frases para oírlo. */
export const briefAnswer = async (text: string, signal: AbortSignal): Promise<string> => (await apiFetch<{ text: string }>("/api/calls/brief", { method: "POST", body: { text: text.slice(-12_000) }, signal })).text;

/** El audio va y vuelve en crudo: no cabe en el JSON de apiFetch. */
async function send(path: string, body: BodyInit, type: string, signal: AbortSignal): Promise<Response> {
  const { session, assertCurrent } = captureSession();
  if (!session?.tenantId) throw new ApiError(403, "Empresa de sesión no resuelta");
  const response = await fetch(path, {
    method: "POST", body, signal, cache: "no-store", redirect: "error",
    headers: { "Content-Type": type, Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId },
  });
  assertCurrent();
  if (response.status === 401) { handleUnauthorized(); throw new ApiError(401, "Sesión expirada"); }
  if (response.ok && response.headers.get("X-Tenant-Id") !== session.tenantId) { await response.body?.cancel(); throw new ApiError(409, "Respuesta de empresa no verificada"); }
  if (!response.ok) throw new ApiError(response.status, ((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? "No se pudo completar.");
  return response;
}
export async function speech(agent: string, text: string, rate: 16000 | 24000, signal: AbortSignal, onTimes?: (times: ServerTimes) => void): Promise<ReadableStream<Uint8Array>> {
  const { body, headers } = await send("/api/calls/speech", JSON.stringify({ agent, text, rate }), "application/json", signal);
  if (!body) throw new Error("La voz llegó vacía.");
  onTimes?.(serverTimes(headers.get("Server-Timing")));
  return body;
}
export async function hear(audio: Blob, signal: AbortSignal, onTimes?: (times: ServerTimes) => void): Promise<string> {
  const response = await send("/api/calls/hear", audio, "audio/wav", signal);
  onTimes?.(serverTimes(response.headers.get("Server-Timing")));
  return (await response.json() as { text: string }).text;
}
