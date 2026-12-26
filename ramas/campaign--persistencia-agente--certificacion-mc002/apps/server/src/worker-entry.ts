import { registerLocalWriter } from "./backup-maintenance.ts";
// R2_APPLIED
import { createApp } from "./app.ts";
import { buildCapabilityInstallations } from "./capability-installations.ts";
import { readConfig } from "./config.ts";
import { createStore } from "./db.ts";

const config = readConfig();
await registerLocalWriter(config.dataDir, config.databaseUrl);
if (!config.databaseUrl)
  throw new Error(
    "A separate task worker requires DATABASE_URL. Embedded PGlite runs inside the API process.",
  );
const db = await createStore({ databaseUrl: config.databaseUrl, schemaMode: "runtime" });
// R2 â€” igual que en index.ts, antes de arrancar el worker, reconciliar acciones
// que quedaron en "executing" por un crash previo.
await db.recoverInterruptedActions();
const { agent } = await createApp(db, config, {
  capabilityInstallations: buildCapabilityInstallations(process.env.CAPABILITY_PACKAGE_PINS),
});
const { startProcessTelemetry } = await import("./engine/observability/lifecycle.ts");
const telemetry = startProcessTelemetry("task-worker");
// WORKER_ENTRY_RECOVER_V1 - recupera tareas huerfanas.
const recoveredCount = await agent.recoverInterruptedTasks().catch(() => 0);
if (recoveredCount > 0) console.log(`[worker] ${recoveredCount} tareas recuperadas`);
agent.start();
// OBSERVATION_SCHEDULER_V1 - informes diarios (OBSERVATION_DAILY_REPORTS=dogfooding,circuito).
if (process.env.OBSERVATION_DAILY_REPORTS) {
  const { parseDailyReports, startObservationScheduler } = await import("./engine/observation/scheduler.ts");
  startObservationScheduler(db, parseDailyReports(process.env.OBSERVATION_DAILY_REPORTS), async () => {
    const rows = await db.list<{ tenantId: string }>("system", "tenant-membership").catch(() => []);
    return Array.from(new Set(rows.map((r) => r.tenantId)));
  });
}
console.log("Laia task worker running");
let stopping = false;
const stop = async () => {
  if (stopping) return;
  stopping = true;
  try { await agent.stop(); } finally { telemetry.stop(); await db.close(); }
  process.exit(0);
};
process.on("SIGINT", () => {
  void stop().catch(() => process.exit(1));
});
process.on("SIGTERM", () => {
  void stop().catch(() => process.exit(1));
});

