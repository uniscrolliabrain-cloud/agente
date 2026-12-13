// OBSERVATION_ROUTES_V1 - informes de observacion de la empresa activa.
// La empresa sale SIEMPRE de la sesion; solo la ven quienes administran la empresa.
// Usa el store raiz a proposito: las consultas son de solo lectura, filtran por la
// empresa de la sesion y se ejecutan dentro de withCognitionTenant (RLS).
import { Hono } from "hono";
import { z } from "zod";
import type { Store } from "../../db.ts";
import type { TenantService } from "../tenant.ts";
import { can, isTenantRole } from "../authz/tenant-permissions.ts";
import { censusMarkdown, cognitiveCensus } from "./census.ts";

type Vars = { Variables: { owner: string; ctx?: { tenantId: string; actor: { id: string; kind: string } } } };
const DAY = 86_400_000;
const query = z.object({
  from: z.iso.datetime({ offset: true }).optional(),
  until: z.iso.datetime({ offset: true }).optional(),
  format: z.enum(["json", "md"]).default("json"),
});

export function observationRoutes(deps: { db: Store; tenants: Pick<TenantService, "findMembership"> }) {
  const app = new Hono<Vars>();
  app.use("*", async (c, next) => {
    if (!c.get("owner")) return c.json({ error: "UNAUTHENTICATED" }, 401);
    const ctx = c.get("ctx");
    if (!ctx?.tenantId || ctx.actor?.kind !== "human") return c.json({ error: "TENANT_SCOPE_REQUIRED" }, 403);
    const membership = await deps.tenants.findMembership(ctx.actor.id, ctx.tenantId);
    if (!membership || !isTenantRole(membership.role) || !can(membership.role, "tenant.admin"))
      return c.json({ error: "OBSERVATION_ADMIN_REQUIRED" }, 403);
    await next();
  });
  app.get("/census", async (c) => {
    const q = query.parse(c.req.query());
    const until = q.until ?? new Date().toISOString();
    const from = q.from ?? new Date(Date.parse(until) - 30 * DAY).toISOString();
    const census = await cognitiveCensus(deps.db, c.get("ctx")!.tenantId, { from, until });
    return q.format === "md" ? c.text(censusMarkdown(census)) : c.json(census);
  });
  return app;
}
