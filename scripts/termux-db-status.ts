import { pathToFileURL } from "node:url";
import { readConfig } from "../apps/server/src/config.ts";
import { persistenceRoots } from "../apps/server/src/backup.ts";
import { createPool } from "../apps/server/src/db.ts";

type Status = { status: "unconfigured" | "invalid_configuration" | "unavailable" } |
  { status: "ok"; transport: "unix_socket" | "tcp"; version: string; versionNumber: number; readOnly: true; extensions: string[]; databaseBytes: string; recordsBytes: string | null };

export async function inspectPostgres(databaseUrl?: string): Promise<Status> {
  if (!databaseUrl?.trim()) return { status: "unconfigured" };
  try {
    const url = new URL(databaseUrl);
    if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.pathname || url.pathname === "/")
      return { status: "invalid_configuration" };
  } catch { return { status: "invalid_configuration" }; }
  let pool: ReturnType<typeof createPool> | undefined;
  try {
    pool = createPool(databaseUrl);
    const client = await pool.connect();
    try {
      await client.query("BEGIN READ ONLY");
      await client.query("SET LOCAL statement_timeout = '5000ms'");
      await client.query("SET LOCAL lock_timeout = '2000ms'");
      const { rows: [info] } = await client.query(`
        SELECT current_setting('server_version') AS version,
          current_setting('server_version_num')::integer AS "versionNumber",
          current_setting('transaction_read_only') = 'on' AS "readOnly",
          CASE WHEN inet_server_addr() IS NULL THEN 'unix_socket' ELSE 'tcp' END AS transport,
          pg_database_size(current_database())::text AS "databaseBytes",
          CASE WHEN to_regclass('public.records') IS NULL THEN NULL
            ELSE pg_total_relation_size(to_regclass('public.records'))::text END AS "recordsBytes"
      `);
      if (info.readOnly !== true) throw Error("READ_ONLY_REQUIRED");
      const { rows } = await client.query("SELECT extname FROM pg_extension ORDER BY extname");
      return { status: "ok", transport: info.transport, version: info.version, versionNumber: info.versionNumber,
        readOnly: true, databaseBytes: info.databaseBytes, recordsBytes: info.recordsBytes,
        extensions: rows.map(row => row.extname as string) };
    } finally {
      try { await client.query("ROLLBACK"); } finally { client.release(true); }
    }
  } catch { return { status: "unavailable" }; }
  finally { await pool?.end(); }
}

export function configuredPersistenceRoots() {
  const config = readConfig();
  return persistenceRoots(config.dataDir, config.databaseUrl);
}

export async function termuxDbStatus(): Promise<Status> {
  let url: string | undefined;
  try { url = readConfig().databaseUrl; }
  catch { return { status: "invalid_configuration" }; }
  return inspectPostgres(url);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await termuxDbStatus();
  // Report logical root names, never the configured absolute path or socket.
  let roots: { pglite: string | null; documents: string; backups: string } | undefined;
  try { const configured = configuredPersistenceRoots(); roots = { pglite: configured.pglite ? "DATA_DIR/postgres" : null, documents: "DATA_DIR/tenants", backups: "DATA_DIR/backups" }; } catch { /* configuration already reported */ }
  console.log(JSON.stringify({ ...result, roots }));
  if (result.status !== "ok") process.exitCode = 1;
}
