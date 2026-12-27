import { apiFetch } from "./client";
import type { ChatMessage } from "../types/api";
import type { InterlocutorDisplay, InterlocutorRef } from "../../../../packages/domain/src/transversal";

export interface Thread {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  /** SIDEBAR_THREADS_V2 - proyecto y responsable de la conversacion. */
  projectId?: string | null;
  assignedTo?: string | null;
  assignedKind?: "human" | "agent" | null;
}

export interface ThreadWithMessages extends Thread {
  messages: ChatMessage[];
  /** TRANSVERSAL_V3 - quién atiende el hilo según el servidor. Ausente: función apagada. */
  transversalInterlocutor?: ThreadInterlocutor;
}
export interface ThreadInterlocutor {
  threadId: string;
  current: InterlocutorRef;
  display: InterlocutorDisplay | null;
  revision: number;
}

export async function listThreads(): Promise<Thread[]> {
  return apiFetch<Thread[]>("/api/threads");
}

export async function createThread(title?: string): Promise<Thread> {
  return apiFetch<Thread>("/api/threads", {
    method: "POST",
    body: title ? { title } : {},
  });
}

export async function getThread(id: string): Promise<ThreadWithMessages> {
  return apiFetch<ThreadWithMessages>(`/api/threads/${encodeURIComponent(id)}`);
}

// SAVE_THREAD_EXPECTED_V1 - acepta expectedUpdatedAt para activar el CAS del server.
export async function saveThreadMessages(
  id: string,
  messages: ChatMessage[],
  expectedUpdatedAt?: string,
  signal?: AbortSignal,
): Promise<Thread> {
  return apiFetch<Thread>(`/api/threads/${encodeURIComponent(id)}`, {
    method: "PUT",
    signal,
    body: { messages, ...(expectedUpdatedAt ? { expectedUpdatedAt } : {}) },
  });
}

export async function renameThread(id: string, title: string): Promise<Thread> {
  return apiFetch<Thread>(`/api/threads/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { title },
  });
}

// THREAD_ORGANIZE_V1 - proyecto y responsable del hilo, sin tocar los mensajes.
export async function updateThread(
  id: string,
  patch: Partial<{
    title: string;
    projectId: string | null;
    assignedTo: string | null;
    assignedKind: "human" | "agent" | null;
  }>,
): Promise<Thread> {
  return apiFetch<Thread>(`/api/threads/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: patch,
  });
}

export async function deleteThread(id: string): Promise<void> {
  await apiFetch(`/api/threads/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export interface ThreadPresence {
  others: { userId: string; lastSeen: number }[];
}

// The server derives actor and tenant from the authenticated session.
export function readThreadPresence(id: string): Promise<ThreadPresence> {
  return apiFetch<ThreadPresence>(`/api/threads/${encodeURIComponent(id)}/presence`);
}

export function touchThreadPresence(id: string): Promise<ThreadPresence> {
  return apiFetch<ThreadPresence>(`/api/threads/${encodeURIComponent(id)}/presence`, { method: "POST", body: {} });
}

export async function leaveThreadPresence(id: string): Promise<void> {
  await apiFetch(`/api/threads/${encodeURIComponent(id)}/presence/leave`, { method: "POST", body: {} });
}


/** Append visible transcript messages; this is not a cognitive receipt. */
export function appendThreadMessages(id: string, messages: ChatMessage[]): Promise<Thread> {
  return apiFetch<Thread>(`/api/threads/${encodeURIComponent(id)}/messages`, {
    method: "POST", body: { messages },
  });
}

export interface ResponseRevisionSeries {
  messageId: string;
  originalContent: string;
  revisions: { id: string; actorId: string; createdAt: string; content: string }[];
}
export interface ResponseEditRequest {
  messageId: string;
  revisionId: string;
  expectedContent: string;
  content: string;
  selection?: { start: number; end: number; replacement: string };
}
export function getResponseRevisions(threadId: string) {
  return apiFetch<{ series: ResponseRevisionSeries[] }>(`/api/threads/${encodeURIComponent(threadId)}/response-revisions`);
}
export function commitResponseRevision(threadId: string, edit: ResponseEditRequest) {
  return apiFetch<{ series: ResponseRevisionSeries }>(`/api/threads/${encodeURIComponent(threadId)}/response-revisions`, { method: "POST", body: edit });
}
