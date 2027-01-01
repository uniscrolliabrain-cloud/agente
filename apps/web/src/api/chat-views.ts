// VISTAS_CHAT_V1 - cliente de lo que los profesionales han enseñado en una conversación.
import type { ViewEnvelope } from "@agente/domain/view-envelope";
import type { Recibo } from "../../../../packages/domain/src/recibo";
import type { PersonId } from "./agenda";
import { apiFetch } from "./client";

export interface ChatView { id: string; /** El mensaje de la persona al que respondía. */ messageId: string; person: PersonId; envelope: ViewEnvelope; empty: string | null }
/** Lo preparado para la espera. Solo texto que ya se puede leer; se comprueba antes de enseñarlo. */
export interface WaitingItem { id: string; version: string; people: PersonId[]; lead: string; title: string; detail: string; /** Espera algo de la persona. */ yours?: boolean }
/** Una imagen o un vídeo pedido en el chat. Llega cuando está. */
export interface Creacion { id: string; messageId: string; person: PersonId; tipo: "imagen" | "video"; que: string; estado: "marcha" | "hecho" | "fallo"; error?: string; url?: string; nombre?: string }
export const readChatViews = (thread: string, signal?: AbortSignal) =>
  apiFetch<{ views: ChatView[]; waiting?: WaitingItem[]; creaciones?: Creacion[]; recibos?: Recibo[]; recibos_desde?: string | null }>(`/api/chat-views?conversacion=${encodeURIComponent(thread)}`, { signal });
const waitingPath = (w: WaitingItem, more = "") => `/api/chat-views/espera/${encodeURIComponent(w.id)}${more}?version=${encodeURIComponent(w.version)}`;
export const checkWaiting = (w: WaitingItem, signal?: AbortSignal) => apiFetch<{ vigente: boolean }>(waitingPath(w), { signal });
export const openWaiting = (w: WaitingItem) => apiFetch<{ view: ChatView }>(waitingPath(w, "/vista"));
