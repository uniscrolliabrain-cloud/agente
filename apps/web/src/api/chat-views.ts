// VISTAS_CHAT_V1 - cliente de lo que los profesionales han enseñado en una conversación.
import type { ViewEnvelope } from "@agente/domain/view-envelope";
import type { PersonId } from "./agenda";
import { apiFetch } from "./client";

export interface ChatView { id: string; /** El mensaje de la persona al que respondía. */ messageId: string; person: PersonId; envelope: ViewEnvelope; empty: string | null }
export const readChatViews = (thread: string, signal?: AbortSignal) =>
  apiFetch<{ views: ChatView[] }>(`/api/chat-views?conversacion=${encodeURIComponent(thread)}`, { signal });
