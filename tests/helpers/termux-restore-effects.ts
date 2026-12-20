import { Client } from "pg";
import { readFile, lstat } from "node:fs/promises";
import { join } from "node:path";
import { connection } from "../../apps/server/src/backup-postgres.ts";

export async function inspectRestoredEffects(dsn: string, dataDir: string) {
  const { env } = connection(dsn);
  if (!/^agntia_restore_[a-z0-9_]{1,40}$/.test(env.PGDATABASE!) ||
      !(["127.0.0.1", "::1", "localhost"].includes(env.PGHOST!) || env.PGHOST!.startsWith("/")))
    throw Error("RESTORE_INSPECTION_LOCAL_ONLY");
  const marker = join(dataDir, ".restore-ready");
  const info = await lstat(marker);
  if (!info.isFile() || info.isSymbolicLink() || info.size > 4096 ||
      JSON.parse(await readFile(marker, "utf8")).available !== true) throw Error("RESTORE_INSPECTION_NOT_READY");
  for (const name of [".restore-incomplete", ".restore-failed"]) {
    try { await lstat(join(dataDir, name)); throw Error("RESTORE_INSPECTION_NOT_READY"); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  }
  const client = new Client({ connectionString: dsn, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    await client.query("BEGIN READ ONLY");
    await client.query("SET LOCAL statement_timeout = '5000ms'");
    const { rows: [identity] } = await client.query("SELECT current_database() AS name, current_setting('transaction_read_only') AS readonly");
    if (identity.name !== env.PGDATABASE || identity.readonly !== "on") throw Error("RESTORE_INSPECTION_IDENTITY");
    const { rows } = await client.query(`
      SELECT kind, COALESCE(data->>'status','unspecified') AS status, count(*)::integer AS count
      FROM records WHERE kind IN ('actions','action-dispatch','approval-requests','tasks')
      GROUP BY kind, data->>'status' ORDER BY kind,status
    `);
    await client.query("ROLLBACK");
    return { mode: "read_only", runtimeStarted: false, states: rows };
  } catch { throw Error("RESTORE_INSPECTION_FAILED"); }
  finally { await client.end(); }
}
