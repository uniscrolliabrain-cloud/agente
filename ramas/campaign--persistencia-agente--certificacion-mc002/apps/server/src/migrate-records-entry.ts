import { readConfig } from "./config.ts";
import { createStore } from "./db.ts";
import { registerLocalWriter } from "./backup-maintenance.ts";

const config = readConfig();
if (!config.databaseUrl) throw Error("DATABASE_URL_REQUIRED");
if (process.env.MULTI_TENANT_SHARED === "true") throw Error("USE_EXPLICIT_SHARED_RLS_MIGRATION");
await registerLocalWriter(config.dataDir, config.databaseUrl);
const store = await createStore({ databaseUrl: config.databaseUrl, schemaMode: "migrate" });
try { console.log("Records migration v1 applied; vector ready:", store.pgvectorReady); }
finally { await store.close(); }
