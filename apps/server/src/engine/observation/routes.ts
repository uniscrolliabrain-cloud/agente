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
import { recentTurns, turnTrace } from "./trace.ts";
import { evaluateAlerts, publishAlertMetrics } from "./alerts.ts";
import { sopInventory, sopsMarkdown } from "./sops.ts";
import { diffSnapshots, listSnapshots, takeCompanySnapshot } from "./snapshots.ts";
import { capabilityCensus } from "./capabilities.ts";
import { busCensus, eventChain, graphNode, jevCensus, retryDeadLetter, setAside, slowJob, thoughts, unassignedEvents } from "./circuit.ts";
import { buildObservationOverview, overviewMarkdown, readToolLinks } from "./overview.ts";

type Vars = { Variables: { owner: string; ctx?: { tenantId: string; actor: { id: string; kind: string } } } };
const DAY = 86_400_000;
const query = z.object({
  from: z.iso.datetime({ offset: true }).optional(),
  until: z.iso.datetime({ offset: true }).optional(),
  format: z.enum(["json", "md"]).default("json"),
});

export function observationRoutes(deps: { db: Store; tenants: Pick<TenantService, "findMembership">; cognition?: ReportCardRuntime;
  retrySetAside?: (tenantId: string, listener: string, eventId: string) => Promise<boolean>; isFounder?: (ctx: never) => Promise<boolean> }) {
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
  // Informe de entrada: compone censo, alertas y salud de exportadores sin crear reglas nuevas.
  app.get("/overview", async (c) => {
    const parsed = z.object({ window: z.enum(["24h", "7d", "30d"]).default("7d"), format: z.enum(["json", "md"]).default("json") }).safeParse(c.req.query());
    if (!parsed.success) return c.json({ error: "INVALID_QUERY" }, 400);
    const q = parsed.data;
    const ctx = c.get("ctx")!;
    const now = new Date();
    const hours = q.window === "24h" ? 24 : q.window === "7d" ? 7 * 24 : 30 * 24;
    const period = { from: new Date(now.getTime() - hours * 3_600_000).toISOString(), until: now.toISOString() };
    let census = null;
    try { census = await cognitiveCensus(deps.db, ctx.tenantId, period); } catch { census = null; }
    const alerts = census ? evaluateAlerts(census) : [];
    if (census) { publishCensusMetrics(census); publishAlertMetrics(ctx.tenantId, alerts); }
    // La salud de exportadores es global del proceso: misma frontera de operador que /telemetry-health.
    const operator = Boolean(process.env.AGENTE_TELEMETRY_OPERATOR_TENANT && process.env.AGENTE_TELEMETRY_OPERATOR_ACTOR &&
      ctx.tenantId === process.env.AGENTE_TELEMETRY_OPERATOR_TENANT && ctx.actor.id === process.env.AGENTE_TELEMETRY_OPERATOR_ACTOR);
    let health = null;
    let exportersState: "ok" | "forbidden" | "unavailable" = operator ? "unavailable" : "forbidden";
    if (operator) {
      const { readProcessTelemetryHealth } = await import("../observability/lifecycle.ts");
      health = readProcessTelemetryHealth();
      exportersState = health ? "ok" : "unavailable";
    }
    const overview = buildObservationOverview({ tenantId: ctx.tenantId, period, census, alerts,
      exporters: { state: exportersState, health }, links: readToolLinks(process.env), generatedAt: period.until });
    return q.format === "md" ? c.text(overviewMarkdown(overview)) : c.json(overview);
  });
  app.get("/census", async (c) => {
    const q = query.parse(c.req.query());
    const until = q.until ?? new Date().toISOString();
    const from = q.from ?? new Date(Date.parse(until) - 30 * DAY).toISOString();
    const census = await cognitiveCensus(deps.db, c.get("ctx")!.tenantId, { from, until });
    publishCensusMetrics(census);
    return q.format === "md" ? c.text(censusMarkdown(census)) : c.json(census);
  });
  // Alertas: las reglas evaluadas sobre el censo de los ultimos 7 dias (o el periodo pedido).
  app.get("/alerts", async (c) => {
    const q = query.parse(c.req.query());
    const until = q.until ?? new Date().toISOString();
    const from = q.from ?? new Date(Date.parse(until) - 7 * DAY).toISOString();
    const tenant = c.get("ctx")!.tenantId;
    const census = await cognitiveCensus(deps.db, tenant, { from, until });
    publishCensusMetrics(census);
    const alerts = evaluateAlerts(census);
    publishAlertMetrics(tenant, alerts);
    return c.json({ alerts, evaluatedAt: new Date().toISOString(), period: { from, until } });
  });
  // Inspector de SOPs: que hay escrito, que hace cada paso y el ensayo (lectura, no ejecuta nada).
  app.get("/sops", async (c) => {
    const sops = await sopInventory(deps.db, c.get("ctx")!.tenantId);
    return c.req.query("format") === "md" ? c.text(["# SOPs de la empresa", "", ...sopsMarkdown(sops)].join("\n")) : c.json({ sops });
  });
  app.get("/sops/:id", async (c) => {
    const sop = (await sopInventory(deps.db, c.get("ctx")!.tenantId)).find((s) => s.id === c.req.param("id"));
    if (!sop) return c.json({ error: "SOP_NOT_FOUND" }, 404);
    return c.req.query("format") === "md" ? c.text(["# SOP", "", ...sopsMarkdown([sop], true)].join("\n")) : c.json(sop);
  });
  // Empresa compilada en el tiempo: fotos diarias y lo que cambio entre ellas.
  app.post("/snapshots", async (c) => {
    const snap = await takeCompanySnapshot(deps.db, c.get("ctx")!.tenantId, (await capabilityCensus())?.total ?? null);
    return c.json({ id: snap.id, takenAt: snap.takenAt }, 201);
  });
  app.get("/snapshots", async (c) => {
    const snaps = await listSnapshots(deps.db, c.get("ctx")!.tenantId, 30);
    return c.json({ snapshots: snaps.map((s, i) => ({ id: s.id, takenAt: s.takenAt, diff: diffSnapshots(snaps[i + 1] ?? null, s) })) });
  });
  // Circuito determinista: bus, cadena causal, Slow por trabajo, JEV, thoughts y grafo.
  const tenant = (c: { get(k: "ctx"): Vars["Variables"]["ctx"] }) => c.get("ctx")!.tenantId;
  const or404 = <T>(c: { json(v: unknown, s?: number): Response }, v: T | null, code: string) => v ? c.json(v) : c.json({ error: code }, 404);
  app.get("/bus", async (c) => c.json({ ...await busCensus(deps.db, tenant(c)), setAside: await setAside(deps.db, tenant(c)) }));
  // Volver a intentar algo que se quedó parado. No manda nada fuera: repite lo que ese oyente apunta dentro.
  app.post("/bus/retry", async (c) => {
    const { consumer, eventId } = z.strictObject({ consumer: z.string().min(1).max(200), eventId: z.string().min(1).max(200) }).parse(await c.req.json());
    const done = await deps.retrySetAside?.(tenant(c), consumer, eventId) || await retryDeadLetter(deps.db, tenant(c), consumer, eventId);
    return done ? c.json({ retried: true }) : c.json({ error: "NOTHING_TO_RETRY" }, 404);
  });
  // Lo que no es de ninguna empresa solo lo ve quien lleva la instalación.
  app.get("/unassigned", async (c) => await deps.isFounder?.(c.get("ctx") as never) ? c.json({ events: await unassignedEvents(deps.db) }) : c.json({ error: "OBSERVATION_ADMIN_REQUIRED" }, 403));
  app.get("/events/:id/chain", async (c) => or404(c, await eventChain(deps.db, tenant(c), c.req.param("id")), "EVENT_NOT_FOUND"));
  app.get("/slow/:jobId", async (c) => or404(c, await slowJob(deps.db, tenant(c), c.req.param("jobId")), "SLOW_JOB_NOT_FOUND"));
  app.get("/jev", async (c) => c.json(await jevCensus(deps.db, tenant(c))));
  app.get("/thoughts", async (c) => c.json(await thoughts(deps.db, tenant(c), Number(c.req.query("limit") ?? 30) || 30)));
  app.get("/graph/:id", async (c) => or404(c, await graphNode(deps.db, tenant(c), c.req.param("id"), Number(c.req.query("depth") ?? 1) || 1), "NODE_NOT_FOUND"));
  // Replay: los ultimos turnos y, de cada uno, todo lo que provoco en orden.
  app.get("/turns", async (c) => c.json({ turns: await recentTurns(deps.db, c.get("ctx")!.tenantId, Number(c.req.query("limit") ?? 30) || 30) }));
  app.get("/turns/:inputEventId", async (c) => {
    const trace = await turnTrace(deps.db, c.get("ctx")!.tenantId, c.req.param("inputEventId"));
    return trace ? c.json(trace) : c.json({ error: "TURN_NOT_FOUND" }, 404);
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
