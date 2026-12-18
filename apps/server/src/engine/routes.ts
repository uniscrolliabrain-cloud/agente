import { TenantScopedStore } from "../db-tenant.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import { discoverCodeGitHubRepositories } from "./execution/code-github-inventory.ts";
import { CodeCampaignStore } from "./code-campaign-store.ts";
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import type {
  AgentIdentity,
  AgentMemory,
  AgentNotification,
} from "../../../../packages/domain/src/agent.ts";
// AGENT_ROLE_V2_ROUTE ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â el schema vive en el dominio para que ruta y tipo no divergan.
import { agentRoleSchema, type AgentRoleInput } from "../../../../packages/domain/src/agent.ts";
import { AppError } from "../errors.ts";
import { readTaskBoard } from "./task-board-read.ts";
import type { AgentService } from "./service.ts";
import type { AuthzDeps, PolicyContext } from "./authz/pdp.ts";

const text = z.string().trim().min(1).max(4000);
// MEMORY_FULL_SCHEMA ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â la UI edita category y tags; el route debe aceptarlos.
const memoryCategories = z.enum(["empresa","cliente","proceso","preferencia","rrhh","producto","otro"]);
// A1_MEMORY_PATCH_V2 - category y tags aceptan null para borrar; text opcional para patch parcial.
const memorySchema = z.object({
  text: text.optional(),
  source: z.string().trim().min(1).max(200).optional(),
  category: memoryCategories.nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(60)).max(30).nullable().optional(),
});
const goalPatchSchema = z.object({
  status: z.enum(["active", "paused", "completed"]).optional(),
  milestones: z
    .array(
      z.object({
        id: z.string().min(1).max(200),
        title: z.string().trim().min(1).max(200),
        done: z.boolean(),
      }),
    )
    .max(100)
    .optional(),
});

/** Minimal RFC 4180-style CSV parser: quoted fields with "" escapes, commas, CR/LF. */
const parseCsv = (csv: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const source = csv.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += char;
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\r") continue;
    else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
};

export function agentRoutes(
  service: AgentService,
  authz?: AuthzDeps,
  assignments?: import("./assignments/service.ts").AssignmentService,
): Hono<{ Variables: { owner: string; ctx: PolicyContext } }> {
  // APP_CTX_VARIABLE_V1 - `ctx` lo pone app.ts antes de montar estas rutas; sin
  // declararlo en Variables, c.get("ctx") se inferia como unknown/string.
  const app = new Hono<{ Variables: { owner: string; ctx: PolicyContext } }>();
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/", async (c) => c.json(await service.snapshot(c.get("owner"))));
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.get("/tasks", async (c) => {
    c.header("Cache-Control", "no-store");
    const cursor = z.object({cursorUpdatedAt:z.string().datetime({offset:true}).optional(),cursorId:z.string().min(1).max(200).optional()}).parse(c.req.query());
    return c.json(await readTaskBoard(service.db, authz, c.get("ctx"), c.get("owner"), cursor));
  });
  app.post("/tasks", async (c) => {
    const raw = await c.req.json();
    const origin = z.object({ origin: z.strictObject({
      threadId: z.string().min(1).max(200), runId: z.string().min(1).max(200),
      inputEventId: z.string().min(1).max(200),
    }).optional() }).parse(raw).origin;
    return c.json(await service.createTask(c.get("owner"), raw, undefined, false, origin), 201);
  });
  // CODE_WORK_LIST_V1 - trabajos de codigo del usuario (estado, pregunta pendiente, eventos).
  const campaignStore = (owner: string) => {
    const scope = currentTenantScope();
    if (!scope || scope.actorId !== owner || !(service.db instanceof TenantScopedStore))
      throw new AppError("CODE_CAMPAIGN_SCOPE_DENIED", 403);
    return new CodeCampaignStore(service.db, scope.tenantId, owner);
  };
  // Campaign writes organize work only. Require current human project permission.
  const campaignWrite = async (owner: string, ctx: PolicyContext) => {
    const store = campaignStore(owner);
    if (!authz || ctx?.actor.kind !== "human" ||
        await authz.pdp.can(ctx, "update", "project", undefined, { ownerId: owner }) !== "allow")
      throw new AppError("CODE_CAMPAIGN_WRITE_DENIED", 403);
    return store;
  };
  app.post("/code-campaigns", async c => {
    const store = await campaignWrite(c.get("owner"), c.get("ctx"));
    const { requestId, campaign } = z.strictObject({ requestId: z.string().uuid(), campaign: z.unknown() }).parse(await c.req.json());
    const target=z.object({repositoryId:z.string(),branch:z.string(),baseline:z.string()}).parse(campaign);
    const scope=currentTenantScope();
    if(!scope)throw new AppError("CODE_REPOSITORY_SCOPE_DENIED",403);
    const repositories=await discoverCodeGitHubRepositories(scope.tenantId,c.get("owner"));
    if(!repositories.some(repo=>!repo.archived&&repo.repositoryId===target.repositoryId&&repo.branches.some(b=>b.name===target.branch&&b.head===target.baseline)))
      throw new AppError("CODE_CAMPAIGN_TARGET_NOT_VERIFIED",409);
    return c.json(await store.createCampaign(campaign, requestId), 201);
  });
  app.post("/code-campaigns/:id/state", async c => {
    const store = await campaignWrite(c.get("owner"), c.get("ctx"));
    const body = z.strictObject({ expectedVersion: z.number().int().positive(), state: z.enum(["active","paused","closed"]) }).parse(await c.req.json());
    return c.json(await store.setCampaignState(c.req.param("id"), body.expectedVersion, body.state));
  });
  app.post("/code-campaigns/:id/macroturns", async c => {
    const store = await campaignWrite(c.get("owner"), c.get("ctx"));
    const body = z.strictObject({ ordinal: z.number().int().positive(), objective: z.string(), expectedHead: z.string() }).parse(await c.req.json());
    return c.json(await store.planMacroturn({ ...body, campaignId: c.req.param("id") }), 201);
  });
  app.get("/code-repositories", async c => {
    const owner=c.get("owner");
    const scope=currentTenantScope();
    if(!scope||scope.actorId!==owner||!authz||c.get("ctx")?.actor.kind!=="human")throw new AppError("CODE_REPOSITORY_SCOPE_DENIED",403);
    c.header("Cache-Control","no-store");
    return c.json(await discoverCodeGitHubRepositories(scope.tenantId,owner));
  });
  app.get("/code-campaigns", async c => {
    c.header("Cache-Control", "no-store");
    return c.json(await campaignStore(c.get("owner")).listCampaigns());
  });
  app.get("/code-campaigns/:id/macroturns", async c => {
    c.header("Cache-Control", "no-store");
    return c.json(await campaignStore(c.get("owner")).listMacroturns(c.req.param("id")));
  });
  app.get("/code-work", async (c) => c.json(await service.listCodeWork(c.get("owner"))));
  // CODE_WORK_DELEGATE_V1 - encargo humano de un trabajo de codigo (con origen de turno opcional).
  app.post("/code-work", async (c) => {
    const raw = await c.req.json();
    const parsed = z.object({ origin: z.strictObject({
      threadId: z.string().min(1).max(200), runId: z.string().min(1).max(200),
      inputEventId: z.string().min(1).max(200),
    }).optional() }).passthrough().parse(raw);
    const { origin, ...body } = parsed;
    return c.json(await service.delegateCodeWork(c.get("owner"), body, origin), 201);
  });
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/tasks/:id", async (c) =>
    c.json(await service.detail(c.get("owner"), c.req.param("id"))),
  );
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/tasks/:id/control", async (c) => {
    const { action } = z
      .object({ action: z.enum(["pause", "resume", "cancel", "retry"]) })
      .parse(await c.req.json());
    return c.json(await service.control(c.get("owner"), c.req.param("id"), action));
  });
  // C1_REASSIGN_V1 - reasignar tarea a otro rol o usuario.
  // RECONCILE_ENDPOINT_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â reconciliar una acciÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³n en outcome_unknown.
  // El operador confirma si la acciÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³n externa se ejecutÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³ o no.
  // Ver: docs/audits/03-resiliencia/roadmap.md ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â§8.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/actions/:id/reconcile", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const body = z
      .object({
        outcome: z.enum(["executed", "not_executed"]),
        note: z.string().max(2000).optional(),
      })
      .parse(await c.req.json());

    const action = await service.db.get<{
      id: string;
      status: string;
      taskId?: string;
    }>(owner, "actions", id);
    if (!action) throw new AppError("Action not found", 404);
    if (action.status !== "outcome_unknown") {
      throw new AppError(
        `Only outcome_unknown actions can be reconciled (current: ${action.status})`,
        409,
      );
    }

    const nextStatus = body.outcome === "executed" ? "succeeded" : "failed";
    const note = body.note?.slice(0, 2000) ?? "";
    const result =
      body.outcome === "executed"
        ? `Reconciled by operator: executed${note ? ` ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ${note}` : ""}`
        : `Reconciled by operator: not executed${note ? ` ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ${note}` : ""}`;

    const updated = await service.db.compareAndSwap(
      owner,
      "actions",
      id,
      { status: "outcome_unknown" },
      { status: nextStatus, result, error: null },
    );
    if (!updated) throw new AppError("Action changed; refresh and retry", 409);

    await service.db.put(owner, "activity", {
      id: `reconcile-${id}-${Date.now()}`,
      actionId: id,
      title: "Action reconciled",
      detail: result,
      date: new Date().toISOString(),
      status: nextStatus,
    });

    if (action.taskId) {
      const task = await service.db.get<{ status: string }>(owner, "tasks", action.taskId);
      if (task?.status === "waiting_approval") {
        await service.db.compareAndSwap(
          owner,
          "tasks",
          action.taskId,
          { status: "waiting_approval" },
          { status: nextStatus === "succeeded" ? "queued" : "failed" },
        );
      }
    }

    return c.json(updated);
  });

  // C3_CANCEL_V1 - cancelar una accion programada.
  // ACTIONS_CANCEL_VERIFY_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â verificado como parte del bloque 06.
  // ACTIONS_RETRY_ENDPOINT_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â reintento controlado.
  // Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md.
  // FORCE_CANCEL_EXECUTING_V1 - cancelar accion en executing pasa a outcome_unknown.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/actions/:id/force-cancel", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const action = await service.db.get<{ id: string; status: string }>(owner, "actions", id);
    if (!action) throw new AppError("Action not found", 404);
    if (action.status !== "executing") {
      throw new AppError("Only executing actions can be force-cancelled", 409);
    }
    const updated = await service.db.compareAndSwap(
      owner,
      "actions",
      id,
      { status: "executing" },
      { status: "outcome_unknown", error: "Force-cancelled by user. Verify with provider." },
    );
    if (!updated) throw new AppError("Action changed", 409);
    return c.json(updated);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/actions/:id/retry", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const action = await service.actions.retry(owner, id);
    return c.json(action);
  });

  // ACTIONS_AUDIT_ENDPOINT_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â audit trail de una acciÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³n.
  // Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md.
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/actions/:id/audit", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const action = await service.db.get(owner, "actions", id);
    if (!action) throw new AppError("Action not found", 404);
    const entries = await service.db.list<{ actionId: string }>(owner, "action-audit", {
      limit: 200,
    });
    return c.json({
      actionId: id,
      audit: entries.filter((e) => e.actionId === id),
    });
  });
  // El endpoint cancela una acciÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³n scheduled si el usuario firmÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³.
  // Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/actions/:id/cancel", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const action = await service.db.get<{ id: string; status: string }>(owner, "actions", id);
    if (!action) throw new AppError("Action not found", 404);
    if (action.status !== "awaiting_review" && action.status !== "scheduled") {
      throw new AppError("Action cannot be cancelled", 409);
    }
    const cancelled = await service.db.compareAndSwap(
      owner,
      "actions",
      id,
      { status: action.status },
      { status: "cancelled" },
    );
    if (!cancelled) throw new AppError("Action cannot be cancelled", 409);
    return c.json({ ok: true });
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/tasks/:id/reassign", async (c) => {
    const body = z
      .object({ roleId: z.string().max(200).optional(), assignedTo: z.string().max(200).optional() })
      .parse(await c.req.json());
    const target = body.assignedTo ?? body.roleId;
    if (!target) throw new AppError("roleId or assignedTo required", 422);
    if (assignments) {
      const ctx = c.get("ctx");
      return c.json(await assignments.reassign(ctx, "task", c.req.param("id"), target));
    }
    const current = await service.db.get<{ id: string; assignedTo?: string; state?: Record<string, unknown> }>(c.get("owner"), "tasks", c.req.param("id"));
    if (!current) throw new AppError("Task not found", 404);
    const updated = await service.db.compareAndSwap<{
      id: string;
      assignedTo?: string;
      state?: Record<string, unknown>;
    }>(
      c.get("owner"),
      "tasks",
      c.req.param("id"),
      { state: current.state ?? {} },
      { assignedTo: target, state: { ...current.state, roleId: body.roleId ?? target } },
    );
    if (!updated) throw new AppError("Task not found", 404);
    return c.json(updated);
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/tasks/:id/escalate", async (c) => {
    const body = z
      .object({
        toUserId: z.string().min(1).max(200),
        reason: z.string().trim().min(1).max(2000),
      })
      .parse(await c.req.json());
    return c.json(
      await service.escalateTask(
        c.get("owner"),
        c.req.param("id"),
        body.toUserId,
        body.reason,
      ),
    );
  });
  // TASK_RECONCILE_V1 - reconcile por recurso, sin recargar.
  app.post("/tasks/:id/reconcile", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const body = z.object({ expectedVersion: z.number().int().positive(), resolution: z.enum(["client-retry", "server-merge", "human-review", "discard"]), note: z.string().max(2000).optional() }).parse(await c.req.json());
    const current = await service.db.get<{ version?: number }>(owner, "tasks", id);
    if (!current) throw new AppError("Task not found", 404);
    if ((current.version ?? 1) !== body.expectedVersion) throw new AppError("Conflict", 409, { current: String(current.version ?? 1), expected: String(body.expectedVersion) });
    const updated = await service.db.compareAndSwap(owner, "tasks", id, { version: body.expectedVersion }, { version: body.expectedVersion + 1 });
    if (!updated) throw new AppError("Conflict", 409);
    return c.json({ ok: true, task: updated, resolution: body.resolution });
  });

  // TASK_CONFLICT_VERSION_V1 - GET /tasks/:id/conflict.
  app.get("/tasks/:id/conflict", async (c) => {
    const owner = c.get("owner");
    const task = await service.db.get<{ version?: number; updatedAt: string }>(owner, "tasks", c.req.param("id"));
    if (!task) throw new AppError("Task not found", 404);
    return c.json({ current: task.version ?? null, updatedAt: task.updatedAt });
  });

  // GOAL_RECONCILE_V1 - reconcile por recurso.
  app.post("/goals/:id/reconcile", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const body = z.object({ expectedVersion: z.number().int().positive(), resolution: z.enum(["client-retry", "server-merge", "human-review", "discard"]), note: z.string().max(2000).optional() }).parse(await c.req.json());
    const current = await service.db.get<{ version?: number }>(owner, "goals", id);
    if (!current) throw new AppError("Goal not found", 404);
    if ((current.version ?? 1) !== body.expectedVersion) throw new AppError("Conflict", 409, { current: String(current.version ?? 1), expected: String(body.expectedVersion) });
    const updated = await service.db.compareAndSwap(owner, "goals", id, { version: body.expectedVersion }, { version: body.expectedVersion + 1 });
    if (!updated) throw new AppError("Conflict", 409);
    return c.json({ ok: true, goal: updated, resolution: body.resolution });
  });

  // GOAL_CONFLICT_VERSION_V1 - GET /goals/:id/conflict.
  app.get("/goals/:id/conflict", async (c) => {
    const owner = c.get("owner");
    const goal = await service.db.get<{ version?: number; updatedAt?: string }>(owner, "goals", c.req.param("id"));
    if (!goal) throw new AppError("Goal not found", 404);
    return c.json({ current: goal.version ?? null, updatedAt: goal.updatedAt ?? null });
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/tasks/:id/input", async (c) => {
    const body = z
      .object({
        answer: z.string().trim().min(1).max(12000),
        fields: z
          .record(z.string().min(1).max(300), z.union([z.string().max(12000), z.boolean()]))
          .optional(),
      })
      .parse(await c.req.json());
    return c.json(
      await service.answer(c.get("owner"), c.req.param("id"), body.answer, body.fields),
    );
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/goals", async (c) =>
    c.json(await service.createGoal(c.get("owner"), await c.req.json()), 201),
  );
  // GOAL_RUN_ENDPOINT_V1 - dispara el ciclo del orquestador.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/goals/:id/run", async (c) => {
    const owner = c.get("owner");
    const goalId = c.req.param("id");
    const goal = await service.db.get<import("../../../../packages/domain/src/goal.ts").Goal>(owner, "goals", goalId);
    if (!goal) throw new AppError("Goal not found", 404);
    const tenantId = await service.tenantService?.tenantIdFor(owner) ?? owner;
    const result = await service.orchestrator.runGoal(
      // GOAL_RUN_ACTOR_V1 - quien lanza el goal es el actor.
      { tenantId, owner, role: "user", requestId: "goal-run:" + goalId, goalId, actorId: owner },
      goal,
    );
    return c.json(result);
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/goals/:id", async (c) => {
    const body = goalPatchSchema.parse(await c.req.json());
    return c.json(await service.updateGoal(c.get("owner"), c.req.param("id"), body));
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/monitors", async (c) =>
    c.json(await service.createMonitor(c.get("owner"), await c.req.json()), 201),
  );
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/monitors/:id/control", async (c) => {
    const { action } = z
      .object({ action: z.enum(["pause", "resume", "stop", "check"]) })
      .parse(await c.req.json());
    return c.json(await service.controlMonitor(c.get("owner"), c.req.param("id"), action));
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/ideas/refresh", async (c) => c.json(await service.refreshIdeas(c.get("owner"))));
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/ideas/:id", async (c) => {
    const body = z
      .object({
        action: z.enum(["accept", "dismiss"]),
        prompt: z.string().trim().min(1).max(12000).optional(),
      })
      .parse(await c.req.json());
    return c.json(
      await service.decideIdea(c.get("owner"), c.req.param("id"), body.action, body.prompt),
    );
  });
  // A1_MEMORY_PATCH_V2 - crear memoria normaliza tags a lowercase.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/memories", async (c) => {
    const body = memorySchema.parse(await c.req.json());
    if (body.text === undefined) throw new AppError("Text is required", 422);
    const memory: AgentMemory = {
      id: randomUUID(),
      text: body.text,
      source: body.source ?? "You",
      ...(body.category !== undefined && body.category !== null
        ? { category: body.category }
        : {}),
      ...(body.tags !== undefined && body.tags !== null
        ? { tags: [...new Set(body.tags.map((x) => x.toLowerCase()))] }
        : {}),
      createdAt: new Date().toISOString(),
    };
    return c.json(await service.db.put(c.get("owner"), "memories", memory), 201);
  });
  // A1_MEMORY_PATCH_V2 - solo compareAndSwap, patch parcial, null -> undefined para no mentir al tipo.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/memories/:id", async (c) => {
    const body = memorySchema.parse(await c.req.json());
    const patch: Record<string, unknown> = {};
    if (body.text !== undefined) patch.text = body.text;
    if (body.source !== undefined) patch.source = body.source;
    // MEMORY_PATCH_NULL_CLEARS_V1 - antes `delete patch.category` borraba la
    // clave del patch, no del registro: un patch {category:null} quedaba vacio y
    // la ruta devolvia 422 "Empty memory patch" (el usuario no podia limpiar el
    // campo). El CAS de Postgres hace merge jsonb (data || patch), asi que
    // escribir null es la unica forma de limpiar sin una operacion nueva.
    if (body.category !== undefined) patch.category = body.category;
    if (body.tags !== undefined) {
      patch.tags = body.tags === null ? null : [...new Set(body.tags.map((x) => x.toLowerCase()))];
    }
    if (Object.keys(patch).length === 0) {
      throw new AppError("Empty memory patch", 422);
    }
    const memory = await service.db.compareAndSwap<AgentMemory>(
      c.get("owner"),
      "memories",
      c.req.param("id"),
      {},
      patch,
    );
    if (!memory) throw new AppError("Memory not found", 404);
    return c.json(memory);
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/memories/:id/forget", async (c) => {
    if (!(await service.db.take(c.get("owner"), "memories", c.req.param("id"))))
      throw new AppError("Memory not found", 404);
    return c.json({ ok: true });
  });
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/roles", async (c) => c.json(await service.listAgents(c.get("owner"))));

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/roles", async (c) => {
    // AGENT_ROLE_V2_ROUTE ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â se usa agentRoleSchema del dominio en vez de un z.object inline:
    // el inline solo aceptaba id/name/objetivo/sops/active, asi que un rol creado por aqui se
    // guardaba sin tone/avatar/memories mientras AgentRole los exige. Con el schema compartido,
    // la ruta y el tipo no pueden volver a divergir.
    const body: AgentRoleInput = agentRoleSchema.parse(await c.req.json());
    const owner = c.get("owner");
    const existing = await service.db.get(owner, "agent-roles", body.id);
    if (existing) throw new AppError("Agent role ya existe", 409);
    await service.db.put(owner, "agent-roles", body);
    return c.json(body, 201);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/identity", async (c) => {
    const body = z
      .object({
        name: z.string().trim().min(1).max(80),
        tone: z.enum(["warm", "concise", "thoughtful"]),
        avatar: z.enum(["sky", "sand", "lilac"]).optional(),
        showChatUpdates: z.boolean().optional(),
      })
      .parse(await c.req.json());
    const owner = c.get("owner");
    await service.ensure(owner);
    const identity = await service.db.compareAndSwap<AgentIdentity>(
      owner,
      "agent-settings",
      "identity",
      {},
      body,
    );
    if (!identity) throw new AppError("Agent identity changed; refresh and try again", 409);
    return c.json(identity);
  });
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  // NOTIF_TENANT_ENVELOPE_V1 - el panel tiene que poder verificar que la lista
  // que pinta es del tenant con el que autentico. Un array suelto obligaba al
  // cliente a fiarse de la cabecera X-Tenant-Id; el envelope lo hace explicito
  // y sale del mismo ctx que resolvio el owner.
  app.get("/notifications", async (c) => {
    const ctx = c.get("ctx");
    return c.json({
      tenantId: ctx?.tenantId ?? null,
      notifications: (await service.snapshot(c.get("owner"))).notifications,
    });
  });
  // NOTIF_ASSIGN_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â crear una notificaciÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³n dirigida a un usuario concreto.
  // Ver: docs/audits/04-multi-usuario-concurrente/miniaudit.md.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/notifications/direct", async (c) => {
    const owner = c.get("owner");
    const body = z
      .object({
        userId: z.string().min(1).max(200),
        title: z.string().min(1).max(200),
        body: z.string().min(1).max(2000),
        taskId: z.string().max(200).optional(),
      })
      .parse(await c.req.json());
    const notification = {
      id: `notif-direct-${crypto.randomUUID()}`,
      taskId: body.taskId,
      title: body.title,
      body: body.body,
      createdAt: new Date().toISOString(),
      read: false,
      assignedTo: body.userId,
    };
    await service.db.put(owner, "notifications", notification);
    return c.json(notification, 201);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/notifications/:id/read", async (c) => {
    // NOTIF_READ_CAS_V1 - solo si no estaba leida.
    const notification = await service.db.compareAndSwap<AgentNotification>(
      c.get("owner"),
      "notifications",
      c.req.param("id"),
      { read: false },
      { read: true },
    );
    if (!notification) throw new AppError("Notification not found", 404);
    return c.json(notification);
  });
  /**
   * Panel maestro de clientes: lista los directorios en `clientes/` con un resumen de
   * lo que provisionaria (SOPs, skills, memorias, usuarios). Solo lectura: los clientes
   * viven en el repo, no en la DB. No ejecuta provisioning ni toca la API.
   */
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/admin/clients", async (c) => {
    const { readdir, readFile, stat } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const root = join(process.cwd(), "clientes");
    let entries: string[] = [];
    try {
      const dirents = await readdir(root, { withFileTypes: true });
      entries = dirents.filter((d) => d.isDirectory() && !d.name.startsWith("_")).map((d) => d.name);
    } catch {
      return c.json({ clients: [] });
    }
    const clients = [];
    for (const name of entries) {
      const dir = join(root, name);
      const summary: Record<string, unknown> = { name };
      try {
        const config = JSON.parse(await readFile(join(dir, "config.json"), "utf8"));
        summary.displayName = config.name ?? name;
        summary.adminEmail = config.adminEmail ?? null;
      } catch {
        summary.configMissing = true;
      }
      for (const [folder, kind] of [
        ["sops", "sops"],
        ["skills", "skills"],
        ["docs", "docs"],
      ] as const) {
        try {
          const files = await readdir(join(dir, folder));
          summary[kind] = files.length;
        } catch {
          summary[kind] = 0;
        }
      }
      for (const file of ["memorias.json", "agentes.json", "users.json"]) {
        try {
          const value = JSON.parse(await readFile(join(dir, file), "utf8"));
          const key = file.replace(".json", "");
          summary[key] = Array.isArray(value) ? value.length : 0;
        } catch {
          summary[file.replace(".json", "")] = 0;
        }
      }
      try {
        const s = await stat(dir);
        summary.updatedAt = s.mtime.toISOString();
      } catch {}
      clients.push(summary);
    }
    return c.json({ clients });
  });
  // PUBLIC_ROLES_ENDPOINT ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â canon publico de los personajes para el repo de redes.
  // Solo expone id, name, tone, avatar, objetivo, roi e identidad. Nada interno.
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/roles/public", async (c) => c.json(await service.publicRoles(c.get("owner"))));
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/usage", async (c) => c.json(await service.usageSummary(c.get("owner"))));
  // TENANT_CACHE_ENDPOINT_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â debug de la cache de TenantService.
  // Ver: docs/audits/07-aislamiento-multi-tenant/miniaudit.md.
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/tenant/cache-stats", async (c) => {
    const ts = service.tenantService as unknown as {
      cacheSize?: () => number;
      invalidateAll?: () => void;
    };
    return c.json({
      cacheSize: typeof ts?.cacheSize === "function" ? ts.cacheSize() : null,
      ttlMs: Number(process.env.TENANT_CACHE_TTL_MS ?? "300000"),
    });
  });

  // TENANT_CACHE_ENDPOINT_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â invalidaciÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â³n explÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â­cita.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/tenant/cache-invalidate", async (c) => {
    const ts = service.tenantService as unknown as {
      invalidateAll?: () => void;
    };
    if (typeof ts?.invalidateAll === "function") ts.invalidateAll();
    return c.json({ ok: true });
  });
  // WORKER_STATUS_ENDPOINT_V1 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â estado del worker para operador.
  // Ver: docs/audits/05-motor-tareas-durable/roadmap.md ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â§8.
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/worker-status", async (c) => {
    const worker = service.worker as unknown as {
      running: boolean;
      lastTickAt?: string;
      activeSize?: () => number;
      getMaxActive?: () => number;
    };
    const activeCount =
      typeof worker.activeSize === "function" ? worker.activeSize() : null;
    const maxActive =
      typeof worker.getMaxActive === "function"
        ? worker.getMaxActive()
        : Number(process.env.WORKER_MAX_ACTIVE ?? "50");
    return c.json({
      running: worker.running,
      lastTickAt: worker.lastTickAt,
      active: activeCount,
      maxActive,
      leaseMs: Number(process.env.WORKER_LEASE_MS ?? "60000"),
      maxPerOwner: Number(process.env.WORKER_MAX_PER_OWNER ?? "10"),
    });
  });
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/search", async (c) => {
    const q = z.string().min(2).max(200).parse(c.req.query("q"));
    const limit = Math.min(Number(c.req.query("limit") ?? "30") || 30, 100);
    return c.json(await service.globalSearch(c.get("owner"), q, limit));
  });
  // FEEDBACK_ROUTE_V1 - el usuario deja feedback sobre un outcome.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/feedback", async (c) => {
    const owner = c.get("owner");
    const body = z.object({
      goalId: z.string().max(200).optional(),
      taskId: z.string().max(200).optional(),
      rating: z.enum(["useful", "not_useful", "neutral"]),
      comment: z.string().max(2000).optional(),
    }).parse(await c.req.json());
    const entry = {
      id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      tenantId: owner,
      owner,
      ...body,
      createdAt: new Date().toISOString(),
    };
    await service.db.put(owner, "feedback", entry);
    return c.json(entry, 201);
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/sample-page", async (c) => {
    if (service.config.mode !== "sample") throw new AppError("Not found", 404);
    const body = z.object({ text: z.string().max(100000) }).parse(await c.req.json());
    await service.db.put(c.get("owner"), "sample-pages", { id: "availability", text: body.text });
    return c.json({ ok: true });
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/sample-business-records", async (c) => {
    if (service.config.mode !== "sample") throw new AppError("Not found", 404);
    const rows = z.array(z.record(z.string(), z.unknown())).max(500).parse(await c.req.json());
    for (const row of rows) await service.db.put(c.get("owner"), "business-records", { id: String(row.id ?? randomUUID()), ...row });
    return c.json({ ok: true, count: rows.length });
  });
  // Owner-scoped business records, available in sample AND live modes.
  const businessRecordSchema = z.looseObject({
    id: z.string().trim().min(1).max(200),
  });
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/business-records", async (c) =>
    c.json(await service.db.list(c.get("owner"), "business-records")),
  );
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/business-records", async (c) => {
    const body = z
      .union([businessRecordSchema, z.array(businessRecordSchema).max(500)])
      .parse(await c.req.json());
    const rows = Array.isArray(body) ? body : [body];
    for (const row of rows)
      await service.db.put(c.get("owner"), "business-records", { ...row, id: row.id });
    return c.json({ ok: true, count: rows.length }, 201);
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.delete("/business-records/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    if (!(await service.db.get(owner, "business-records", id)))
      throw new AppError("Business record not found", 404);
    await service.db.remove(owner, "business-records", id);
    return c.json({ ok: true });
  });
  // CSV import: the first row is the header; every record gets a fresh uuid id and the body kind.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/business-records/import", async (c) => {
    const body = z
      .object({
        csv: z.string().min(1).max(4_000_000),
        kind: z.string().trim().min(1).max(100),
      })
      .parse(await c.req.json());
    const [header, ...data] = parseCsv(body.csv);
    const columns = header?.map((name) => name.trim()).filter((name) => name.length > 0) ?? [];
    if (!columns.length)
      throw new AppError("CSV must start with a header row of column names", 422);
    if (data.length > 1000) throw new AppError("CSV import accepts at most 1000 rows", 422);
    const owner = c.get("owner");
    let count = 0;
    for (const cells of data) {
      if (!cells.some((value) => value.trim() !== "")) continue;
      const values: Record<string, unknown> = {};
      columns.forEach((name, index) => {
        values[name] = cells[index] ?? "";
      });
      const record = { ...values, id: randomUUID(), kind: body.kind };
      await service.db.put(owner, "business-records", record);
      count++;
    }
    return c.json({ ok: true, count, kind: body.kind }, 201);
  });
  return app;
}

