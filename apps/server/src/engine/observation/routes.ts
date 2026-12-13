// OBSERVATION_ROUTES_V1 - informes de observacion de la empresa activa.
// La empresa sale SIEMPRE de la sesion; solo la ven quienes administran la empresa.
// Usa el store raiz a proposito: las consultas son de solo lectura, filtran por la
// empresa de la sesion y se ejecutan dentro de withCognitionTenant (RLS).
import { Hono } from "hono";
import { z } from "zod";
import type { Store } from "../../db.ts";
import type { TenantService } from "../tenant.ts";
import { can, isTenantRole } from "../authz/tenant-permissions.ts";
import { randomUUID } from "node:crypto";
import { censusMarkdown, cognitiveCensus, renderLenses } from "./census.ts";
import { OBSERVATION_REPORTS, findReport } from "./catalog.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";

const RUNS_KIND = "observation-reports";
type ReportRun = { id: string; reportId: string; tenantId: string; title: string; period: { from: string; until: string };
  generatedAt: string; generatedBy: string; markdown: string };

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
  // Catalogo de informes: cada uno es una pregunta y una seleccion de lentes.
  app.get("/reports", (c) => c.json({ reports: OBSERVATION_REPORTS }));
  app.post("/reports/:id/runs", async (c) => {
    const report = findReport(c.req.param("id"));
    if (!report) return c.json({ error: "REPORT_NOT_FOUND" }, 404);
    const ctx = c.get("ctx")!;
    const q = query.parse(c.req.query());
    const until = q.until ?? new Date().toISOString();
    const from = q.from ?? new Date(Date.parse(until) - report.defaultDays * DAY).toISOString();
    const census = await cognitiveCensus(deps.db, ctx.tenantId, { from, until });
    const run: ReportRun = { id: randomUUID(), reportId: report.id, tenantId: ctx.tenantId, title: report.title, period: { from, until },
      generatedAt: new Date().toISOString(), generatedBy: ctx.actor.id, markdown: renderLenses(census, report.title, report.lenses) };
    await withCognitionTenant(deps.db, ctx.tenantId, () => deps.db.put(`${ctx.tenantId}:observation`, RUNS_KIND, run));
    return c.json(run, 201);
  });
  app.get("/reports/runs", async (c) => {
    const ctx = c.get("ctx")!;
    const runs = await withCognitionTenant(deps.db, ctx.tenantId, () => deps.db.list<ReportRun>(`${ctx.tenantId}:observation`, RUNS_KIND, { limit: 100 }));
    return c.json({ runs: runs.filter((r) => r.tenantId === ctx.tenantId)
      .sort((a, b) => b.generatedAt.localeCompare(a.generatedAt))
      .map(({ markdown: _m, ...meta }) => meta) });
  });
  app.get("/reports/runs/:runId", async (c) => {
    const ctx = c.get("ctx")!;
    const run = await withCognitionTenant(deps.db, ctx.tenantId, () => deps.db.get<ReportRun>(`${ctx.tenantId}:observation`, RUNS_KIND, c.req.param("runId")));
    if (!run || run.tenantId !== ctx.tenantId) return c.json({ error: "REPORT_RUN_NOT_FOUND" }, 404);
    return c.json(run);
  });
  return app;
}
