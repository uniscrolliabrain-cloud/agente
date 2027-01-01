// ESPACIO_V1 - cliente de Drive, documentos, PDF, perfil y cuenta. La guía está en docs/manual/ESPACIO.md.
import type { JSONContent } from "@tiptap/react";
import { apiFetch, ApiError, captureSession, handleUnauthorized, isSyntheticWorkspace } from "./client";
import { txt, type Idioma } from "../i18n";

// ---------------------------------------------------------------- Drive
export interface DriveShare { quien: "nadie" | "empresa" | "personas"; personas: string[]; editar: boolean }
export interface DriveItem {
  id: string; kind: "carpeta" | "archivo" | "documento"; name: string; parent: string | null; mime: string; size: number; starred: boolean; trashedAt: string | null; createdAt: string; updatedAt: string;
  version?: number; /** Ya hay una foto pequeña guardada. */ mini?: boolean;
  mio: boolean; editar: boolean; /** De quién es, si no es tuyo. */ de?: string; share?: DriveShare; /** Dirección temporal para verlo o reproducirlo. */ enlace?: string;
}
export type DriveView = "carpeta" | "recientes" | "destacados" | "compartidos" | "papelera" | "documentos" | "pdf";
export interface DriveList { camino: { id: string; name: string }[]; items: DriveItem[]; espacio: { usado: number; total: number } }
export type DriveStep = { hacer: string; dice: string } & Record<string, unknown>;
export interface DrivePlan { respuesta: string; archivos: DriveItem[]; pasos: DriveStep[] }
export type DriveUndo = { id: string; cambio: Record<string, unknown> }[];
export interface Who { id: string; de?: string | undefined }

const root = "/api/drive", post = <T,>(path: string, body?: unknown, signal?: AbortSignal) => apiFetch<T>(path, { method: "POST", ...(body === undefined ? {} : { body }), ...(signal ? { signal } : {}) });
const query = (q: Record<string, string | null | undefined>) => { const s = new URLSearchParams(Object.entries(q).filter((x): x is [string, string] => Boolean(x[1]))).toString(); return s ? `?${s}` : ""; };
const at = (n: Who, rest = "") => `${root}/${n.id}${rest}${query({ de: n.de })}`;

export const listDrive = (q: { carpeta?: string | null; vista?: DriveView; buscar?: string; de?: string | undefined }, signal?: AbortSignal) => apiFetch<DriveList>(`${root}${query(q)}`, { signal });
export const openItem = (n: Who, signal?: AbortSignal) => apiFetch<DriveItem>(at(n), { signal });
export const createFolder = (nombre: string, carpeta: string | null) => post<DriveItem>(`${root}/carpetas`, { nombre, carpeta });
export const changeItem = (id: string, change: { nombre?: string; carpeta?: string | null; destacado?: boolean; papelera?: boolean }) => apiFetch<DriveItem>(`${root}/${id}`, { method: "PATCH", body: change });
export const shareItem = (id: string, share: DriveShare) => apiFetch<DriveItem>(`${root}/${id}/compartir`, { method: "PUT", body: share });
export const eraseItem = (id: string) => apiFetch<{ borrados: number }>(`${root}/${id}`, { method: "DELETE" });
export const emptyTrash = () => apiFetch<{ borrados: number }>(`${root}/papelera`, { method: "DELETE" });
/** Entiende lo que se pide y propone; no cambia nada. */
export interface VersionArchivo { id: string; version_num: number; mime_type: string; size: number; comment?: string; created_at: string; is_current: boolean; thumbnail_available: boolean }
export interface VersionesArchivo { activo: boolean; archivoId: string; archivo: string; /** Ya están a salvo, pero aún no en el historial. */ esperando: number; versiones: VersionArchivo[] }
export const versionesDe = (id: string, signal?: AbortSignal) => apiFetch<VersionesArchivo>(`${root}/${id}/damask`, { signal });
export const guardaVersiones = (id: string, activo: boolean) => post<unknown>(`${root}/${id}/damask`, { activo });
export const vuelveAVersion = (id: string, versionId: string) => post<unknown>(`${root}/${id}/damask/restaurar`, { versionId });
export const askDrive = (pedido: string, carpeta: string | null, signal?: AbortSignal) => post<DrivePlan>(`${root}/pedir`, { pedido, carpeta }, signal);
export const runDrive = (pasos: DriveStep[]) => post<{ hechos: number; deshacer: DriveUndo }>(`${root}/ordenar`, { pasos: pasos.map(({ dice: _dice, ...p }) => p) });
export const undoDrive = (pasos: DriveUndo) => post<{ ok: boolean; fallos: number }>(`${root}/deshacer`, { pasos });
export const askItem = (n: Who, pedido: string, signal?: AbortSignal) => post<{ respuesta: string }>(at(n, "/preguntar"), { pedido }, signal);

/** La foto pequeña de un archivo, como bytes: leerla y, si es tuyo, guardarla. */
async function mini(n: Who, extra: string, init: RequestInit): Promise<Response> {
  const { session, assertCurrent } = captureSession(); if (isSyntheticWorkspace()) throw new ApiError(404, "En la demo no hay miniaturas");
  const res = await fetch(`${at(n, "/miniatura")}${extra}`, { ...init, cache: "no-store", headers: { Authorization: `Bearer ${session?.token ?? ""}`, ...(session?.tenantId ? { "X-Tenant-Id": session.tenantId } : {}), ...(init.body ? { "Content-Type": "image/jpeg" } : {}) } });
  assertCurrent(); if (!res.ok) throw new ApiError(res.status, "Sin miniatura"); return res;
}
export const leeMini = async (n: Who, signal: AbortSignal) => (await mini(n, "", { signal })).blob();
export const guardaMini = async (n: DriveItem, foto: Blob) => { await mini(n, `?version=${n.version ?? 0}`, { method: "PUT", body: foto }); };

const CHUNK = 4 * 1024 * 1024;
/** Sube por trozos: si se corta la conexión, sigue por donde iba. */
export async function uploadToDrive(file: Blob, nombre: string, options: { carpeta?: string | null; reemplaza?: string; onProgress?: (part: number) => void; signal?: AbortSignal } = {}): Promise<DriveItem> {
  const { session, assertCurrent } = captureSession();
  const up = await post<{ id: string }>(`${root}/subidas`, { nombre, carpeta: options.carpeta ?? null, tamano: file.size, ...(options.reemplaza ? { reemplaza: options.reemplaza } : {}) }, options.signal);
  if (isSyntheticWorkspace()) return post<DriveItem>(`${root}/subidas/${up.id}/fin`);
  try {
    for (let sent = 0, failed = 0; sent < file.size;) {
      const res = await fetch(`${root}/subidas/${up.id}?desde=${sent}`, { method: "PUT", headers: { "Content-Type": "application/octet-stream", Authorization: `Bearer ${session?.token ?? ""}`, ...(session?.tenantId ? { "X-Tenant-Id": session.tenantId } : {}) }, body: file.slice(sent, sent + CHUNK), ...(options.signal ? { signal: options.signal } : {}) }).catch(() => null);
      assertCurrent(); options.signal?.throwIfAborted();
      if (res?.status === 401) { handleUnauthorized(); throw new ApiError(401, txt("Sesión expirada")); }
      if (res?.ok) { sent = ((await res.json()) as { recibido: number }).recibido; failed = 0; options.onProgress?.(sent / file.size); continue; }
      if (res && res.status < 500) throw new ApiError(res.status, ((await res.json().catch(() => ({}))) as { error?: string }).error ?? txt("No se ha podido subir"));
      if (++failed > 5) throw new Error(txt("Se ha cortado la conexión. Vuelve a intentarlo."));
      await new Promise((r) => setTimeout(r, 1000 * failed));
    }
    return await post<DriveItem>(`${root}/subidas/${up.id}/fin`);
  } catch (error) { void apiFetch(`${root}/subidas/${up.id}`, { method: "DELETE" }).catch(() => undefined); throw error; }
}

// ---------------------------------------------------------------- documentos
export interface DocComment { id: string; who: string; name: string; quote: string; text: string; at: string; done: boolean }
export interface DocOpen extends DriveItem { doc: JSONContent; versionDoc: number; comentarios: DocComment[]; autor: string }
export interface DocVersion { id: string; at: string; autor: string; texto: string }
export const createDoc = (nombre: string, carpeta: string | null, doc?: JSONContent) => post<DriveItem>(`${root}/documentos`, { nombre, carpeta, ...(doc ? { doc } : {}) });
export const openDoc = (n: Who, signal?: AbortSignal) => apiFetch<DocOpen>(at(n, "/documento"), { signal });
export const docVersion = (n: Who, signal?: AbortSignal) => apiFetch<{ versionDoc: number; autor: string; comentarios: DocComment[] }>(at(n, "/documento/version"), { signal });
export const saveDoc = (n: Who, version: number, doc: JSONContent, ia = false) => apiFetch<{ versionDoc: number }>(at(n, "/documento"), { method: "PUT", body: { version, doc, ...(ia ? { ia } : {}) } });
/** La IA devuelve el texto nuevo; no guarda nada. */
export const askDoc = (n: Who, input: { pedido: string; doc: JSONContent; seleccion?: string; usar?: string[] }, signal?: AbortSignal) => post<{ contenido: JSONContent[] }>(at(n, "/documento/pedir"), input, signal);
export const docToPdf = (n: Who) => post<DriveItem>(at(n, "/documento/pdf"));
export const docVersions = (n: Who) => apiFetch<{ items: DocVersion[] }>(at(n, "/documento/versiones"));
export const oldVersion = (n: Who, version: string) => apiFetch<{ doc: JSONContent }>(at(n, `/documento/versiones/${version}`));
export const commentDoc = (n: Who, texto: string, cita: string) => post<{ comentarios: DocComment[] }>(at(n, "/documento/comentarios"), { texto, cita });
export const solveComment = (n: Who, id: string, hecho: boolean) => apiFetch<{ comentarios: DocComment[] }>(at(n, `/documento/comentarios/${id}`), { method: "PATCH", body: { hecho } });

// ---------------------------------------------------------------- PDF
export type PdfValues = Record<string, string | boolean>;
export interface PdfField { name: string; type: string; value: string; options?: string[] }
export const lookPdf = (n: Who, signal?: AbortSignal) => apiFetch<{ paginas: number; campos: PdfField[] }>(at(n, "/pdf"), { signal });
export const joinPdf = (ids: string[], nombre: string, carpeta: string | null) => post<DriveItem>(`${root}/pdf/unir`, { ids, nombre, carpeta });
export const splitPdf = (n: Who, paginas: string) => post<DriveItem>(at(n, "/pdf/separar"), { paginas });
export const proposePdf = (n: Who, pedido: string, signal?: AbortSignal) => post<{ valores: PdfValues }>(at(n, "/pdf/proponer"), { pedido }, signal);
export const fillPdf = (n: Who, valores: PdfValues) => post<DriveItem>(at(n, "/pdf/rellenar"), { valores });

// ---------------------------------------------------------------- perfil
export interface PersonCard { id: string; nombre: string; titular: string; foto: string | null }
export interface Profile extends PersonCard { sobre: string; telefono: string; ciudad: string; web: string; portada: string | null; direccion: string | null; mio: boolean }
export interface WallPost { id: string; autor: PersonCard; texto: string; foto: string | null; at: string; gusta: number; meGusta: boolean; mio: boolean; comentarios: { id: string; autor: PersonCard; texto: string; at: string; mio: boolean }[] }
const who = "/api/perfil";
export const myProfile = (signal?: AbortSignal) => apiFetch<Profile>(who, { signal });
export const readProfile = (id: string, signal?: AbortSignal) => apiFetch<Profile>(`${who}/${encodeURIComponent(id)}`, { signal });
export const editProfile = (change: Partial<Pick<Profile, "titular" | "sobre" | "telefono" | "ciudad" | "web" | "foto" | "portada">>) => apiFetch<Profile>(who, { method: "PATCH", body: change });
export const people = (signal?: AbortSignal) => apiFetch<{ yo: string; items: PersonCard[] }>(`${who}/personas`, { signal });
export const wall = (q: { de?: string | undefined; antes?: string | undefined } = {}, signal?: AbortSignal) => apiFetch<{ items: WallPost[]; siguiente: string | null }>(`${who}/muro${query(q)}`, { signal });
export const publishPost = (input: { id: string; texto: string; foto?: string }) => post<WallPost>(`${who}/muro`, input);
export const draftPost = (pedido: string, texto: string, signal?: AbortSignal) => post<{ texto: string }>(`${who}/muro/pedir`, { pedido, texto }, signal);
export const likePost = (id: string, gusta: boolean) => apiFetch<WallPost>(`${who}/muro/${id}/gusta`, { method: "PUT", body: { gusta } });
export const commentPost = (id: string, texto: string) => post<WallPost>(`${who}/muro/${id}/comentarios`, { texto });
export const removeComment = (id: string, comment: string) => apiFetch<WallPost>(`${who}/muro/${id}/comentarios/${comment}`, { method: "DELETE" });
export const removePost = (id: string) => apiFetch<{ ok: boolean }>(`${who}/muro/${id}`, { method: "DELETE" });

// ---------------------------------------------------------------- cuenta
export interface Account { dominio: string; direccion: string | null; nombre: string; lista: boolean; reciente: boolean; sesiones: number; dirige: boolean; /** Un espacio de familia: se dice quién es cada persona y puede dirigir más de una. */ familia?: boolean; idioma?: Idioma | null }
export interface Member { direccion: string; nombre: string; activa: boolean; lista: boolean; pendiente: boolean; yo: boolean; dirige?: boolean; rotulo?: string; idioma?: Idioma | null }
const me = "/api/cuenta";
export const myAccount = (signal?: AbortSignal) => apiFetch<Account>(me, { signal });
export const chooseAddress = (direccion: string) => post<{ direccion: string }>(`${me}/direccion`, { direccion });
export const changePassword = (nueva: string, actual?: string) => post<{ ok: true; cerradas: number }>(`${me}/clave`, { nueva, ...(actual ? { actual } : {}) });
export const closeOtherSessions = () => post<{ cerradas: number }>(`${me}/cerrar-sesiones`);
export const members = (signal?: AbortSignal) => apiFetch<{ items: Member[] }>(`${me}/personas`, { signal });
export const addMember = (nombre: string, direccion: string, familia?: { dirige: boolean; rotulo: string }) => post<{ direccion: string; enlace: string }>(`${me}/personas`, { nombre, direccion, ...(familia ? { familia } : {}) });
export const memberLink = (direccion: string) => post<{ direccion: string; enlace: string }>(`${me}/personas/${encodeURIComponent(direccion)}/enlace`);
export const setMember = (direccion: string, activa: boolean) => apiFetch<{ ok: boolean }>(`${me}/personas/${encodeURIComponent(direccion)}`, { method: "PATCH", body: { activa } });
/** IDIOMA_CUENTA_V1 - el idioma propio, o el de otra persona si quien mira dirige. */
export const myLanguage = (idioma: Idioma) => apiFetch<{ idioma: Idioma }>(`${me}/idioma`, { method: "PUT", body: { idioma } });
export const memberLanguage = (direccion: string, idioma: Idioma | null) => apiFetch<{ ok: boolean }>(`${me}/personas/${encodeURIComponent(direccion)}`, { method: "PATCH", body: { idioma } });
