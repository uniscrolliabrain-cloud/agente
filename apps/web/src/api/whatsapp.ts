import { apiFetch } from "./client";
export interface WhatsAppDraft {
  id: string; inboxId?: string; to: string; text: string; status: string; revision: string | null;
  createdAt?: string; expiresAt?: string; providerId?: string; errorCode?: string;
  needsReprepare: boolean; requiresReconciliation: boolean;
  channel?: { provider: string; accountId: string };
  reconciliation?: { result: string; evidenceRef: string; actorId: string; at: string };
}
export interface WhatsAppConnection {
  provider: string; instance: string; generation: string;
  enabled: boolean; outboundEnabled: boolean; allowedRecipients: string[];
}
export const listWhatsAppDrafts = (signal?: AbortSignal, cursor?: string) => apiFetch<{ drafts: WhatsAppDraft[]; nextCursor: string | null }>(`/api/whatsapp/drafts${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`, { signal });
export const getWhatsAppConnection = (signal?: AbortSignal) => apiFetch<WhatsAppConnection>("/api/whatsapp/connection", { signal });
export const getWhatsAppDraft = (id: string, signal?: AbortSignal) => apiFetch<{ draft: WhatsAppDraft }>(`/api/whatsapp/drafts/${encodeURIComponent(id)}`, { signal });
export const prepareWhatsApp = (to: string, text: string, intentKey: string) => apiFetch<{ draft: WhatsAppDraft }>("/api/whatsapp/drafts", {
  method: "POST", headers: { "Idempotency-Key": intentKey }, body: { to, text },
});
export const decideWhatsApp = (draft: WhatsAppDraft, decision: "send" | "reject") => apiFetch<{ status: string; requiresReconciliation?: boolean }>(
  `/api/whatsapp/drafts/${encodeURIComponent(draft.id)}/${decision}`, { method: "POST", body: { revision: draft.revision } });
export const reconcileWhatsApp = (draft: WhatsAppDraft, result: "provider_accepted" | "confirmed_not_sent", evidenceRef: string, providerId?: string) =>
  apiFetch(`/api/whatsapp/drafts/${encodeURIComponent(draft.id)}/reconcile`, { method: "POST", body: {
    revision: draft.revision, result, evidenceRef, ...(providerId ? { providerId } : {}), providerChecked: true,
  } });

export interface WhatsAppInboxMessage {
  id: string; from: string; text: string; receivedAt: string;
  provider: "meta" | "evolution"; accountId?: string; status: string; taskId?: string; canReply: boolean;
}
export const listWhatsAppInbox = (signal?: AbortSignal, cursor?: string) => apiFetch<{ messages: WhatsAppInboxMessage[]; nextCursor: string | null }>(`/api/whatsapp/inbox${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`, { signal });
export const prepareWhatsAppReply = (inboxId: string, text: string, intentKey: string) => apiFetch<{ draft: WhatsAppDraft }>(
  `/api/whatsapp/inbox/${encodeURIComponent(inboxId)}/draft`, { method: "POST", headers: { "Idempotency-Key": intentKey }, body: { text } });

// The canonical owner workspace can opt in to read-only real data.
export const listRealWhatsAppInbox = (signal?: AbortSignal, cursor?: string) =>
  apiFetch<{ messages: WhatsAppInboxMessage[]; nextCursor: string | null }>(
    `/api/whatsapp/inbox${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`, { signal, realWhatsAppRead: true });
export const getRealWhatsAppConnection = (signal?: AbortSignal) =>
  apiFetch<WhatsAppConnection>("/api/whatsapp/connection", { signal, realWhatsAppRead: true });

export const listRealWhatsAppDrafts = (signal?: AbortSignal, cursor?: string) =>
  apiFetch<{ drafts: WhatsAppDraft[]; nextCursor: string | null }>(
    `/api/whatsapp/drafts${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`, { signal, realWhatsAppRead: true });
