// VIEWS_ROUTE_V2 - un unico endpoint devuelve ViewEnvelope.
// - con workspaceId: ejecuta la query real del modulo y adapta el resultado.
// - sin workspaceId: fail-closed; el resolver legacy no acredita scope de datos.
// No hay builders por defecto: un intent sin vista devuelve null y el
// frontend conserva la vista actual en vez de borrarla.
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { AppError } from "../errors.ts";
import { z } from "zod";
import type {
  WorkspaceContext,
  WorkspaceQueryEnvelope,
} from "@agente/workspaces";
import { adaptWorkspaceView } from "../engine/views/workspace-adapter.ts";
import type { WorkspaceModuleRegistry } from "../engine/workspaces/registry.ts";
import type { WorkspaceDispatcher } from "../engine/workspaces/dispatcher.ts";

import { findWorkspaceView,workspacePrincipal,type WorkspaceRouteVariables } from "./workspaces.ts";

export function viewsRoutes(registry: WorkspaceModuleRegistry, dispatcher: WorkspaceDispatcher) {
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

  app.post("/resolve", async (c) => {
    const body = z
      .strictObject({
        intent: z.string().max(1000).optional(),
        workspaceId: z.string().min(1).max(100).optional(),
        viewId: z.string().min(1).max(200).optional(),
        entityId: z.string().max(200).optional(),
        filter: z.string().trim().min(1).max(120).optional(),
        messageId: z.string().max(200).optional(),
        threadId: z.string().max(200).optional(),
      })
      .refine((value) => Boolean(value.intent || value.workspaceId), {
        message: "intent o workspaceId es obligatorio",
      })
      .parse(await c.req.json());

    if (body.viewId && !body.workspaceId) {
      return c.json({ error: "viewId requiere workspaceId" }, 422);
    }
    if (body.entityId !== undefined && (!body.workspaceId || !body.entityId.trim())) {
      return c.json({ error: "Referencia de entidad inválida", code: "WORKSPACE_ENTITY_REFERENCE_INVALID" }, 422);
    }

    const {owner,tenantId,actorId}=c.get("workspacePrincipal");

    if (body.workspaceId) {
      const module = registry.get(body.workspaceId);
      if (!module) return c.json({ error: "workspace not found" }, 404);
      const declaration = body.viewId
        ? module.views.find((view) => view.id === body.viewId)
        : findWorkspaceView(module.views, body.intent);
      if (!declaration) {
        if (body.intent !== undefined && !body.viewId) return c.json({ view: null });
        return c.json({ error: "view not found" }, 404);
      }

      const context: WorkspaceContext = {
        workspaceId: module.manifest.id,
        tenantId,
        owner,
        actorId,
        actorKind: "user",
        permissions: [],
        correlationId: randomUUID(),
      };
      const envelope: WorkspaceQueryEnvelope = {
        id: randomUUID(),
        workspaceId: module.manifest.id,
        query: declaration.query,
        version: 1,
        parameters: { ...(body.entityId ? { entityId: body.entityId } : {}), ...(body.filter ? { filter: body.filter } : {}) },
        limit: 50,
      };
      if (!Object.hasOwn(module.queries, declaration.query))
        return c.json({ error: "Consulta no disponible", code: "WORKSPACE_QUERY_UNAVAILABLE" }, 503);
      const result = await dispatcher.dispatchQuery(module, context, envelope);
      if (result.status === "forbidden") {
        return c.json({ error: "No tienes permiso para ver esta vista" }, 403);
      }
      const view = adaptWorkspaceView({
        tenantId,
        workspaceId: module.manifest.id,
        declaration,
        result,
        ...(body.entityId ? { entityId: body.entityId } : {}),
      ...(body.filter ? { filter: body.filter } : {}),
      });
      if (!view) return c.json({ error: "La vista no se pudo normalizar" }, 422);
      return c.json({ view });
    }

    // The owner-only legacy resolver lacks a tenant-bound serving contract.
    // Do not turn an intent into a data read without a governed mapping.
    return c.json({error:"Resolucion de vistas sin workspace no disponible",code:"WORKSPACE_REQUIRED"},503);
  });

  return app;
}
