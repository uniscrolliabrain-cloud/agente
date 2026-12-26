import { readConfig } from "../apps/server/src/config.ts";
import { createPool } from "../apps/server/src/db.ts";
import { connection } from "../apps/server/src/backup-postgres.ts";
import { totalmem, freemem } from "node:os";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";

export async function measurePostgresBudget(dsn: string) {
  const pool = createPool(dsn);
  try {
    const start = performance.now();
    const client = await pool.connect();
    const acquireMs = performance.now() - start;
    try {
      await client.query("BEGIN READ ONLY");
      await client.query("SET LOCAL statement_timeout='5000ms'");
      const startQuery = performance.now();
      const { rows: [db] } = await client.query("SELECT count(*)::int AS connections, count(*) FILTER (WHERE state='active')::int AS active FROM pg_stat_activity WHERE datname=current_database() AND pid<>pg_backend_pid()");
      const queryMs = performance.now() - startQuery;
      const { rows: [stats] } = await client.query("SELECT xact_commit::text,xact_rollback::text,tup_inserted::text,tup_updated::text,tup_deleted::text FROM pg_stat_database WHERE datname=current_database()");
      const { rows: [ext] } = await client.query("SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname='pg_stat_statements') AS available");
      return { acquireMs, queryMs, db, stats, pgStatStatements: ext.available as boolean, poolMax: pool.options.max };
    } finally {
      try { await client.query("ROLLBACK"); } finally { client.release(true); }
    }
  } finally { await pool.end(); }
}

async function main() {
  const config = readConfig();
  if (!config.databaseUrl) throw Error("DATABASE_REQUIRED");
  const { env } = connection(config.databaseUrl);
  if (env.PGDATABASE !== "agntia_local" || env.PGPORT !== "55433" || !env.PGHOST?.startsWith("/")) throw Error("LOCAL_ONLY");
  const role = process.env.AGENTE_PROCESS_ROLE ?? "all";
  const workerInApi = config.taskWorkerEnabled === true && role !== "api";
  console.log(JSON.stringify({
    at: new Date().toISOString(), ram: { total: totalmem(), free: freemem() },
    ...await measurePostgresBudget(config.databaseUrl),
    processRole: role === "api" || role === "worker" || role === "all" ? role : "unknown",
    taskWorkerInApi: workerInApi,
    flags: {
      cognitionConfigured: Boolean(process.env.COGNITION_V2_TENANTS || process.env.COGNITION_V2_PERSONA_TENANTS),
      cognitionEmbeddedWorker: process.env.COGNITION_V2_EMBEDDED_WORKER === "true",
    },
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => { console.error("TERMUX_BUDGET_FAILED"); process.exitCode = 1; });
}
