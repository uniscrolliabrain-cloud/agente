// CALLS_V1 - llamadas con los profesionales. Las llaves viven en el servidor.
import { serverTimes, type ServerTimes } from "../lib/call-timing";
import { apiFetch, ApiError, captureSession, handleUnauthorized } from "./client";
import { txt, txtDato } from "../i18n";

export interface CallPick { id: string; name: string }
/** De quién es la voz: de este servidor (VOZ_PROPIA_V1) o de un modelo de pago (VOZ_MODELOS_V1). */
export type VoiceProvider = "own" | "model";
export interface VoicePick extends CallPick { provider?: VoiceProvider }
/** Quién pone la cara. Sin decirlo, Anam. */
export type FaceProvider = "anam" | "simli" | "viva";
export interface FacePick extends CallPick { provider?: FaceProvider }
export interface CallAgent { key: string; name: string; role: string; portrait: string | null; voice: VoicePick | null; face: FacePick | null }
export interface CallsStatus { voice: boolean; video: boolean; agents: CallAgent[]; /** ASISTENTE_VOZ_V1 - Claude y Codex, si esta persona puede abrir Agntia Code. */ tools?: CallAgent[] }
export interface CallOptions {
  voices: { items: { id: string; name: string; preview: string | null; provider?: VoiceProvider }[]; error: string | null };
  faces: { items: { id: string; name: string; image: string | null; provider?: FaceProvider }[]; error: string | null };
}

export const callsStatus = () => apiFetch<CallsStatus>("/api/calls");
export const callOptions = () => apiFetch<CallOptions>("/api/calls/options");
export const saveCallAgent = (key: string, look: { voice?: VoicePick | null; face?: FacePick | null }) =>
  apiFetch<CallAgent>(`/api/calls/agents/${encodeURIComponent(key)}`, { method: "PUT", body: look });
export const openFaceToken = async (agent: string, signal?: AbortSignal): Promise<{ token: string; provider?: FaceProvider }> =>
  apiFetch<{ token: string; provider?: FaceProvider }>("/api/calls/face", { method: "POST", body: { agent }, ...(signal ? { signal } : {}) });

/** Con `spare`, la escucha propia acaba de fallar y se pide la de ElevenLabs. */
export const openEar = async (spare = false): Promise<{ token: string; provider?: "own" }> => apiFetch<{ token: string; provider?: "own" }>(`/api/calls/ear${spare ? "?spare=1" : ""}`, { method: "POST" });
/** Adelanta lo que se va entendiendo para que la respuesta se prepare. Si no llega, no pasa nada. */
export const tellHearing = (threadId: string, text: string, agent?: string): void => { void apiFetch<void>("/api/calls/hearing", { method: "POST", body: { threadId, text, ...(agent ? { agent } : {}) } }).catch(() => {}); };

/** RESPUESTA_ADELANTADA_V1 - lo que hace falta para que lo adelantado sea lo mismo que contestaría el turno. */
export type AheadState = { timeZone: string; navigationContext?: object; cut?: string };
/** Sin texto, prepara la conversación. Con texto, empieza a pensar: da la respuesta según llega, o por qué no la hay. */
export async function thinkAhead(threadId: string, text: string, agent: string | undefined, state: AheadState, signal: AbortSignal, onText: (delta: string) => void): Promise<"speaking" | "sigue" | "mirar" | "nada"> {
  const response = await send("/api/calls/ahead", JSON.stringify({ threadId, text, ...(agent ? { agent } : {}), state }), "application/json", signal);
  if (response.status === 204 || !response.body) return "nada";
  if (response.headers.get("Content-Type")?.includes("json")) {
    const { verdict } = await response.json() as { verdict?: unknown };
    return verdict === "sigue" || verdict === "mirar" ? verdict : "nada";
  }
  const reader = response.body.getReader(), decoder = new TextDecoder();
  for (;;) { const { done, value } = await reader.read(); if (done) return "speaking"; onText(decoder.decode(value, { stream: true })); }
}

/** Lo que ha contestado Claude o Codex, en una o dos frases para oírlo. */
export const briefAnswer = async (text: string, signal: AbortSignal): Promise<string> => (await apiFetch<{ text: string }>("/api/calls/brief", { method: "POST", body: { text: text.slice(-12_000) }, signal })).text;

/** El audio va y vuelve en crudo: no cabe en el JSON de apiFetch. */
async function send(path: string, body: BodyInit, type: string, signal: AbortSignal): Promise<Response> {
  const { session, assertCurrent } = captureSession();
  if (!session?.tenantId) throw new ApiError(403, txt("Empresa de sesión no resuelta"));
  const response = await fetch(path, {
    method: "POST", body, signal, cache: "no-store", redirect: "error",
    headers: { "Content-Type": type, Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId },
  });
  assertCurrent();
  if (response.status === 401) { handleUnauthorized(); throw new ApiError(401, txt("Sesión expirada")); }
  if (response.ok && response.headers.get("X-Tenant-Id") !== session.tenantId) { await response.body?.cancel(); throw new ApiError(409, txt("Respuesta de empresa no verificada")); }
  if (!response.ok) throw new ApiError(response.status, txtDato(((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? "") || txt("No se pudo completar."));
  return response;
}
export async function speech(agent: string, text: string, rate: 16000 | 24000, signal: AbortSignal, onTimes?: (times: ServerTimes) => void): Promise<ReadableStream<Uint8Array>> {
  const { body, headers } = await send("/api/calls/speech", JSON.stringify({ agent, text, rate }), "application/json", signal);
  if (!body) throw new Error(txt("La voz llegó vacía."));
  onTimes?.(serverTimes(headers.get("Server-Timing")));
  return body;
}
/** Los milisegundos de una llamada, al colgar. Si no llegan, no pasa nada. */
export const saveCallTimes = (times: object): void => { void apiFetch<void>("/api/calls/times", { method: "POST", body: times }).catch(() => {}); };
export const callHistory = async (): Promise<string> => (await apiFetch<{ text: string }>("/api/calls/times")).text;
/** Cómo suena una voz, en un archivo que el navegador sabe tocar. */
export async function sampleVoice(voice: string, provider: VoiceProvider = "own"): Promise<Blob> {
  const pcm = await (await send("/api/calls/sample", JSON.stringify({ voice, provider }), "application/json", AbortSignal.timeout(20_000))).arrayBuffer();
  const head = new DataView(new ArrayBuffer(44)), word = (at: number, text: string) => { for (let i = 0; i < 4; i += 1) head.setUint8(at + i, text.charCodeAt(i)); };
  word(0, "RIFF"); head.setUint32(4, 36 + pcm.byteLength, true); word(8, "WAVE"); word(12, "fmt "); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 1, true);
  head.setUint32(24, 24000, true); head.setUint32(28, 48000, true); head.setUint16(32, 2, true); head.setUint16(34, 16, true); word(36, "data"); head.setUint32(40, pcm.byteLength, true);
  return new Blob([head.buffer, pcm], { type: "audio/wav" });
}
export async function hear(audio: Blob, signal: AbortSignal, onTimes?: (times: ServerTimes) => void): Promise<string> {
  const response = await send("/api/calls/hear", audio, "audio/wav", signal);
  onTimes?.(serverTimes(response.headers.get("Server-Timing")));
  return (await response.json() as { text: string }).text;
}
