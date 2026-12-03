import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { ZodError } from "zod";
import { sopSchema, type SOP } from "../../../../packages/domain/src/sop.ts";
import type { Store } from "../db.ts";
import type { AgentService } from "../engine/service.ts";
import { AppError } from "../errors.ts";
import type { AuthzDeps } from "../engine/authz/pdp.ts";
import { currentTenantScope } from "../tenant-scope.ts";

const TERMINAL = new Set(["succeeded", "failed", "cancelled"]);

// SOP_TENANT_SCOPED_V1 - las SOPs son datos del tenant (`tenantId:owner`), no
// globales. Aceptar el contrato minimo del store deja pasar tanto el store
// crudo como el TenantScopedStore, y permite montar estas rutas con el segundo:
// montadas con el crudo, el panel listaba 0 SOPs de un tenant ya provisionado
// porque escribia en una zona y leia en otra.
export type SopStore = Pick<Store, "get" | "list" | "put" | "remove">;

export function sopRoutes(
  db: SopStore,
  agent: Pick<AgentService, "tenantService" | "patternCompiler" | "createTask">,
  authz?: AuthzDeps,
) {
  const app = new Hono<{ Variables: { owner: string } }>();
  // Compilation produces an inactive proposal. Publication is a separate operation.
  app.post("/patterns/compile", bodyLimit({ maxSize: 128_000 }), async (c) => {
    const scope = currentTenantScope();
    const tenants = agent.tenantService;
    if (!scope || !tenants) throw new AppError("Acceso denegado", 403);
    const authorize = async () => {
      const membership = await tenants.findMembership(scope.actorId, scope.tenantId);
      if (membership?.role !== "owner" || (await tenants.tenantState(scope.tenantId)).suspended)
        throw new AppError("Acceso denegado", 403);
    };
    await authorize();
    let input: unknown;
    try { input = await c.req.json(); }
    catch { throw new AppError("Solicitud de compilación inválida", 400); }
    try {
      const proposal = await agent.patternCompiler.compile(scope.tenantId, input);
      await authorize();
      return c.json(proposal);
    } catch (error) {
      if (error instanceof ZodError || (error instanceof Error && /^PATTERN_[A-Z_]+$/.test(error.message)))
        throw new AppError("Solicitud de compilación inválida", 422);
      throw error;
    }
  });
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/", async (c) => c.json(await db.list(c.get("owner"), "sops")));
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/:id", async (c) => {
    const s = await db.get<SOP>(c.get("owner"), "sops", c.req.param("id"));
    if (!s) throw new AppError("SOP not found", 404);
    return c.json(s);
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/", async (c) => {
    const parsed = sopSchema.parse(await c.req.json());
    const sop = { ...parsed, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    await db.put(c.get("owner"), "sops", sop);
    return c.json(sop, 201);
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.put("/:id", async (c) => {
    const id = c.req.param("id");
    const ex = await db.get<SOP>(c.get("owner"), "sops", id);
    if (!ex) throw new AppError("SOP not found", 404);
    const patch = sopSchema.partial().omit({ id: true }).parse(await c.req.json());
    const up = { ...ex, ...patch, id, updatedAt: new Date().toISOString() };
    await db.put(c.get("owner"), "sops", up);
    return c.json(up);
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.delete("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    const tasks = await db.list<{ id: string; status: string; state?: { sopId?: string } }>(owner, "tasks");
    const active = tasks.filter((t) => !TERMINAL.has(t.status) && t.state?.sopId === id);
    if (active.length > 0)
      throw new AppError(`Cannot delete SOP: ${active.length} active task(s) still reference it`, 409);
    await db.remove(owner, "sops", id);
    return c.json({ ok: true });
  });
  // Real "api" trigger: external callers start this SOP by POSTing here.
  // ?force=1 lets an operator start a SOP whose trigger is manual, cron or email_subject.
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/:id/run", async (c) => {
    const owner = c.get("owner");
    const sopId = c.req.param("id");
    const sop = await db.get<SOP>(owner, "sops", sopId);
    if (!sop) throw new AppError("SOP not found", 404);
    if (!sop.active) throw new AppError("SOP is inactive", 409);
    const forced = c.req.query("force") === "1";
    if (sop.trigger.type !== "api" && !forced)
      throw new AppError(
        `SOP trigger is "${sop.trigger.type}"; only "api" SOPs can be started from this endpoint. ` +
          `Append ?force=1 to start it anyway.`,
        409,
      );
    const body = ((await c.req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
    const userInput =
      body.input && typeof body.input === "object" ? (body.input as Record<string, unknown>) : {};
    const idempotencyKey = typeof body.idempotencyKey === "string" ? body.idempotencyKey : undefined;
    const task = await agent.createTask(
      owner,
      {
        kind: "sop",
        title: sop.name,
        prompt: `API trigger for ${sop.name}`,
        // Records the SOP's real trigger so a forced run is not logged as an api trigger.
        input: { ...userInput, sopId: sop.id, trigger: { type: sop.trigger.type, forced } },
      },
      idempotencyKey ? `sop-api:${sop.id}:${idempotencyKey}` : undefined,
      false,
    );
    return c.json(task, 201);
  });
  return app;
}