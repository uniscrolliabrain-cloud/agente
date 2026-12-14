import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z, ZodError } from "zod";
import type { PatternLifecycle } from "../engine/execution/pattern-lifecycle.ts";
import { sopSchema, type SOP } from "../../../../packages/domain/src/sop.ts";
import type { Store } from "../db.ts";
import type { AgentService } from "../engine/service.ts";
import { AppError } from "../errors.ts";
import type { AuthzDeps } from "../engine/authz/pdp.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import { validateSopTrigger } from "../engine/sop-triggers.ts";

const TERMINAL = new Set(["succeeded", "failed", "cancelled"]);

// SOP_TENANT_SCOPED_V1 - las SOPs son datos del tenant (`tenantId:owner`), no
// globales. Aceptar el contrato minimo del store deja pasar tanto el store
// crudo como el TenantScopedStore, y permite montar estas rutas con el segundo:
// montadas con el crudo, el panel listaba 0 SOPs de un tenant ya provisionado
// porque escribia en una zona y leia en otra.
export type SopStore = Pick<Store, "get" | "list" | "put" | "remove" | "insertIfAbsent">;

// SOP_CRUD_LIFECYCLE_V1 (core-05 PS-03, S11) - campos que forman la definicion
// ejecutable. Cambiar cualquiera es una nueva revision: la version sube.
const DEFINITION_FIELDS = ["steps", "trigger", "allowedTools", "skillId"] as const;

export function sopRoutes(
  db: SopStore,
  agent: Pick<AgentService, "tenantService" | "patternCompiler" | "createTask"> &
    Partial<Pick<AgentService, "sopPatternPublications" | "patternDrafts" | "withUnpublishedSop">>,
  authz?: AuthzDeps,
  patternLifecycle?: PatternLifecycle,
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
  // Explicit human preparation; compilation stays a non-persisting preview.
  // Neither route stages, activates, assigns a role, or executes a SOP.
  const preparePattern = async (input: unknown, candidateId?: string) => {
    const scope = currentTenantScope();
    if (!scope) throw new AppError("Acceso denegado", 403);
    if (!agent.patternDrafts) throw new AppError("PATTERN_PREPARATION_UNAVAILABLE", 503);
    try {
      return candidateId === undefined
        ? await agent.patternDrafts.prepare(scope.tenantId, scope.actorId, input)
        : await agent.patternDrafts.prepareFromCandidate(scope.tenantId, scope.actorId, candidateId, input);
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error instanceof ZodError || (error instanceof Error && /^PATTERN_[A-Z_]+$/.test(error.message)))
        throw new AppError("Solicitud de preparación inválida", 422);
      throw error;
    }
  };
  app.post("/patterns/prepare", bodyLimit({ maxSize: 128_000 }), async (c) => {
    let input: unknown;
    try { input = await c.req.json(); }
    catch { throw new AppError("Solicitud de preparación inválida", 400); }
    return c.json(await preparePattern(input));
  });
  app.post("/patterns/candidates/:candidateId/prepare", bodyLimit({ maxSize: 128_000 }), async (c) => {
    const candidateId = c.req.param("candidateId");
    if (!candidateId || candidateId.length > 200) throw new AppError("Candidato inválido", 422);
    let input: unknown;
    try { input = await c.req.json(); }
    catch { throw new AppError("Solicitud de preparación inválida", 400); }
    return c.json(await preparePattern(input,candidateId));
  });
  const publicationRequest = z.strictObject({input:z.unknown(),draftDigest:z.string().regex(/^[a-f0-9]{64}$/),approvalId:z.string().min(1).max(200)});
  const publicationScope = () => {
    const scope=currentTenantScope();
    if(!scope) throw new AppError("Acceso denegado",403);
    if(!patternLifecycle) throw new AppError("PATTERN_PUBLICATION_UNAVAILABLE",503);
    return {...scope,owner:scope.actorId};
  };
  const publicationCall = async <T>(fn:()=>Promise<T>) => {
    try { return await fn(); }
    catch(error) {
      if(error instanceof AppError) throw error;
      if(error instanceof ZodError || (error instanceof Error && /^PATTERN_[A-Z_]+$/.test(error.message)))
        throw new AppError("Solicitud de publicación inválida o en conflicto",409);
      throw error;
    }
  };
  app.post("/patterns/stage",bodyLimit({maxSize:132_000}),async c=>{
    const scope=publicationScope();
    let raw:unknown;
    try { raw=await c.req.json(); } catch { throw new AppError("JSON inválido",400); }
    const request=publicationRequest.safeParse(raw);
    if(!request.success) throw new AppError("Solicitud de publicación inválida",422);
    const {input,draftDigest,approvalId}=request.data;
    return c.json(await publicationCall(()=>patternLifecycle!.stage(scope,input,draftDigest,approvalId)));
  });
  app.post("/patterns/activate",bodyLimit({maxSize:132_000}),async c=>{
    const scope=publicationScope();
    let raw:unknown;
    try { raw=await c.req.json(); } catch { throw new AppError("JSON inválido",400); }
    const request=publicationRequest.safeParse(raw);
    if(!request.success) throw new AppError("Solicitud de activación inválida",422);
    const {input,draftDigest,approvalId}=request.data;
    return c.json(await publicationCall(()=>patternLifecycle!.activate(scope,input,draftDigest,approvalId)));
  });
  app.get("/patterns/:draftDigest/reconcile",async c=>{
    c.header("Cache-Control","no-store");
    const scope=publicationScope();
    const draftDigest=c.req.param("draftDigest");
    if(!/^[a-f0-9]{64}$/.test(draftDigest)) throw new AppError("Digest inválido",422);
    return c.json(await publicationCall(()=>patternLifecycle!.reconcile(scope,draftDigest)));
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
  // SOP_CRUD_LIFECYCLE_V1 - un SOP con publicacion Pattern Factory es contenido
  // aprobado: el CRUD no lo edita ni lo borra (S11). Revisarlo es una nueva
  // publicacion, no un PUT.
  const assertNotPublished = async (owner: string, id: string) => {
    const scope = currentTenantScope();
    if (!agent.sopPatternPublications) return;
    if (!scope) throw new AppError("Acceso denegado",403);
    if ((await agent.sopPatternPublications(scope.tenantId, owner, id)).length > 0)
      throw new AppError("SOP_PATTERN_PUBLISHED: el SOP aprobado no se edita por CRUD", 409);
  };
  const withUnpublished = async <T>(owner:string,id:string,fn:()=>Promise<T>):Promise<T> => {
    if(agent.withUnpublishedSop) return agent.withUnpublishedSop(owner,id,fn);
    // Compatibility for isolated historical route fixtures only; createApp
    // always supplies the service transaction/lock above.
    await assertNotPublished(owner,id);
    return fn();
  };
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/", async (c) => {
    const parsed = sopSchema.parse(await c.req.json());
    // SOP_TRIGGER_VALIDATION_V1 - cron/regex invalidos se rechazan al guardar.
    validateSopTrigger(parsed.trigger);
    const at = new Date().toISOString();
    const sop = { ...parsed, createdAt: at, updatedAt: at };
    // SOP_CRUD_LIFECYCLE_V1 - crear no sobrescribe: antes un POST con un id
    // existente reemplazaba la definicion (incluida una aprobada).
    // A create also shares the publication lock. Existing legacy fixtures
    // historically allow seeding a SOP before simulating a publication.
    const owner=c.get("owner");
    const create=async()=>{
      if (!(await db.insertIfAbsent(owner, "sops", sop)))
        throw new AppError("SOP_ALREADY_EXISTS: usa PUT con If-Match para revisarlo", 409);
      return c.json(sop,201);
    };
    return agent.withUnpublishedSop ? agent.withUnpublishedSop(owner,sop.id,create) : create();
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.put("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    return withUnpublished(owner,id,async()=>{
    const ex = await db.get<SOP>(owner, "sops", id);
    if (!ex) throw new AppError("SOP not found", 404);
    // SOP_CRUD_LIFECYCLE_V1 - precondicion de revision obligatoria: el PUT era
    // un merge ciego que pisaba cambios concurrentes.
    const expected = c.req.header("if-match")?.replace(/^"|"$/g, "");
    if (!expected) throw new AppError("SOP_REVISION_REQUIRED: envia If-Match con el updatedAt leido", 428);
    if (expected !== ex.updatedAt) throw new AppError("SOP_REVISION_CONFLICT: el SOP cambio; vuelve a leerlo", 409);
    await assertNotPublished(owner, id);
    // SOP_CRUD_LIFECYCLE_V1 - el patch solo lleva las claves enviadas. Antes
    // `partial()` rellenaba los defaults del schema (active: true, version: 1,
    // category...), asi que un PUT que solo renombraba reactivaba el SOP.
    const raw = await c.req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new AppError("SOP patch must be an object", 422);
    const parsedPatch = sopSchema.partial().omit({ id: true }).parse(raw);
    const patch = Object.fromEntries(
      Object.entries(parsedPatch).filter(([key]) => Object.prototype.hasOwnProperty.call(raw, key)),
    ) as typeof parsedPatch;
    if (patch.version !== undefined && patch.version < ex.version)
      throw new AppError("SOP_VERSION_REGRESSION: la version no puede bajar", 422);
    const changed = DEFINITION_FIELDS.some((field) =>
      field in patch && JSON.stringify(patch[field as keyof typeof patch]) !== JSON.stringify(ex[field as keyof SOP]));
    const version = Math.max(patch.version ?? ex.version, changed ? ex.version + 1 : ex.version);
    const up = sopSchema.parse({ ...ex, ...patch, id, version });
    if (patch.trigger) validateSopTrigger(up.trigger);
    const saved = { ...up, createdAt: ex.createdAt, updatedAt: new Date().toISOString() };
    // Relectura justo antes de escribir: estrecha la ventana entre lectura y put.
    if ((await db.get<SOP>(owner, "sops", id))?.updatedAt !== ex.updatedAt)
      throw new AppError("SOP_REVISION_CONFLICT: el SOP cambio; vuelve a leerlo", 409);
    await db.put(owner, "sops", saved);
    return c.json(saved);
    });
  });
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.delete("/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    return withUnpublished(owner,id,async()=>{
    await assertNotPublished(owner, id);
    const tasks = await db.list<{ id: string; status: string; state?: { sopId?: string } }>(owner, "tasks");
    const active = tasks.filter((t) => !TERMINAL.has(t.status) && t.state?.sopId === id);
    if (active.length > 0)
      throw new AppError(`Cannot delete SOP: ${active.length} active task(s) still reference it`, 409);
    await db.remove(owner, "sops", id);
    return c.json({ ok: true });
    });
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
    // SOP_RUN_ENVELOPE_V1 (core-05 PS-06, S33) - antes un JSON invalido se
    // convertia en {} y el SOP arrancaba sin la entrada que el llamante creia
    // enviar. Cuerpo vacio = sin entrada; cuerpo presente debe ser un objeto
    // JSON con `input` objeto e `idempotencyKey` texto si vienen.
    const text = await c.req.text();
    let body: Record<string, unknown> = {};
    if (text.trim()) {
      let parsedBody: unknown;
      try { parsedBody = JSON.parse(text); }
      catch { throw new AppError("SOP_RUN_INVALID_JSON: el cuerpo no es JSON valido", 400); }
      if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody))
        throw new AppError("SOP_RUN_INVALID_ENVELOPE: el cuerpo debe ser un objeto", 422);
      body = parsedBody as Record<string, unknown>;
    }
    if (body.input !== undefined && (!body.input || typeof body.input !== "object" || Array.isArray(body.input)))
      throw new AppError("SOP_RUN_INVALID_ENVELOPE: input debe ser un objeto", 422);
    if (body.idempotencyKey !== undefined && (typeof body.idempotencyKey !== "string" || !body.idempotencyKey.trim() || body.idempotencyKey.length > 200))
      throw new AppError("SOP_RUN_INVALID_ENVELOPE: idempotencyKey debe ser texto (1-200)", 422);
    const userInput = (body.input ?? {}) as Record<string, unknown>;
    const idempotencyKey = body.idempotencyKey as string | undefined;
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