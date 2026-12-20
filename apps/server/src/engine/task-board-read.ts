import type { AgentTask } from "../../../../packages/domain/src/agent.ts";
import { TenantScopedStore } from "../db-tenant.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import { AppError } from "../errors.ts";
import type { AuthzDeps, PolicyContext } from "./authz/pdp.ts";
import type { Store } from "../db.ts";

type Cursor = { cursorUpdatedAt?: string; cursorId?: string };
const PAGE = 50;

function taskFields(task: AgentTask) {
  return {
    id: task.id, title: task.title, kind: task.kind, status: task.status,
    assignedTo: task.assignedTo ?? null, goalId: task.goalId ?? null,
    createdAt: task.createdAt, updatedAt: task.updatedAt, nextRunAt: task.nextRunAt ?? null,
    actionId: task.actionId ?? null,
  };
}

export async function readTaskBoard(
  db: Store | TenantScopedStore, authz: AuthzDeps | undefined,
  ctx: PolicyContext | undefined, owner: string, cursor: Cursor,
) {
  const scope = currentTenantScope();
  if (!authz || !ctx || ctx.actor.kind !== "human" || ctx.actor.id !== owner || !scope ||
      scope.actorId !== owner || scope.tenantId !== ctx.tenantId || !(db instanceof TenantScopedStore)) {
    throw new AppError("Task board scope denied", 403);
  }
  const target = { ownerId: owner };
  const authorize = async () => {
    if (await authz.pdp.can(ctx, "read", "task", undefined, target) !== "allow") {
      throw new AppError("Task board access denied", 403);
    }
  };
  if (Boolean(cursor.cursorUpdatedAt) !== Boolean(cursor.cursorId)) throw new AppError("Invalid cursor", 422);
  await authorize();
  const rows = await db.listPaged<AgentTask>(owner, "tasks", { ...cursor, limit: PAGE + 1 });
  if (rows.some(row => row.data.tenantId !== ctx.tenantId)) throw new AppError("Task board scope mismatch", 409);
  const fields = rows.slice(0, PAGE).map(({ data }) => taskFields(data));
  const keys = Object.keys(fields[0] ?? {}) as Array<keyof ReturnType<typeof taskFields>>;
  // Every row in this page shares the same authenticated actor, owner target,
  // resource and columns. Ask the existing field filter once per boundary.
  const shape: Record<string, unknown> = Object.fromEntries(keys.map(key => [key, null]));
  const fieldMask = () => authz.fieldFilter.filter(ctx, "agentTask", shape, target);
  const before: Record<string, unknown> = keys.length ? await fieldMask() : {};
  const items = fields.map(row => Object.fromEntries(keys.map(key =>
    [key, before[key] === null ? row[key] : "[REDACTED]"],
  )));
  const after: Record<string, unknown> = keys.length ? await fieldMask() : {};
  if (keys.some(key => before[key] !== after[key])) throw new AppError("Task board access changed", 403);
  await authorize();
  const last = rows[PAGE - 1];
  return { tenantId: ctx.tenantId, items, nextCursor: rows.length > PAGE && last
    ? { cursorUpdatedAt: last.updatedAt, cursorId: last.data.id } : null };
}
