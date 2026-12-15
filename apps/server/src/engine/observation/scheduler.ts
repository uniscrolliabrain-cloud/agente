// OBSERVATION_SCHEDULER_V1 - informes diarios automaticos por empresa.
// Se activa con OBSERVATION_DAILY_REPORTS=id1,id2 (ids del catalogo). Corre en el
// proceso worker, cada hora comprueba si ya existe el informe del dia; si no, lo
// genera para el dia anterior completo. Idempotente por (informe, empresa, dia).
import type { Store } from "../../db.ts";
import { findReport } from "./catalog.ts";
import { generateReportRun } from "./runs.ts";
import { cognitiveCensus, publishCensusMetrics } from "./census.ts";
import { evaluateAlerts, publishAlertMetrics } from "./alerts.ts";
import { takeCompanySnapshot } from "./snapshots.ts";

const DAY = 86_400_000;
const RESERVED = new Set(["system", "default"]); // FALLBACK_TENANT_V1

export function parseDailyReports(raw: string | undefined): string[] {
  const ids = (raw ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  for (const id of ids) if (!findReport(id)) throw Error(`OBSERVATION_REPORT_UNKNOWN:${id}`);
  return [...new Set(ids)];
}

/** Genera, para cada empresa e informe, el informe del dia anterior (UTC). */
export async function generateDailyReports(db: Store, tenants: readonly string[], reportIds: readonly string[], now = new Date()) {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - DAY);
  const from = day.toISOString(), until = new Date(day.getTime() + DAY).toISOString(), date = from.slice(0, 10);
  let created = 0, failed = 0;
  for (const tenantId of tenants) for (const id of reportIds) {
    const report = findReport(id)!;
    try {
      const result = await generateReportRun(db, tenantId, report, { by: "system:observation-scheduler", from, until,
        id: `daily-${id}-${date}` });
      if (result.created) created++;
    } catch (error) {
      failed++;
      console.warn(`[observation] informe ${id} de ${tenantId} fallo: ${error instanceof Error ? error.message : error}`);
    }
  }
  return { date, created, failed };
}

/** OBSERVATION_METRICS_REFRESH_V1 - censo de los ultimos 7 dias de cada empresa -> metricas y alertas. */
export async function refreshObservationMetrics(db: Store, tenants: readonly string[], now = new Date()) {
  const until = now.toISOString(), from = new Date(now.getTime() - 7 * DAY).toISOString();
  let refreshed = 0, failed = 0, firing = 0;
  for (const tenantId of tenants) {
    try {
      const census = await cognitiveCensus(db, tenantId, { from, until });
      publishCensusMetrics(census);
      // OBSERVATION_COMPANY_SNAPSHOTS_V1 - foto del dia (la ultima del dia gana).
      await takeCompanySnapshot(db, tenantId, census.capabilities?.total ?? null, now);
      const alerts = evaluateAlerts(census);
      publishAlertMetrics(tenantId, alerts);
      firing += alerts.filter((a) => a.state === "firing").length;
      refreshed++;
    } catch (error) {
      failed++;
      console.warn(`[observation] metricas de ${tenantId}: ${error instanceof Error ? error.message : error}`);
    }
  }
  return { refreshed, failed, firing };
}

const realTenants = async (listTenants: () => Promise<string[]>) =>
  // FALLBACK_TENANT_V1 - "system" y "default" son reservados: no son empresas reales.
  (await listTenants()).filter((t) => t && !RESERVED.has(t) && !t.includes(":"));

/** Refresca las metricas de observacion cada N minutos en el proceso que sirve /metrics. */
export function startObservationMetricsRefresh(db: Store, listTenants: () => Promise<string[]>, intervalMs: number) {
  if (!(intervalMs >= 60_000)) return () => {};
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try { await refreshObservationMetrics(db, await realTenants(listTenants)); }
    catch (error) { console.warn(`[observation] refresco de metricas: ${error instanceof Error ? error.message : error}`); }
    finally { running = false; }
  };
  void tick();
  const timer = setInterval(() => void tick(), intervalMs);
  timer.unref?.();
  return () => clearInterval(timer);
}

export function startObservationScheduler(db: Store, reportIds: readonly string[], listTenants: () => Promise<string[]>, intervalMs = 3_600_000) {
  if (!reportIds.length) return () => {};
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const tenants = await realTenants(listTenants);
      const result = await generateDailyReports(db, tenants, reportIds);
      if (result.created) console.log(`[observation] ${result.created} informe(s) diarios del ${result.date}`);
    } catch (error) {
      console.warn(`[observation] programador: ${error instanceof Error ? error.message : error}`);
    } finally { running = false; }
  };
  void tick();
  const timer = setInterval(() => void tick(), intervalMs);
  timer.unref?.();
  return () => clearInterval(timer);
}
