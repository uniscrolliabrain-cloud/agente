import { randomUUID } from "node:crypto";
import type { AgentTask } from "../../../../../packages/domain/src/agent.ts";
import type { Store } from "../../db.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import type { EventBus } from "./bus.ts";

export const TASK_OUTCOME_PUBLICATIONS = "task-outcome-publications";
export type TaskOutcomeEvent = "task.completed" | "task.failed" | "task.waiting_input" | "task.waiting_approval";
export type OutcomeMarkedTask = AgentTask & { outcomePublicationId?: string | null };
export interface TaskOutcomePublication {
  id: string;
  tenantId: string;
  owner: string;
  taskId: string;
  type: TaskOutcomeEvent;
  payload: { taskId: string; title: string; result?: string; error?: string; question?: string };
  status: "pending" | "published";
  eventId?: string;
  failures: number;
}
type TaskStore = Store | TenantScopedStore;

export function outcomeEvent(status: AgentTask["status"]): TaskOutcomeEvent | undefined {
  switch (status) {
    case "succeeded": return "task.completed";
    case "failed": return "task.failed";
    case "waiting_input": return "task.waiting_input";
    case "waiting_approval": return "task.waiting_approval";
  }
}

export function outcomePayload(task: AgentTask, type: TaskOutcomeEvent): TaskOutcomePublication["payload"] {
  return {
    taskId: task.id, title: task.title.slice(0, 200),
    ...(type === "task.completed" && task.result ? { result: task.result.slice(0, 2000) } : {}),
    ...(type === "task.failed" && task.error ? { error: task.error.slice(0, 2000) } : {}),
    ...(type === "task.waiting_input" && task.question ? { question: task.question.slice(0, 2000) } : {}),
  };
}

/** A winning task CAS and its publication intent commit together. No handler,
 * provider or bus dispatch executes inside this transaction. */
export async function casTaskWithOutcome(
  db: TaskStore, owner: string, taskId: string, expected: Record<string, unknown>,
  patch: Partial<AgentTask>, enabled: boolean,
): Promise<OutcomeMarkedTask | null> {
  const type = patch.status && outcomeEvent(patch.status);
  if (!enabled || !type) return db.compareAndSwap<OutcomeMarkedTask>(owner, "tasks", taskId, expected,
    enabled && patch.status ? { ...patch, outcomePublicationId: null } : patch);
  const scope = currentTenantScope();
  if (!scope?.tenantId) throw Error("TASK_OUTCOME_SCOPE_REQUIRED");
  const id = randomUUID();
  return db.transaction(async () => {
    const next = await db.compareAndSwap<OutcomeMarkedTask>(owner, "tasks", taskId, expected,
      { ...patch, outcomePublicationId: id });
    if (!next) return null;
    if (next.tenantId !== scope.tenantId || next.id !== taskId || outcomeEvent(next.status) !== type)
      throw Error("TASK_OUTCOME_TRANSITION_MISMATCH");
    const intent: TaskOutcomePublication = {
      id, tenantId: next.tenantId, owner, taskId, type, payload: outcomePayload(next, type),
      status: "pending", failures: 0,
    };
    if (!await db.insertIfAbsent(owner, TASK_OUTCOME_PUBLICATIONS, intent))
      throw Error("TASK_OUTCOME_INTENT_CONFLICT");
    return next;
  });
}

/** Retry publication only. The durable bus receipt also covers a crash after
 * append and before the intent ACK. Concurrent drains converge on one event. */
export async function publishTaskOutcomeIntent(db: TaskStore, bus: EventBus, owner: string, intent: TaskOutcomePublication): Promise<string> {
  if (intent.owner !== owner || currentTenantScope()?.tenantId !== intent.tenantId ||
      intent.payload.taskId !== intent.taskId)
    throw Error("TASK_OUTCOME_INTENT_SCOPE_MISMATCH");
  const receipt = await bus.emit(owner, intent.type, { kind: "task", id: intent.taskId }, intent.payload, {
    tenantId: intent.tenantId, publicationKey: "task-transition:v2:" + intent.id,
  });
  if (!receipt.persisted || !receipt.id || receipt.tenantId !== intent.tenantId ||
      receipt.pendingCommit || receipt.commitOutcome === "unknown")
    throw Error("TASK_OUTCOME_PUBLICATION_UNACKNOWLEDGED");
  if (intent.status === "published" && intent.eventId !== receipt.id)
    throw Error("TASK_OUTCOME_ACK_CONFLICT");
  if (intent.status === "pending") {
    const updated = await db.compareAndSwap<TaskOutcomePublication>(owner, TASK_OUTCOME_PUBLICATIONS, intent.id,
      { status: "pending" }, { status: "published", eventId: receipt.id });
    if (!updated) {
      const current = await db.get<TaskOutcomePublication>(owner, TASK_OUTCOME_PUBLICATIONS, intent.id);
      if (current?.status !== "published" || current.eventId !== receipt.id)
        throw Error("TASK_OUTCOME_ACK_CONFLICT");
    }
  }
  return receipt.id;
}
