// CODE_WORK_UI_V1 - trabajos de codigo encargados desde el chat.
import { apiFetch } from "./client";
import type { AgentTask } from "../types/api";
import { txt } from "../i18n";

export interface CodeWorkItem {
  taskId: string;
  title: string;
  status: string;
  updatedAt: string;
  engine?: string;
  checkout?: string;
  step?: string;
  question?: string;
  outcome?: string;
  recent: string[];
  approval?: { requestId: string; operation: string };
}
export interface CodeWorkView { enabled: boolean; items: CodeWorkItem[] }

export function listCodeWork(): Promise<CodeWorkView> {
  return apiFetch<CodeWorkView>("/api/agent/code-work");
}

export function delegateCodeWork(prompt: string, requestKey: string): Promise<AgentTask> {
  return apiFetch<AgentTask>("/api/agent/code-work", { method: "POST", body: { prompt, requestKey } });
}

/** La decision viaja ligada a la peticion concreta del coder, no solo como texto. */
export function decideCodeWork(item: CodeWorkItem, approve: boolean): Promise<AgentTask> {
  if (!item.approval) return Promise.reject(new Error(txt("Sin petición pendiente")));
  return apiFetch<AgentTask>(`/api/agent/tasks/${encodeURIComponent(item.taskId)}/input`, {
    method: "POST",
    body: { answer: approve ? txt("sí") : "no", fields: { requestId: item.approval.requestId, decision: approve ? "approve" : "deny" } },
  });
}
