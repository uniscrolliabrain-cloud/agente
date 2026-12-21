import { registerLocalWriter } from "./backup-maintenance.ts";
// C07_WORKER_ENTRY_V2: explicitly started worker, no import-time scheduler in domain modules.
import { createStore } from "./db.ts";
import { readConfig } from "./config.ts";
import { createApp } from "./app.ts";
import { buildCapabilityInstallations } from "./capability-installations.ts";
import { startProcessTelemetry } from "./engine/observability/lifecycle.ts";
import { runCognitionWorkers } from "./engine/cognition/v2/workers.ts";
const config = readConfig();
await registerLocalWriter(config.dataDir, config.databaseUrl);
if (!config.databaseUrl) throw Error("Separate cognition worker requires DATABASE_URL; embedded PGlite belongs to the API process");
const db = await createStore({ databaseUrl: config.databaseUrl, schemaMode: "runtime" });
const controller = new AbortController();
const stop = () => controller.abort();
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
const telemetry = startProcessTelemetry("cognition-worker");
try {
  const { agent } = await createApp(db, config, {
    capabilityInstallations: buildCapabilityInstallations(process.env.CAPABILITY_PACKAGE_PINS),
  });
  if (!agent.cognitionV2) throw Error("COGNITION_V2_TENANTS is required");
  await runCognitionWorkers(agent.cognitionV2, controller.signal);
} finally {
  process.removeListener("SIGTERM", stop);
  process.removeListener("SIGINT", stop);
  telemetry.stop();
  await db.close();
}
