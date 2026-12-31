// CORREO_V1 - cliente del correo. La guía con ejemplos está en docs/manual/CORREO.md.
import { apiFetch, ApiError, captureSession, handleUnauthorized, isDemoSession } from "./client";
import { txt, txtDato } from "../i18n";

export type AgentId = "laia" | "marcos" | "carla" | "ana-publicista" | "pedro" | "antonio" | "juan" | "lucas";
export type Folder = "recibidos" | "destacados" | "pospuestos" | "enviados" | "archivo" | "papelera" | "spam" | "todo";
export type Split = "importante" | "otros";
export type DraftState = "borrador" | "por_aprobar" | "programado" | "enviando" | "error";
export interface MailPerson { name: string; email: string }
export interface MailFile { id: string; name: string; type: string; size: number; cid?: string }
export interface MailBox {
  id: string; name: string; kind: "persona" | "agente" | "compartida"; agent?: AgentId; members: string[]; signature: string; active: boolean; version: number; canSend: boolean;
  counts: { sinLeer: number; importantes: number; porAprobar: number; borradores: number; programados: number };
}
export interface MailHome { domain: string; owner: boolean; canDeliver: boolean; assistant: AgentId | null; undoSeconds: number; agents: { id: AgentId; name: string; direccion: string }[]; boxes: MailBox[] }
export interface MailThread {
  id: string; box: string; subject: string; people: MailPerson[]; snippet: string; count: number; attachments: number; lastAt: string; lastInAt: string | null; lastOutAt: string | null;
  unread: boolean; starred: boolean; place: "recibidos" | "archivo" | "papelera" | "spam"; split: Split; snoozeUntil: string | null; followUpAt: string | null; aviso: "pospuesto" | "sin_respuesta" | null;
}
export interface MailMessage {
  id: string; threadId: string; direction: "entra" | "sale"; from: MailPerson; to: MailPerson[]; cc: MailPerson[]; bcc: MailPerson[]; subject: string; text: string; html: string; at: string;
  attachments: MailFile[]; author?: { kind: "persona" | "agente"; id: string; name: string }; approvedBy?: { id: string; at: string }; unsubscribe?: string;
}
export interface MailContent { to: string[]; cc: string[]; bcc: string[]; subject: string; text: string; html: string; attachments: string[] }
export interface MailDraft extends MailContent {
  id: string; box?: string; canSend?: boolean; threadId: string | null; mode: "nuevo" | "responder" | "reenviar"; author: { kind: "persona" | "agente"; id: string; name: string }; state: DraftState;
  sendAt: string | null; approvedBy: { id: string; at: string } | null; error: string; note: string; version: number; createdAt: string; updatedAt: string;
}
export interface MailOpen { thread: MailThread; messages: MailMessage[]; drafts: MailDraft[]; reply: { to: string[]; all: { to: string[]; cc: string[] }; subject: string }; canSend: boolean }
export type ThreadChange = Partial<Pick<MailThread, "unread" | "starred" | "place" | "split" | "snoozeUntil" | "followUpAt">>;
export interface MailTemplate { id: string; name: string; subject: string; text: string; compartida: boolean }

const root = "/api/correo", at = (box: string, rest: string) => `${root}/${encodeURIComponent(box)}/${rest}`;
const query = (q: Record<string, string | number | undefined>) => { const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString(); return s ? `?${s}` : ""; };

export const mailHome = (signal?: AbortSignal) => apiFetch<MailHome>(root, { signal });
export const prepareBoxes = (mia: string) => apiFetch<{ created: string[] }>(`${root}/preparar`, { method: "POST", body: { mia } });
export const createBox = (box: { direccion: string; name: string; kind: MailBox["kind"]; agent?: AgentId; members?: string[] }) => apiFetch<MailBox>(`${root}/buzones`, { method: "POST", body: box });
export const editBox = (box: string, version: number, change: Partial<Pick<MailBox, "name" | "members" | "signature" | "active">>) => apiFetch<MailBox>(`${root}/buzones/${encodeURIComponent(box)}`, { method: "PATCH", body: { version, ...change } });
export const chooseAssistant = (agente: AgentId | null) => apiFetch<{ assistant: AgentId | null }>(`${root}/asistente`, { method: "PUT", body: { agente } });

export const listThreads = (q: { buzon?: string; carpeta?: Folder; grupo?: Split; buscar?: string; cursor?: string; limite?: number } = {}, signal?: AbortSignal) =>
  apiFetch<{ items: MailThread[]; next: string | null; total: number }>(`${root}/hilos${query(q)}`, { signal });
export const openThread = (box: string, id: string, signal?: AbortSignal) => apiFetch<MailOpen>(at(box, `hilos/${id}`), { signal });
export const changeThreads = (box: string, ids: string[], cambio: ThreadChange) => apiFetch<{ items: MailThread[] }>(at(box, "hilos"), { method: "PATCH", body: { ids, cambio } });
export const eraseThread = (box: string, id: string) => apiFetch<{ ok: boolean }>(at(box, `hilos/${id}`), { method: "DELETE" });

export const listDrafts = (q: { buzon?: string; estado?: DraftState } = {}, signal?: AbortSignal) => apiFetch<{ items: MailDraft[] }>(`${root}/borradores${query(q)}`, { signal });
export const createDraft = (box: string, draft: { id: string; mode?: MailDraft["mode"]; threadId?: string | null } & Partial<MailContent>) => apiFetch<MailDraft>(at(box, "borradores"), { method: "POST", body: draft });
export const editDraft = (box: string, id: string, version: number, change: Partial<MailContent>) => apiFetch<MailDraft>(at(box, `borradores/${id}`), { method: "PATCH", body: { version, ...change } });
export const discardDraft = (box: string, id: string) => apiFetch<{ ok: boolean }>(at(box, `borradores/${id}`), { method: "DELETE" });
/** Aprueba y envía la versión que la persona está viendo. Durante `undoSeconds` se puede deshacer. */
export const sendDraft = (box: string, id: string, version: number, options: { cuando?: string; avisarSiNoContestanEnDias?: number } = {}) => apiFetch<MailDraft>(at(box, `borradores/${id}/enviar`), { method: "POST", body: { version, ...options } });
export const undoSend = (box: string, id: string) => apiFetch<MailDraft>(at(box, `borradores/${id}/deshacer`), { method: "POST" });

type Ask = { instrucciones?: string; agente?: AgentId };
export const summarize = (box: string, threadId: string, ask: Ask = {}, signal?: AbortSignal) => apiFetch<{ agente: AgentId; resumen: string }>(at(box, "ayuda"), { method: "POST", body: { accion: "resumir", threadId, ...ask }, signal });
export const prepareReply = (box: string, threadId: string, ask: Ask = {}, signal?: AbortSignal) => apiFetch<{ agente: AgentId; borrador: MailDraft }>(at(box, "ayuda"), { method: "POST", body: { accion: "responder", threadId, ...ask }, signal });
export const prepareNew = (box: string, instrucciones: string, ask: { para?: string[]; agente?: AgentId } = {}, signal?: AbortSignal) => apiFetch<{ agente: AgentId; borrador: MailDraft }>(at(box, "ayuda"), { method: "POST", body: { accion: "redactar", instrucciones, ...ask }, signal });

/** Acortar, cambiar el tono o corregir lo escrito. Solo devuelve texto: no guarda ni envía. */
export const improveText = (box: string, texto: string, instrucciones: string, ask: { agente?: AgentId } = {}, signal?: AbortSignal) => apiFetch<{ agente: AgentId; texto: string }>(at(box, "ayuda"), { method: "POST", body: { accion: "mejorar", texto, instrucciones, ...ask }, signal });

export const listTemplates = () => apiFetch<{ items: MailTemplate[] }>(`${root}/plantillas`);
export const saveTemplate = ({ id, ...rest }: MailTemplate) => apiFetch<MailTemplate>(`${root}/plantillas/${id}`, { method: "PUT", body: rest });
export const removeTemplate = (id: string) => apiFetch<{ ok: boolean }>(`${root}/plantillas/${id}`, { method: "DELETE" });

/** Los archivos van en crudo: no caben en el JSON de apiFetch. */
async function raw(path: string, init: RequestInit): Promise<Response> {
  const { session, assertCurrent } = captureSession();
  if (!session?.tenantId) throw new ApiError(403, txt("Empresa de sesión no resuelta"));
  const response = await fetch(path, { ...init, cache: "no-store", redirect: "error", headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${session.token}`, "X-Tenant-Id": session.tenantId } });
  assertCurrent();
  if (response.status === 401) { handleUnauthorized(); throw new ApiError(401, txt("Sesión expirada")); }
  if (!response.ok) throw new ApiError(response.status, txtDato(((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? "") || txt("No se pudo completar."));
  if (response.headers.get("X-Tenant-Id") !== session.tenantId) { await response.body?.cancel(); throw new ApiError(409, txt("Respuesta de empresa no verificada")); }
  return response;
}
/** Hasta 10 MB por archivo y 20 MB por correo. El `id` devuelto va en `attachments` del borrador. */
export async function uploadFile(box: string, file: File, signal?: AbortSignal): Promise<MailFile> {
  if (isDemoSession()) return { id: crypto.randomUUID(), name: file.name, type: file.type, size: file.size };
  return (await raw(at(box, "adjuntos"), { method: "POST", body: file, headers: { "Content-Type": file.type || "application/octet-stream", "X-Nombre": encodeURIComponent(file.name) }, ...(signal ? { signal } : {}) })).json() as Promise<MailFile>;
}
export async function downloadFile(box: string, id: string, signal?: AbortSignal): Promise<Blob> {
  if (isDemoSession()) return new Blob([txt("Archivo de ejemplo")], { type: "text/plain" });
  return (await raw(at(box, `adjuntos/${id}`), signal ? { signal } : {})).blob();
}

/**
 * Documento para `<iframe sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={...}>`.
 * Sin programas ni formularios; las imágenes de internet, que delatan que has abierto el correo, solo con `images`.
 * `inline` traduce las imágenes incrustadas: su `cid` a una dirección `data:`.
 */
export function safeHtml(message: Pick<MailMessage, "html" | "text">, options: { images?: boolean; inline?: Record<string, string> } = {}): string {
  const escape = (v: string) => v.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]!);
  const body = message.html ? message.html.replace(/cid:([^"'\s)>]+)/gi, (all, id: string) => { const found = options.inline?.[id]; return found && /^data:image\/[\w.+-]+;base64,[A-Za-z0-9+/=]+$/.test(found) ? found : all; }) : `<div style="white-space:pre-wrap">${escape(message.text)}</div>`;
  const policy = `default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:${options.images ? " https:" : ""}; form-action 'none'`;
  return `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${policy}"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width"><base target="_blank"><style>body{margin:0;font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}img{max-width:100%;height:auto}</style></head><body>${body}</body></html>`;
}
export const hasRemoteImages = (html: string) => /<img\b[^>]*\bsrc\s*=\s*["']?\s*(?:https?:)?\/\//i.test(html) || /url\(\s*["']?\s*(?:https?:)?\/\//i.test(html);
