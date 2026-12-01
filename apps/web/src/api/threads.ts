import { apiFetch } from "./client";
import type { ChatMessage } from "../types/api";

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
): Promise<Thread> {
  return apiFetch<Thread>(`/api/threads/${encodeURIComponent(id)}`, {
    method: "PUT",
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

export interface CodeModelSelection {
  modelId: string;
  priceClass: "free" | "paid";
}
export interface CodeThreadModelState {
  version: number;
  selection: CodeModelSelection | null;
}
export interface CodeThreadModelCatalog extends CodeThreadModelState {
  models: Array<{ id: string; name: string; priceClass: "free" | "paid" }>;
}
export function getCodeThreadModels(id: string): Promise<CodeThreadModelCatalog> {
  return apiFetch<CodeThreadModelCatalog>(`/api/threads/${encodeURIComponent(id)}/code-models`);
}
export function setCodeThreadModel(id: string, selection: CodeModelSelection | null, expectedVersion: number): Promise<CodeThreadModelState> {
  return apiFetch<CodeThreadModelState>(`/api/threads/${encodeURIComponent(id)}/code-model`, {
    method: "PUT", body: { selection, expectedVersion },
  });
}
