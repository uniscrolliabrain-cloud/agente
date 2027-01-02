// R2_APPLIED
import { createApp } from "./app.ts";
import { jevPoliciesFromEnvironment } from "./engine/cognition/v2/jev-composition.ts";
import { buildCapabilityInstallations } from "./capability-installations.ts";
import { readConfig } from "./config.ts";
import { createStore } from "./db.ts";

const config = readConfig();
if (!config.databaseUrl)
  throw new Error(
    "A separate task worker requires DATABASE_URL. Embedded PGlite runs inside the API process.",
  );
const db = await createStore({ databaseUrl: config.databaseUrl });
// R2 â€” igual que en index.ts, antes de arrancar el worker, reconciliar acciones
// que quedaron en "executing" por un crash previo.
await db.recoverInterruptedActions();
const { agent, patrimonio } = await createApp(db, config, {
  jevEgressPolicies: jevPoliciesFromEnvironment(),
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
// PATRIMONIO_VIGIAS_V1 - el reloj del patrimonio en el proceso de fondo, si la API no lo lleva.
let stopVigilancia = () => {};
if (!config.taskWorkerEnabled && process.env.PATRIMONIO_VIGIAS !== "0") {
  const { startVigilancia } = await import("./patrimonio/vigias.ts");
  stopVigilancia = startVigilancia({ patrimonio, tenants: async () => {
    const rows = await db.list<{ tenantId: string }>("system", "tenant-membership").catch(() => []);
    return Array.from(new Set(rows.map((r) => r.tenantId))).filter((t) => t && t !== "system" && t !== "default");
  }, ...(Number(process.env.PATRIMONIO_VIGIA_MINUTOS) > 0 ? { minutos: Number(process.env.PATRIMONIO_VIGIA_MINUTOS) } : {}), ...(Number(process.env.PATRIMONIO_VIGIA_HORAS) > 0 ? { horas: Number(process.env.PATRIMONIO_VIGIA_HORAS) } : {}) });
}
console.log("Laia task worker running");
let stopping = false;
const stop = async () => {
  if (stopping) return;
  stopping = true;
  try { stopVigilancia(); await agent.stop(); } finally { telemetry.stop(); await db.close(); }
  process.exit(0);
};
process.on("SIGINT", () => {
  void stop().catch(() => process.exit(1));
});
process.on("SIGTERM", () => {
  void stop().catch(() => process.exit(1));
});

