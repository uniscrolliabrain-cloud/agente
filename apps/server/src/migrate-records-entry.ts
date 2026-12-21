import { readConfig } from "./config.ts";
import { createStore } from "./db.ts";
import { registerLocalWriter } from "./backup-maintenance.ts";
import { installCognitionV2 } from "./engine/cognition/v2/storage.ts";
import { installLongitudinal } from "./engine/cognition/v2/longitudinal/memory.ts";
import { installTransversal } from "./engine/transversal/compose.ts";

const config = readConfig();
if (!config.databaseUrl) throw Error("DATABASE_URL_REQUIRED");
if (process.env.MULTI_TENANT_SHARED === "true") throw Error("USE_EXPLICIT_SHARED_RLS_MIGRATION");
await registerLocalWriter(config.dataDir, config.databaseUrl);
const store = await createStore({ databaseUrl: config.databaseUrl, schemaMode: "migrate" });
try {
  // Same migration ledger and lock as records v1. Install schema only;
  // no tenant activation, workers, inference, or application composition.
  await store.transaction(async () => {
    await store.rawQuery("SELECT pg_advisory_xact_lock(173521, 1)");
    const receipt = await store.select("SELECT version FROM agntia_records_migrations WHERE version=2");
    if (receipt.length) return;
    await installCognitionV2(store);
    await installLongitudinal(store);
    await installTransversal(store);
    await store.rawQuery("INSERT INTO agntia_records_migrations(version) VALUES (2)");
  });
  console.log("Records and cognition/transversal migrations v1/v2/v3 applied; vector ready:", store.pgvectorReady);
} finally { await store.close(); }
