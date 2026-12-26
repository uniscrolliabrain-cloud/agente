// Recupera una copia global en una carpeta nueva y una base de ensayo vacía.
import { cp, lstat, mkdir, mkdtemp, readFile, rename, rm, rmdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { connection, withPostgresRestoreTools } from "./backup-postgres.ts";
import { assertBackupEntry } from "./backup.ts";
import { createPool } from "./db.ts";

async function exists(path: string) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

async function restorePostgres(databaseUrl: string, dump: string) {
  const pool = createPool(databaseUrl);
  try {
    const client = await pool.connect();
    try {
      const { rows: [lock] } = await client.query("SELECT pg_try_advisory_lock(182746193, 15) AS held");
      if (lock?.held !== true) throw new Error("Ya hay otra restauración en esta base.");
      const { rows: [state] } = await client.query(`
        SELECT
          EXISTS (SELECT FROM pg_class WHERE relnamespace = 'public'::regnamespace)
          OR EXISTS (SELECT FROM pg_proc WHERE pronamespace = 'public'::regnamespace)
          OR EXISTS (SELECT FROM pg_type WHERE typnamespace = 'public'::regnamespace)
          OR EXISTS (SELECT FROM pg_extension WHERE extname <> 'plpgsql')
          OR EXISTS (SELECT FROM pg_namespace WHERE nspname NOT IN
            ('public', 'pg_catalog', 'information_schema', 'pg_toast'))
          OR EXISTS (SELECT FROM pg_stat_activity WHERE datname=current_database()
            AND backend_type = 'client backend' AND pid <> pg_backend_pid())
          AS occupied
      `);
      if (state?.occupied !== false) throw new Error("La base de destino tiene objetos o conexiones activas.");
      await withPostgresRestoreTools(databaseUrl, run => run([
        "--exit-on-error", "--single-transaction", "--no-owner", "--no-privileges",
        "--no-password", "--dbname", connection(databaseUrl).env.PGDATABASE!, dump,
      ]));
    } finally {
      client.release(true);
    }
  } finally {
    await pool.end();
  }
}

export async function restoreBackup(options: { from: string; to: string; databaseUrl?: string }) {
  const from = resolve(options.from);
  const to = resolve(options.to);
  const manifest = JSON.parse(await readFile(join(from, "manifest.json"), "utf8")) as {
    database?: { mode?: string; sourceDatabase?: string };
  };
  const database = manifest.database;
  if (database?.mode !== "embedded" && database?.mode !== "postgres") {
    throw new Error("La copia no acredita que contenga una base recuperable.");
  }
  if (database.mode === "postgres") {
    const target = options.databaseUrl && connection(options.databaseUrl).env.PGDATABASE;
    if (!database.sourceDatabase || !target || !/^agntia_restore_[a-z0-9_]{1,40}$/.test(target) ||
        target === database.sourceDatabase) {
      throw new Error("Usa una base explícita y distinta con nombre agntia_restore_…");
    }
  } else if (options.databaseUrl) {
    throw new Error("Una copia de PGlite se restaura sin conexión PostgreSQL.");
  }
  if (database.mode === "embedded" && !(await lstat(join(from, "postgres"))).isDirectory()) {
    throw new Error("La copia no contiene la carpeta de PGlite.");
  }
  await mkdir(dirname(to), { recursive: true, mode: 0o700 });
  await mkdir(to, { mode: 0o700 });
  let stage: string | undefined;
  let completed = false;
  try {
    stage = await mkdtemp(join(dirname(to), ".restore-"));
    const roots = ["files", "tenants", "session-signing-key"];
    if (database.mode === "embedded") roots.push("postgres");
    for (const name of roots) {
      const input = join(from, name);
      if (await exists(input)) await cp(input, join(stage, name), { recursive: true, filter: assertBackupEntry });
    }
    if (database.mode === "postgres" && options.databaseUrl) {
      const dump = join(from, "database.dump");
      if (!(await lstat(dump)).isFile()) throw new Error("Falta el volcado PostgreSQL.");
      await restorePostgres(options.databaseUrl, dump);
    }
    await rename(stage, to);
    completed = true;
  } finally {
    if (stage) await rm(stage, { recursive: true, force: true });
    if (!completed) await rmdir(to);
  }
}
