import { mkdir, rm, readdir, lstat } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { createPool } from "./db.ts";

// The guard is opt-in for the local installation; no change to cloud startup.
export async function registerLocalWriter(dataDir: string, databaseUrl?: string): Promise<void> {
  let name = "";
  if (databaseUrl) {
    // Let the Store's existing validation handle unrelated legacy DSN formats.
    try { name = decodeURIComponent(new URL(databaseUrl).pathname.slice(1)); } catch { /* not a recovery URL */ }
  }
  if (name.startsWith("agntia_restore_")) throw Error("RESTORE_REHEARSAL_ENTRYPOINT_REQUIRED");
  for (const marker of [".restore-ready", ".restore-incomplete", ".restore-failed"]) {
    try { await lstat(join(dataDir, marker)); throw Error("RESTORE_REHEARSAL_ENTRYPOINT_REQUIRED"); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  }
  if (process.env.TERMUX_BACKUP_GUARD !== "1") return;
  await mkdir(dataDir, { recursive: true, mode: 0o700 });
  const writers = join(dataDir, ".backup-writers");
  await mkdir(writers, { recursive: true, mode: 0o700 });
  const own = join(writers, String(process.pid) + "-" + randomUUID());
  await mkdir(own, { mode: 0o700 });
  try {
    try { await lstat(join(dataDir, ".backup-lock")); throw Error("BACKUP_MAINTENANCE_ACTIVE"); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  } catch (error) { await rm(own, { recursive: true, force: true }); throw error; }
  // Release only when the process has actually exited. A crash leaves a
  // conservative stale registration, requiring operator verification.
  process.once("exit", () => {
    // synchronous cleanup in exit event
    try { requireCleanup(own); } catch { /* fail closed */ }
  });
}
import { rmdirSync } from "node:fs";
function requireCleanup(path: string) { rmdirSync(path); }

export async function assertLocalWritersStopped(dataDir: string, databaseUrl: string): Promise<void> {
  if (process.env.TERMUX_BACKUP_GUARD !== "1") throw Error("BACKUP_MAINTENANCE_UNVERIFIED");
  const dir = join(dataDir, ".backup-writers");
  // An absent registry is not evidence that the launcher was enrolled.
  try {
    if ((await lstat(dir)).isSymbolicLink() || (await readdir(dir)).length !== 0) throw Error("BACKUP_WRITERS_ACTIVE");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") throw Error("BACKUP_MAINTENANCE_UNVERIFIED");
    throw error;
  }
  const pool = createPool(databaseUrl);
  try {
    const { rows } = await pool.query("SELECT count(*)::integer AS count FROM pg_stat_activity WHERE datname=current_database() AND (backend_type='client backend' OR backend_type IS NULL) AND pid<>pg_backend_pid()");
    if (rows[0]?.count !== 0) throw Error("BACKUP_SQL_WRITERS_UNVERIFIED");
  } finally { await pool.end(); }
}
