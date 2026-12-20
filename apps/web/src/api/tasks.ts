import { apiFetch } from "./client";
import type { AgentTask, AgentWorkspace, TaskDetail } from "../types/api";

export type TaskOverview = Pick<AgentTask, "id" | "title" | "kind" | "status" | "createdAt" | "updatedAt">
  & { assignedTo?: string | null };

export interface TaskOverviewPage {
  items: TaskOverview[];
  worker?: AgentWorkspace["worker"];
  nextCursor: { cursorUpdatedAt: string; cursorId: string } | null;
}

export async function listTasks(signal?: AbortSignal): Promise<TaskOverviewPage> {
  return apiFetch<TaskOverviewPage>("/api/agent/tasks", { signal });
}

export async function getTaskDetail(id: string): Promise<TaskDetail> {
  return apiFetch<TaskDetail>(`/api/agent/tasks/${encodeURIComponent(id)}`);
}

export async function controlTask(
  id: string,
  action: "pause" | "resume" | "cancel" | "retry",
): Promise<AgentTask> {
  return apiFetch<AgentTask>(`/api/agent/tasks/${encodeURIComponent(id)}/control`, {
    method: "POST",
    body: { action },
  });
}

export async function answerTask(
  id: string,
  answer: string,
  fields?: Record<string, string | boolean>,
): Promise<AgentTask> {
  return apiFetch<AgentTask>(`/api/agent/tasks/${encodeURIComponent(id)}/input`, {
    method: "POST",
    body: { answer, ...(fields ? { fields } : {}) },
  });
}
