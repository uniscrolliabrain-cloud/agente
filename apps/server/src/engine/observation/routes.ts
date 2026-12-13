// OBSERVATION_ROUTES_V1 - informes de observacion de la empresa activa.
// La empresa sale SIEMPRE de la sesion; solo la ven quienes administran la empresa.
// Usa el store raiz a proposito: las consultas son de solo lectura, filtran por la
// empresa de la sesion y se ejecutan dentro de withCognitionTenant (RLS).
import { Hono } from "hono";
import { z } from "zod";
import type { Store } from "../../db.ts";
import type { TenantService } from "../tenant.ts";
import { can, isTenantRole } from "../authz/tenant-permissions.ts";
import { censusMarkdown, cognitiveCensus, publishCensusMetrics } from "./census.ts";
import { OBSERVATION_REPORTS, findReport } from "./catalog.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import { RUNS_KIND, generateReportRun, runsOwner, type ReportRun } from "./runs.ts";
import { proposeReportCard, type ReportCardRuntime } from "./cards.ts";

type Vars = { Variables: { owner: string; ctx?: { tenantId: string; actor: { id: string; kind: string } } } };
const DAY = 86_400_000;
const query = z.object({
  from: z.iso.datetime({ offset: true }).optional(),
  until: z.iso.datetime({ offset: true }).optional(),
  format: z.enum(["json", "md"]).default("json"),
});

export function observationRoutes(deps: { db: Store; tenants: Pick<TenantService, "findMembership">; cognition?: ReportCardRuntime }) {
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
    publishCensusMetrics(census);
    return q.format === "md" ? c.text(censusMarkdown(census)) : c.json(census);
  });
  // Catalogo de informes: cada uno es una pregunta y una seleccion de lentes.
  app.get("/reports", (c) => c.json({ reports: OBSERVATION_REPORTS }));
  app.post("/reports/:id/runs", async (c) => {
    const report = findReport(c.req.param("id"));
    if (!report) return c.json({ error: "REPORT_NOT_FOUND" }, 404);
    const ctx = c.get("ctx")!;
    const q = query.parse(c.req.query());
    const { run } = await generateReportRun(deps.db, ctx.tenantId, report, { by: ctx.actor.id, from: q.from, until: q.until });
    // Si la empresa tiene Cognition V2, el informe pasa a ser una tarjeta de quien lo pidio.
    let cardId: string | null = null;
    if (deps.cognition) cardId = await proposeReportCard(deps.cognition, run, ctx.actor.id).catch((error) => {
      console.warn(`[observation] tarjeta del informe ${run.id}: ${error instanceof Error ? error.message : error}`);
      return null;
    });
    return c.json({ ...run, cardId }, 201);
  });
  app.get("/reports/runs", async (c) => {
    const ctx = c.get("ctx")!;
    const runs = await withCognitionTenant(deps.db, ctx.tenantId, () => deps.db.list<ReportRun>(runsOwner(ctx.tenantId), RUNS_KIND, { limit: 100 }));
    return c.json({ runs: runs.filter((r) => r.tenantId === ctx.tenantId)
      .sort((a, b) => b.generatedAt.localeCompare(a.generatedAt))
      .map(({ markdown: _m, ...meta }) => meta) });
  });
  app.get("/reports/runs/:runId", async (c) => {
    const ctx = c.get("ctx")!;
    const run = await withCognitionTenant(deps.db, ctx.tenantId, () => deps.db.get<ReportRun>(runsOwner(ctx.tenantId), RUNS_KIND, c.req.param("runId")));
    if (!run || run.tenantId !== ctx.tenantId) return c.json({ error: "REPORT_RUN_NOT_FOUND" }, 404);
    return c.json(run);
  });
  return app;
}
