// COMPANY_ROUTES_V1 - espacio "Hoy" de una empresa.
//
// Dos necesidades del panel:
//   1. Ver de un vistazo lo que esta pasando en la empresa (agentes, tareas y
//      personas), sin abrir cinco vistas.
//   2. Que el OWNER de la empresa pueda dar de alta un agente o una persona.
//
// El rol de plataforma (`user.role`) no sirve para lo segundo: `owner` es un rol
// de EMPRESA (membership) y el permiso sale de la matriz de tenant
// (`members.manage`). El alta crea el usuario con rol de plataforma `user` y
// fija su empresa de entrada para que no tenga que hacer `switch-tenant`.

import { Hono } from "hono";
import type { ConfirmedMethodStore } from "./engine/cognition/v2/longitudinal/method-store.ts";
import { methodSourceDigest } from "./engine/cognition/v2/longitudinal/confirmed-method.ts";
import { notebookMethodKey } from "./engine/cognition/v2/longitudinal/notebook-method-key.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import { agntiaInitialBlocks } from "./agntia-notebook-seed.ts";
import {assertDomainPublicationScope, readPublishedDomain} from "./engine/capabilities/domain-publication.ts";
import { z } from "zod";
import { definitionSourceRequest, inspectDefinitionSource, previewNotebookDefinition, editorialSelectionsSchema, resolveEditorialDecision, assembleEditorialDefinition } from "./engine/business/notebook-definition.ts";
import type { AgentRole } from "../../../packages/domain/src/agent.ts";
import {
  resolveTenantCapabilityBundle,
  tenantCapabilityBundleSchema,
  type TenantCapabilityBundle,
} from "../../../packages/domain/src/capability.ts";
import type { AgentService } from "./engine/service.ts";
import { tenantAccess, type TenantRoleId } from "./engine/authz/tenant-permissions.ts";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { AppError } from "./errors.ts";
import { currentTenantScope } from "./tenant-scope.ts";
import { withTenantRls } from "./db-rls.ts";
import type { UserService } from "./users.ts";

interface CompanyActor {
  kind: string;
  id: string;
  userId?: string;
}

interface CompanyCtx {
  tenantId: string;
  owner: string;
  actor: CompanyActor;
}

interface StoredTask {
  id: string;
  title: string;
  kind: string;
  status: string;
  updatedAt: string;
  assignedTo?: string;
}

interface CompanyMember {
  userId: string;
  name: string;
  email: string;
  role: TenantRoleId;
  active: boolean;
}

const inviteSchema = z.object({
  email: z.email({ message: "El email no tiene un formato valido" }),
  name: z.string().trim().min(1).max(120).optional(),
  password: z.string().min(8, "La contrasena debe tener al menos 8 caracteres").max(200).optional(),
  // Never `owner`: una empresa tiene un owner y se cambia por operacion, no por
  // el mismo formulario que da de alta a un empleado.
  role: z.enum(["admin", "member"]).default("member"),
});

export function companyRoutes(
  service: AgentService,
  users: UserService,
  global: Store,
  config: Config,
  methods?: {store:ConfirmedMethodStore;identity:(tenantId:string,actorId:string)=>Promise<CognitiveIdentity>},
) {
  const app = new Hono<{ Variables: { owner: string; ctx: CompanyCtx } }>();

  /**
   * COMPANY_ACCESS_V1 - relee la membership fresca (el cache enruta, no
   * autoriza), comprueba el estado de la empresa y devuelve el rol de empresa.
   */
  const requireMembership = async (ctx: CompanyCtx) => {
    const tenantService = service.tenantService;
    if (!tenantService) throw new AppError("TenantService no disponible", 503);
    const actorUserId = ctx.actor.kind === "human" ? (ctx.actor.userId ?? ctx.actor.id) : ctx.actor.id;
    const membership = await tenantService.findMembership(actorUserId, ctx.tenantId);
    const access = tenantAccess({
      membership,
      state: await tenantService.tenantState(ctx.tenantId),
    });
    if (access.ok) return { tenantService, membership, role: access.role, actorUserId };

    // COMPANY_LEGACY_SINGLE_TENANT_V1 - un despliegue de una sola empresa no
    // tiene matriz de roles: el admin de plataforma es, de hecho, su owner.
    // Solo se admite donde ese modo existe y la empresa NO tiene memberships
    // durables; si las tiene, "sin fila" significa revocado y se mantiene 403.
    const legacy = config.mode === "sample" || config.authProvider === "session";
    const user = legacy ? await users.getById(actorUserId) : null;
    if (
      user?.role === "admin" &&
      !(await tenantService.hasDurableMemberships(ctx.tenantId).catch(() => true))
    ) {
      return { tenantService, membership: null, role: "owner" as TenantRoleId, actorUserId };
    }
    throw access.error;
  };

  const scanTenant = async <T>(kind: string, tenantId: string, limit: number): Promise<Array<{ owner: string; value: T }>> =>
    global.scanByOwnerPrefix<T>(kind, `${tenantId}:`, limit);

  // Editorial notebook only. Owner-only until a fine-grained document policy exists.
  // Never publish, execute, or interpret the text as runtime authority.
  const notebookId = z.string().regex(/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/);
  const notebookBlock = z.strictObject({
    id: z.string().min(1).max(100).regex(/^[A-Za-z0-9_-]+$/),
    kind: z.enum(["text","heading","list","quote","link"]),
    text: z.string().max(20000),
  });
  const notebookInput = z.strictObject({
    expectedVersion: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER-1),
    blocks: z.array(notebookBlock).min(1).max(256),
  }).refine(v=>new Set(v.blocks.map(b=>b.id)).size===v.blocks.length && v.blocks.reduce((n,b)=>n+b.text.length,0)<=200000,{message:"Documento demasiado grande o bloques duplicados"});
  type NotebookRecord={id:string;tenantId:string;version:number;blocks:z.infer<typeof notebookBlock>[];updatedAt:string;updatedBy:string};
  const notebookAccess=async(ctx:CompanyCtx,owner:string)=>{
    const scope=currentTenantScope();
    if(!ctx||ctx.actor.kind!=="human"||!scope||scope.tenantId!==ctx.tenantId||scope.actorId!==ctx.actor.id||owner!==(ctx.actor.userId??ctx.actor.id))throw new AppError("Acceso denegado",403);
    const access=await requireMembership(ctx);
    const user=await users.getById(access.actorUserId);
    if(access.membership?.role!=="owner"||access.actorUserId!==owner||!user?.active)throw new AppError("Solo el propietario puede acceder al cuaderno",403);
    return access.actorUserId;
  };
  const notebookKey=(tenantId:string)=>tenantId+":"+tenantId;
  const notebookKind="company-notebook-pages";
  app.get("/notebook/:id",async c=>{
    c.header("Cache-Control","no-store");
    const ctx=c.get("ctx"),owner=c.get("owner"),id=notebookId.parse(c.req.param("id"));
    await notebookAccess(ctx,owner);
    const record=await withTenantRls(global,ctx.tenantId,()=>global.get<NotebookRecord>(notebookKey(ctx.tenantId),notebookKind,id));
    await notebookAccess(ctx,owner);
    if(record&&(record.tenantId!==ctx.tenantId||record.id!==id))throw new AppError("Documento fuera de ámbito",409);
    return c.json({tenantId:ctx.tenantId,id,version:record?.version??0,blocks:record?.blocks??null});
  });
  // Explicit owner action; seed absent pages only. GET remains read-only.
  app.post("/notebook/initialize-agntia",async c=>{
    c.header("Cache-Control","no-store");
    const ctx=c.get("ctx"),owner=c.get("owner");
    await notebookAccess(ctx,owner);
    if(ctx.tenantId!=="agntia")throw new AppError("Inicialización no disponible para esta empresa",403);
    let created=0,existing=0;
    for(const category of ["informacion","identidad","objetivos","relaciones","equipo","procesos","recursos","resultados"]){
      for(let index=1;index<=8;index++){
        const id=notebookId.parse(category+"-0"+index);
        const blocks=agntiaInitialBlocks(ctx.tenantId,id);
        if(!blocks)throw new AppError("Ejercicio inicial no disponible",500);
        const input=notebookInput.parse({expectedVersion:0,blocks});
        const actorId=await notebookAccess(ctx,owner);
        const saved=await withTenantRls(global,ctx.tenantId,()=>global.insertIfAbsent(notebookKey(ctx.tenantId),notebookKind,{id,tenantId:ctx.tenantId,version:1,blocks:input.blocks,updatedAt:new Date().toISOString(),updatedBy:actorId} satisfies NotebookRecord));
        if(saved)created++;else existing++;
      }
    }
    await notebookAccess(ctx,owner);
    return c.json({tenantId:ctx.tenantId,created,existing});
  });

  app.put("/notebook/:id",async c=>{
    c.header("Cache-Control","no-store");
    const ctx=c.get("ctx"),owner=c.get("owner"),id=notebookId.parse(c.req.param("id"));
    await notebookAccess(ctx,owner);
    const input=notebookInput.parse(await c.req.json());
    const actorId=await notebookAccess(ctx,owner);
    const saved=await withTenantRls(global,ctx.tenantId,async()=>{
      const record:NotebookRecord={id,tenantId:ctx.tenantId,version:input.expectedVersion+1,blocks:input.blocks,updatedAt:new Date().toISOString(),updatedBy:actorId};
      return input.expectedVersion===0
        ?global.insertIfAbsent(notebookKey(ctx.tenantId),notebookKind,record)
        :global.compareAndSwap<NotebookRecord>(notebookKey(ctx.tenantId),notebookKind,id,{tenantId:ctx.tenantId,id,version:input.expectedVersion},record);
    });
    if(!saved)throw new AppError("El documento cambió en otra sesión. Conserva tu borrador y revisa la versión guardada.",409);
    return c.json({tenantId:ctx.tenantId,id,version:saved.version,blocks:saved.blocks});
  });

  // Explicit human-only method actions; no chat/tool mutation path.
  const methodContext=async(ctx:CompanyCtx,owner:string,id:string)=>{
    const actor=await notebookAccess(ctx,owner);
    if(!methods)throw new AppError("Confirmación de método no disponible",503);
    return {store:methods.store,identity:await methods.identity(ctx.tenantId,actor),key:notebookMethodKey(id)};
  };
  app.get("/notebook/:id/method",async c=>{
    c.header("Cache-Control","no-store");
    const ctx=c.get("ctx"),owner=c.get("owner"),id=notebookId.parse(c.req.param("id"));
    const {store,identity,key}=await methodContext(ctx,owner,id);
    const head=await store.readHead(identity,key);
    const current=await store.readCurrent(identity,key);
    await notebookAccess(ctx,owner);
    return c.json({tenantId:ctx.tenantId,id,head,current:current?{source:current.source,revision:current.revision}:null});
  });
  app.post("/notebook/:id/method",async c=>{
    c.header("Cache-Control","no-store");
    const ctx=c.get("ctx"),owner=c.get("owner"),id=notebookId.parse(c.req.param("id"));
    const {store,identity,key}=await methodContext(ctx,owner,id);
    const input=z.discriminatedUnion("action",[
      z.strictObject({action:z.literal("confirm_method"),expectedRevision:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER-1),
        sourceRevision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),blockId:notebookBlock.shape.id,text:z.string().min(1).max(20000)}),
      z.strictObject({action:z.literal("withdraw_method"),expectedRevision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER-1)}),
    ]).parse(await c.req.json());
    try{
      if(input.action==="withdraw_method")await store.withdraw(identity,{...key,...input});
      else {
        const {text,sourceRevision,blockId,expectedRevision}=input;
        // The digest binds the literal reviewed UI text; Store independently
        // resolves the persisted block and rejects any mismatch.
        await store.confirm(identity,{...key,action:"confirm_method",documentId:id,sourceRevision,blockId,expectedRevision,
          sourceDigest:methodSourceDigest({tenantId:ctx.tenantId,documentId:id,revision:sourceRevision,blockId,text})});
      }
    }catch(error){
      if(error instanceof Error && /^METHOD_/.test(error.message))
        throw new AppError("El método, sus permisos o su fuente cambiaron; vuelve a leer antes de confirmar",409);
      throw error;
    }
    await notebookAccess(ctx,owner);
    return c.json({tenantId:ctx.tenantId,id,head:await store.readHead(identity,key)});
  });

  // Read-only editorial evidence for a specific saved revision. No publication.
  app.get("/notebook/:id/definition-source", async c => {
    c.header("Cache-Control", "no-store");
    const ctx = c.get("ctx"), owner = c.get("owner");
    await notebookAccess(ctx, owner);
    const input = definitionSourceRequest.parse({
      exerciseId: c.req.param("id"), revision: Number(c.req.query("revision")),
    });
    const read = () => withTenantRls(global, ctx.tenantId, () =>
      global.get<NotebookRecord>(notebookKey(ctx.tenantId), notebookKind, input.exerciseId));
    const first = await read();
    await notebookAccess(ctx, owner);
    const latest = await read();
    await notebookAccess(ctx, owner);
    let source, verified;
    try {
      source = inspectDefinitionSource(first, ctx.tenantId, input.exerciseId, input.revision);
      verified = inspectDefinitionSource(latest, ctx.tenantId, input.exerciseId, input.revision);
    } catch {
      throw new AppError("La revisión del documento no está disponible o ha cambiado", 409);
    }
    if (JSON.stringify(source) !== JSON.stringify(verified))
      throw new AppError("La revisión del documento cambió", 409);
    return c.json({tenantId:ctx.tenantId, ...verified});
  });

  // Explicit editorial preview; the client cannot supply the trusted catalog.
  app.post("/notebook/:id/definition-preview", async c => {
    c.header("Cache-Control", "no-store");
    const ctx = c.get("ctx"), owner = c.get("owner");
    await notebookAccess(ctx, owner);
    const input = z.strictObject({
      revision:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
      sourceDigest:z.string().regex(/^[a-f0-9]{64}$/),
      definition:z.unknown(),
      selections:editorialSelectionsSchema.default([]),
    }).parse(await c.req.json());
    const exerciseId = notebookId.parse(c.req.param("id"));
    const readSource = async () => {
      const row = await withTenantRls(global,ctx.tenantId,()=>global.get<NotebookRecord>(
        notebookKey(ctx.tenantId),notebookKind,exerciseId));
      try {
        const source = inspectDefinitionSource(row,ctx.tenantId,exerciseId,input.revision);
        if (!("sourceDigest" in source) || source.sourceDigest !== input.sourceDigest)
          throw Error("SOURCE_CHANGED");
        return source;
      } catch {
        throw new AppError("La revisión del documento cambió o no está disponible",409);
      }
    };
    const readDomain = async () => {
      try {
        const record = await readPublishedDomain(global,ctx.tenantId);
        return {id:record.id,revision:record.version,digest:record.digest,kind:"native_domain" as const};
      } catch(error) {
        if(error instanceof Error && error.message==="VIVA_DOMAIN_PUBLICATION_REQUIRED") return null;
        throw error;
      }
    };
    const source = await readSource();
    const effectiveDomain = await readDomain();
    const readCatalog = async () => {
      const decisions = [];
      for(const selection of input.selections){
        const row = await withTenantRls(global,ctx.tenantId,()=>global.get<NotebookRecord>(
          notebookKey(ctx.tenantId),notebookKind,selection.exerciseId));
        try { decisions.push(resolveEditorialDecision(row,ctx.tenantId,selection)); }
        catch { throw new AppError("Una decisión seleccionada no está disponible o ha cambiado",409); }
      }
      return decisions;
    };
    const decisions = await readCatalog();
    const verifiedCatalog = decisions.map(d=>d.entry);
    let preview;
    try {
      const candidate = assembleEditorialDefinition(input.definition,ctx.tenantId,decisions);
      preview = previewNotebookDefinition({source,tenantId:ctx.tenantId,
        definition:candidate,verifiedCatalog,effectiveDomain});
    } catch {
      throw new AppError("Definición fuera de ámbito o inválida",422);
    }
    await notebookAccess(ctx,owner);
    await readSource();
    const latestDomain = await readDomain();
    const latestDecisions = await readCatalog();
    await notebookAccess(ctx,owner);
    if(JSON.stringify(decisions)!==JSON.stringify(latestDecisions))
      throw new AppError("Las decisiones cambiaron durante la revisión",409);
    if(JSON.stringify(effectiveDomain)!==JSON.stringify(latestDomain))
      throw new AppError("La publicación efectiva cambió durante la revisión",409);
    return c.json({tenantId:ctx.tenantId,preview,
      catalogCoverage:"editorial-selected-only",decisions,publicationChanged:false});
  });

  app.put("/capability-bundle", async (c) => {
    const ctx = c.get("ctx");
    if (!ctx || ctx.actor.kind !== "human") throw new AppError("Acceso denegado", 403);
    const authorize = async () => {
      const access = await requireMembership(ctx);
      if (access.membership?.role !== "owner") throw new AppError("Acceso denegado", 403);
      return access.actorUserId;
    };
    await authorize();
    // CAPABILITY_BUNDLE_PUBLISHED_MODE_V1 - en modo published la seleccion activa
    // forma parte de una publicacion de dominio aprobada (bundle + history +
    // digest). Un PUT directo dejaba `active` sin publicacion y la siguiente
    // resolucion fallaba con VIVA_DOMAIN_PUBLICATION_DRIFT (C06). Se rechaza
    // antes de escribir; el cambio va por la publicacion aprobada.
    if (service.capabilityMode === "published")
      throw new AppError("CAPABILITY_BUNDLE_PUBLICATION_REQUIRED: en este despliegue la selección se cambia publicando una revisión aprobada", 409);
    const input = z.strictObject({
      expectedVersion: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER - 1),
      capabilityIds: tenantCapabilityBundleSchema.shape.capabilityIds,
    }).parse(await c.req.json());
    const bundle = tenantCapabilityBundleSchema.parse({
      id: "active", tenantId: ctx.tenantId, version: input.expectedVersion + 1,
      capabilityIds: input.capabilityIds,
    });
    const registered = await service.capabilities.list();
    try { resolveTenantCapabilityBundle(bundle, ctx.tenantId, registered); }
    catch { throw new AppError("La selección contiene una capacidad no registrada", 422); }

    await global.transaction(async (tx) => {
      const actorId = await authorize();
      if (service.capabilityMode === "published") throw new AppError("CAPABILITY_BUNDLE_PUBLICATION_REQUIRED", 409);
      assertDomainPublicationScope(global,ctx.tenantId);
      // Serialize with the existing publication writer even when this process
      // runs in a legacy/tenant profile: a published head cannot be detached.
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", ["viva-domain:"+ctx.tenantId]);
      if (await tx.get<unknown>(ctx.tenantId,"domain-publications","active"))
        throw new AppError("CAPABILITY_BUNDLE_PUBLICATION_REQUIRED",409);
      if (await authorize() !== actorId) throw new AppError("Acceso denegado",403);
      const saved = input.expectedVersion === 0
        ? await tx.insertIfAbsent(ctx.tenantId, "capability-bundles", bundle)
        : await tx.compareAndSwap<TenantCapabilityBundle>(ctx.tenantId, "capability-bundles", "active",
            { tenantId: ctx.tenantId, version: input.expectedVersion }, bundle);
      if (!saved) throw new AppError("La versión del bundle cambió", 409);
      const history = { ...bundle, id: String(bundle.version), actorId, createdAt: new Date().toISOString() };
      if (!await tx.insertIfAbsent(ctx.tenantId, "capability-bundle-revisions", history))
        throw new AppError("La revisión del bundle ya existe", 409);
    });
    return c.json(bundle);
  });

  // Read-only pilot: descriptive publication metadata, not execution eligibility.
  app.get("/compilation-status", async (c) => {
    c.header("Cache-Control","no-store");
    const ctx=c.get("ctx"), scope=currentTenantScope();
    if(!ctx||ctx.actor.kind!=="human"||!scope||scope.tenantId!==ctx.tenantId||scope.actorId!==ctx.actor.id||c.get("owner")!==(ctx.actor.userId??ctx.actor.id))throw new AppError("Acceso denegado",403);
    const before=await requireMembership(ctx);
    if(!before.membership||before.membership.role!=="owner")throw new AppError("Acceso denegado",403);
    let publication:{state:"published";version:number;digest:string;capabilityCount:number}|{state:"unavailable"};
    let catalog: {state:"not_checked"|"unavailable"|"inconsistent"} | {state:"resolved"|"incomplete";version:number;publicationDigest:string;contractCount:number;executorCount:number} = {state:"not_checked"};
    try{
      const record=await readPublishedDomain(global,ctx.tenantId);
      publication={state:"published",version:record.version,digest:record.digest,capabilityCount:record.plan.capabilityBundle.capabilityIds.length};
      if(service.capabilityMode==="published"){
        try {
          const bundle=await service.tenantCapabilities.resolveBundle(ctx.tenantId,true);
          if(bundle.version!==record.version||bundle.publicationDigest!==record.digest)throw Error("VIVA_DOMAIN_CHANGED");
          const contractCount=bundle.capabilities.length;
          const executorCount=bundle.capabilities.filter(cap=>typeof service.toolExecutors.get(cap.id)?.run==="function").length;
          catalog={state:contractCount===executorCount?"resolved":"incomplete",version:bundle.version,publicationDigest:record.digest,contractCount,executorCount};
        } catch(error) {
          if(!(error instanceof Error)||!["VIVA_DOMAIN_CONTRACT_DIGEST_REQUIRED","VIVA_DOMAIN_CONTRACT_DRIFT","TENANT_CAPABILITY_UNKNOWN","TENANT_CAPABILITY_REGISTRY_DUPLICATE"].includes(error.message))throw error;
          catalog={state:"inconsistent"};
        }
        // Also fence the negative result against a concurrent new publication.
        if((await readPublishedDomain(global,ctx.tenantId)).digest!==record.digest)throw Error("VIVA_DOMAIN_CHANGED");
      }
    }catch(error){
      if(!(error instanceof Error)||error.message!=="VIVA_DOMAIN_PUBLICATION_REQUIRED")throw error;
      publication={state:"unavailable"};
      catalog={state:"unavailable"};
    }
    const after=await requireMembership(ctx);
    if(!after.membership||after.membership.role!=="owner"||after.actorUserId!==before.actorUserId)throw new AppError("Acceso denegado",403);
    c.header("Cache-Control","no-store");
    return c.json({tenantId:ctx.tenantId,authority:"none",publication,catalog,activation:"unknown",readiness:"unknown"});
  });

  // GET /api/company -> estado de la empresa para el espacio "Hoy".
  app.get("/", async (c) => {
    const ctx = c.get("ctx");
    const { tenantService, role } = await requireMembership(ctx);

    const registry = await global
      .get<{ displayName?: string }>("system", "tenant-membership", ctx.tenantId)
      ;

    // Personas: la lista de usuarios es global, la pertenencia a la empresa no.
    const allUsers = await users.list();
    const members: CompanyMember[] = [];
    for (const user of allUsers) {
      const memberships = await tenantService.membershipsFor(user.id);
      const hit = memberships.find((row) => row.tenantId === ctx.tenantId);
      if (!hit) continue;
      members.push({
        userId: user.id,
        name: user.name,
        email: user.email,
        role: hit.role,
        active: user.active,
      });
    }
    members.sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name));

    const roles = await scanTenant<AgentRole>("agent-roles", ctx.tenantId, 500);
    const agents = roles.map(({ owner, value }) => ({
      id: value.id,
      name: value.name,
      active: Boolean(value.active),
      owner: peelOwner(owner, ctx.tenantId),
    }));

    const taskRows = await scanTenant<StoredTask>("tasks", ctx.tenantId, 501);
    const tasks = taskRows.slice(0,500).map(({ owner, value }) => ({
      id: value.id,
      title: value.title,
      kind: value.kind,
      status: value.status,
      updatedAt: value.updatedAt,
      ...(value.assignedTo ? { assignedTo: value.assignedTo } : {}),
      owner: peelOwner(owner, ctx.tenantId),
    }));
    // scanByOwnerPrefix devuelve orden ascendente por updated_at: las ultimas
    // filas son las mas recientes.
    tasks.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

    const count = (predicate: (task: (typeof tasks)[number]) => boolean) => tasks.filter(predicate).length;

    await requireMembership(ctx);
    return c.json({
      tenant: {
        id: ctx.tenantId,
        name: registry?.displayName ?? ctx.tenantId,
      },
      role,
      canManageMembers: role === "owner",
      members,
      agents,
      tasks: {
        coverage: "bounded-sample",
        total: tasks.length,
        running: count((task) => task.status === "running"),
        waiting: count((task) => task.status === "waiting_approval" || task.status === "waiting_input"),
        succeeded: count((task) => task.status === "succeeded"),
        failed: count((task) => task.status === "failed"),
        recent: tasks.slice(0, 20),
      },
    });
  });

  // POST /api/company/members -> el owner da de alta a una persona en SU empresa.
  //
  // Acepta un email ya registrado (solo anade la membership) o crea la cuenta
  // con email + password. En ambos casos deja la empresa como empresa de
  // entrada si la persona no tenia una, para que su primer login caiga aqui sin
  // pasar por /api/auth/switch-tenant.
  app.post("/members", async (c) => {
    const ctx = c.get("ctx");
    const { tenantService, role } = await requireMembership(ctx);
    if (role !== "owner") {
      throw new AppError("Solo el owner de la empresa puede dar de alta personas", 403, {
        code: "PERMISSION_DENIED",
        permission: "members.manage",
      });
    }

    const body = inviteSchema.parse(await c.req.json());
    const existing = await users.getByEmail(body.email);

    let user = existing;
    let created = false;
    if (!user) {
      if (!body.name) throw new AppError("Falta el nombre", 422, { name: "El nombre es obligatorio" });
      if (!body.password)
        throw new AppError("Falta la contrasena", 422, { password: "La contrasena es obligatoria" });
      user = await users.create({
        email: body.email,
        name: body.name,
        password: body.password,
        role: "user",
      });
      created = true;
    }

    const membership = await tenantService.addMembership(user.id, ctx.tenantId, body.role);

    // Empresa de entrada: solo si la persona no tiene ya una primaria. Mover la
    // empresa de alguien que ya trabaja en otra seria un efecto colateral que el
    // owner de esta empresa no puede provocar.
    const primary = await global
      .get<{ tenantId?: string }>(user.id, "tenant-membership", "default")
      .catch(() => null);
    if (!primary?.tenantId) await tenantService.setMembership(user.id, ctx.tenantId);

    return c.json(
      {
        ok: true,
        created,
        tenantId: ctx.tenantId,
        user: { id: user.id, email: user.email, name: user.name },
        role: membership.role,
      },
      201,
    );
  });

  return app;
}

/** `tenantId:userId` -> `userId`. */
function peelOwner(owner: string, tenantId: string): string {
  const prefix = `${tenantId}:`;
  return owner.startsWith(prefix) ? owner.slice(prefix.length) : owner;
}
