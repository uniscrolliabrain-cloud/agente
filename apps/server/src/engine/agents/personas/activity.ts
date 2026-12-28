// PERSONAS_ACTIVITY_V1 - activity log por persona.
//
// Deriva una lista de entradas legibles desde las tareas del owner.

import { howItWent, type AgentTask } from "../../../../../../packages/domain/src/agent.ts";
import type { Store } from "../../../db.ts";

export type ActivityKind = "success" | "working" | "failed" | "queued" | "scheduled" | "other";

export interface AgentActivityEntry {
  kind: ActivityKind;
  verb: string;
  subject: string;
  at: string;
  taskId?: string;
  detail?: string;
}

function toEntry(task: AgentTask): AgentActivityEntry {
  switch (task.status) {
    case "succeeded":
      return {
        kind: "success",
        verb: howItWent(task) === "partial" ? "hizo a medias" : howItWent(task) === "nothing" ? "no pudo hacer" : "completo",
        subject: task.title,
        at: task.updatedAt,
        taskId: task.id,
        ...(task.result ? { detail: task.result.slice(0, 600) } : {}),
      };
    case "running":
      return {
        kind: "working",
        verb: "esta trabajando en",
        subject: task.title,
        at: task.updatedAt,
        taskId: task.id,
      };
    case "failed":
      return {
        kind: "failed",
        verb: "fallo",
        subject: task.title,
        at: task.updatedAt,
        taskId: task.id,
        ...(task.error ? { detail: task.error.slice(0, 200) } : {}),
      };
    case "queued":
      return {
        kind: "queued",
        verb: "en cola",
        subject: task.title,
        at: task.updatedAt,
        taskId: task.id,
      };
    case "scheduled":
      return {
        kind: "scheduled",
        verb: "programado",
        subject: task.title,
        at: task.updatedAt,
        taskId: task.id,
      };
    default:
      return {
        kind: "other",
        verb: `en estado ${task.status}`,
        subject: task.title,
        at: task.updatedAt,
        taskId: task.id,
      };
  }
}

export async function activityForPersona(
  db: Store,
  owner: string,
  personaId: string,
  limit = 20,
): Promise<AgentActivityEntry[]> {
  const all = await db.list<AgentTask>(owner, "tasks", { limit: 500 });
  // CORE-13 F28: untagged work is not evidence of persona activity.
  const mine = all.filter(t => t.assignedTo === personaId || t.state?.roleId === personaId);
  mine.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return mine.slice(0, limit).map(toEntry);
}