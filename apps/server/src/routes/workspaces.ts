// WS_ROUTES_V2 - catalogo y ejecucion de vistas de workspace.
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { AppError } from "../errors.ts";
import { z } from "zod";
import type {
  WorkspaceContext,
  WorkspaceQueryEnvelope,
  WorkspaceViewDeclaration,
} from "../../../../packages/workspaces/src/contracts/index.ts";
import type { WorkspaceModuleRegistry } from "../engine/workspaces/registry.ts";
import type { WorkspaceDispatcher, WorkspacePrincipal } from "../engine/workspaces/dispatcher.ts";
import { workspaceCommandEnvelopeSchema, workspaceQueryEnvelopeSchema } from "../../../../packages/workspaces/src/contracts/index.ts";
import { adaptWorkspaceView } from "../engine/views/workspace-adapter.ts";

function normalize(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function findWorkspaceView(
  views: readonly WorkspaceViewDeclaration[],
  intent: string | undefined,
): WorkspaceViewDeclaration | undefined {
  if (intent === undefined) return views[0];
  const needle = normalize(intent).trim();
  if (!needle) return undefined;
  const matches = views.filter(view => {
    const title = normalize(view.title);
    const haystack = normalize(`${view.id} ${view.title} ${view.intent}`);
    return haystack.includes(needle) || (title.length > 0 && needle.includes(title));
  });
  return matches.length === 1 ? matches[0] : undefined;
}

export type WorkspaceRouteVariables={owner:string;tenantId?:string;ctx?:{tenantId?:string;actorId?:string;actor?:{kind:string}};workspacePrincipal:WorkspacePrincipal};
export function workspacePrincipal(owner:string|undefined,ctx:WorkspaceRouteVariables["ctx"],alternateTenant?:string):WorkspacePrincipal|null {
  if(!owner||!ctx?.tenantId||ctx.actorId!==owner||(ctx.actor&&ctx.actor.kind!=="human")||
     (alternateTenant!==undefined&&alternateTenant!==ctx.tenantId))return null;
  return {owner,actorId:ctx.actorId,tenantId:ctx.tenantId};
}
export function workspacesRoutes(registry: WorkspaceModuleRegistry, dispatcher: WorkspaceDispatcher) {
  // WS_TENANT_FROM_CTX_V1 (E17) - `ctx` es lo que deja el middleware de auth
  // en app.ts para toda petición /api/*. `tenantId` solo lo ponen las rutas
  // que resuelven su propio scope (leads, voz).
  const app = new Hono<{Variables:WorkspaceRouteVariables}>();
  app.use("*",async(c,next)=>{
    c.header("Cache-Control","no-store");
    const principal=workspacePrincipal(c.get("owner"),c.get("ctx"),c.get("tenantId"));
    if(!principal)return c.json({error:"Sesion sin empresa o actor resuelto",code:"TENANT_REQUIRED"},403);
    let allowed: boolean;
    try { allowed = await dispatcher.authorizeRead(principal); }
    catch { throw new AppError("No se pudo verificar el acceso al workspace",503,{code:"WORKSPACE_AUTHZ_UNAVAILABLE"}); }
    if(!allowed)return c.json({error:"Acceso denegado",code:"WORKSPACE_SCOPE_DENIED"},403);
    c.set("workspacePrincipal",principal);
    await next();
  });

  app.get("/", async (c) => {
    return c.json(registry.list().map((m) => ({
      id: m.manifest.id,
      slug: m.manifest.slug,
      family: m.manifest.family,
      title: m.manifest.title,
      reference: m.manifest.reference,
    })));
  });

  app.get("/:id", async (c) => {
    const m = registry.get(c.req.param("id"));
    if (!m) return c.json({ error: "workspace not found" }, 404);
    return c.json({
      manifest: m.manifest,
      capabilities: m.capabilities.map((x) => x.id),
      views: m.views.map((x) => x.id),
      viewDefinitions: m.views,
      commands: Object.keys(m.commands),
      queries: Object.keys(m.queries),
    });
  });

  // WS_VIEW_EXEC_V1 - ejecuta una declaracion real y devuelve ViewEnvelope.
  app.post("/:id/view", async (c) => {
    const {owner,tenantId,actorId}=c.get("workspacePrincipal");
    const m = registry.get(c.req.param("id"));
    if (!m) return c.json({ error: "workspace not found" }, 404);
    const body = z
      .strictObject({
        viewId: z.string().min(1).max(200).optional(),
        intent: z.string().max(500).optional(),
        entityId: z.string().max(200).optional(),
        filter: z.string().trim().min(1).max(120).optional(),
      })
      .parse(await c.req.json());
    const declaration = body.viewId
      ? m.views.find((view) => view.id === body.viewId)
      : findWorkspaceView(m.views, body.intent);
    if (!declaration) return c.json({ error: "view not found" }, 404);

    const context: WorkspaceContext = {
      workspaceId: m.manifest.id,
      tenantId,
      owner,
      actorId,
      actorKind: "user",
      permissions: [],
      correlationId: randomUUID(),
    };
    const envelope: WorkspaceQueryEnvelope = {
      id: randomUUID(),
      workspaceId: m.manifest.id,
      query: declaration.query,
      version: 1,
      parameters: { ...(body.entityId ? { entityId: body.entityId } : {}), ...(body.filter ? { filter: body.filter } : {}) },
      limit: 50,
    };
    if (!Object.hasOwn(m.queries, declaration.query)) return c.json({ error: "Consulta no disponible", code: "WORKSPACE_QUERY_UNAVAILABLE" }, 503);
    const result = await dispatcher.dispatchQuery(m, context, envelope);
    if (result.status === "forbidden") {
      return c.json({ error: "No tienes permiso para ver esta vista" }, 403);
    }
    const view = adaptWorkspaceView({
      tenantId,
      workspaceId: m.manifest.id,
      declaration,
      result,
      ...(body.entityId ? { entityId: body.entityId } : {}),
      ...(body.filter ? { filter: body.filter } : {}),
    });
    if (!view) return c.json({ error: "La vista no se pudo normalizar" }, 422);
    return c.json({ view });
  });

  app.post("/:id/command", async (c) => {
    const {owner,tenantId,actorId}=c.get("workspacePrincipal");
    const m = registry.get(c.req.param("id"));
    if (!m) return c.json({ error: "workspace not found" }, 404);
    const body = z.record(z.string(),z.unknown()).parse(await c.req.json());
    if(body.workspaceId!==undefined&&body.workspaceId!==m.manifest.id)return c.json({error:"Workspace incompatible",code:"WORKSPACE_SCOPE_DENIED"},403);
    const envelope = workspaceCommandEnvelopeSchema.strict().parse({
      ...body,
      workspaceId: m.manifest.id,
    });
    const ctx = {
      workspaceId: m.manifest.id,
      tenantId,
      owner,
      actorId,
      actorKind: "user" as const,
      permissions: [],
      correlationId: envelope.id,
    };
    const result = await dispatcher.dispatchCommand(m, ctx, envelope);
    if(result.status==="rejected"){
      const status=result.reason==="WORKSPACE_GOVERNED_COMMAND_REQUIRED"||result.reason==="WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING"?503:result.reason==="WORKSPACE_SCOPE_DENIED"||result.reason==="WORKSPACE_COMMAND_FORBIDDEN"?403:409;
      return c.json(result,status);
    }
    return c.json(result);
  });

  app.post("/:id/query", async (c) => {
    const {owner,tenantId,actorId}=c.get("workspacePrincipal");
    const m = registry.get(c.req.param("id"));
    if (!m) return c.json({ error: "workspace not found" }, 404);
    const body = z.record(z.string(),z.unknown()).parse(await c.req.json());
    if(body.workspaceId!==undefined&&body.workspaceId!==m.manifest.id)return c.json({error:"Workspace incompatible",code:"WORKSPACE_SCOPE_DENIED"},403);
    const envelope = workspaceQueryEnvelopeSchema.strict().parse({
      ...body,
      workspaceId: m.manifest.id,
    });
    const ctx = {
      workspaceId: m.manifest.id,
      tenantId,
      owner,
      actorId,
      actorKind: "user" as const,
      permissions: [],
      correlationId: envelope.id,
    };
    if(!Object.hasOwn(m.queries,envelope.query))return c.json({error:"Consulta no disponible",code:"WORKSPACE_QUERY_UNKNOWN"},404);
    const result = await dispatcher.dispatchQuery(m, ctx, envelope);
    return c.json(result,result.status==="forbidden"?403:200);
  });

  app.get("/:id/capabilities", async (c) => {
    const m = registry.get(c.req.param("id"));
    if (!m) return c.json({ error: "workspace not found" }, 404);
    return c.json(m.capabilities);
  });

  app.get("/:id/views", async (c) => {
    const m = registry.get(c.req.param("id"));
    if (!m) return c.json({ error: "workspace not found" }, 404);
    return c.json(m.views);
  });

  app.get("/:id/events", async (c) => {
    const m = registry.get(c.req.param("id"));
    if (!m) return c.json({ error: "workspace not found" }, 404);
    return c.json({ publishes: m.publishes, consumes: m.consumes });
  });

  return app;
}
