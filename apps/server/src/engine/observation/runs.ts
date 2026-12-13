// OBSERVATION_RUNS_V1 - generar y guardar un informe, a demanda o por cron.
// Un mismo informe programado para el mismo dia tiene el mismo id: repetir no duplica.
import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import { cognitiveCensus, publishCensusMetrics, renderLenses } from "./census.ts";
import type { ObservationReport } from "./catalog.ts";

export const RUNS_KIND = "observation-reports";
const DAY = 86_400_000;
export type ReportRun = { id: string; reportId: string; tenantId: string; title: string; period: { from: string; until: string };
  generatedAt: string; generatedBy: string; markdown: string };
export const runsOwner = (tenantId: string) => `${tenantId}:observation`;

export async function generateReportRun(db: Store, tenantId: string, report: ObservationReport,
  opts: { by: string; from?: string; until?: string; id?: string }): Promise<{ run: ReportRun; created: boolean }> {
  const until = opts.until ?? new Date().toISOString();
  const from = opts.from ?? new Date(Date.parse(until) - report.defaultDays * DAY).toISOString();
  const census = await cognitiveCensus(db, tenantId, { from, until });
  publishCensusMetrics(census);
  const run: ReportRun = { id: opts.id ?? randomUUID(), reportId: report.id, tenantId, title: report.title, period: { from, until },
    generatedAt: new Date().toISOString(), generatedBy: opts.by, markdown: renderLenses(census, report.title, report.lenses) };
  const saved = await withCognitionTenant(db, tenantId, () => db.insertIfAbsent(runsOwner(tenantId), RUNS_KIND, run));
  if (saved) return { run, created: true };
  const existing = await withCognitionTenant(db, tenantId, () => db.get<ReportRun>(runsOwner(tenantId), RUNS_KIND, run.id));
  return { run: existing ?? run, created: false };
}
