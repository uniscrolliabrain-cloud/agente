import { mkdir, mkdtemp, cp, readFile, lstat, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, isAbsolute } from "node:path";
import { createPool } from "./db.ts";
import { connection, withPostgresRestoreTools } from "./backup-postgres.ts";
import { assertDisjointBackupPaths, canonicalBackupPath } from "./backup.ts";
import { inspectBackupTree, verifyBackupInventory } from "./backup-integrity.ts";

export interface IsolatedRestoreOptions {
  from: string;
  activeDataDir: string;
  activeDatabaseUrl: string;
  targetDataDir: string;
  targetDatabaseUrl: string;
  execute: boolean;
}

async function absent(path: string) {
  try { await lstat(path); throw Error("RESTORE_DESTINATION_EXISTS"); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
}

// Require an explicitly named local recovery DB, never a production endpoint.
// Compare actual database name and server endpoint, not merely DSN strings.
function localEndpoint(dsn: string) {
  const { env } = connection(dsn);
  const host = env.PGHOST!;
  const port = env.PGPORT!;
  const name = env.PGDATABASE!;
  if (!["127.0.0.1", "::1", "localhost"].includes(host) && !isAbsolute(host))
    throw Error("RESTORE_LOCAL_ENDPOINT_REQUIRED");
  return { host, port, name };
}

async function inspectDatabase(dsn: string, requireEmpty: boolean) {
  const pool = createPool(dsn);
  try {
    const { rows: [info] } = await pool.query(`
      SELECT current_database() AS name, current_setting('port') AS port,
        current_setting('server_version_num')::integer AS version,
        inet_server_addr()::text AS address,
        (SELECT count(*)::integer FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
          WHERE n.nspname NOT IN ('pg_catalog','information_schema') AND n.nspname NOT LIKE 'pg_toast%'
          AND n.nspname NOT LIKE 'pg_temp_%') AS objects,
        (SELECT count(*)::integer FROM pg_namespace WHERE nspname NOT IN ('public','pg_catalog','information_schema','pg_toast')
          AND nspname NOT LIKE 'pg_temp_%' AND nspname NOT LIKE 'pg_toast_temp_%') AS schemas,
        (SELECT count(*)::integer FROM pg_extension WHERE extname <> 'plpgsql') AS extensions,
        (SELECT count(*)::integer FROM pg_stat_activity WHERE datname=current_database() AND backend_type='client backend' AND pid<>pg_backend_pid()) AS sessions
    `);
    if (requireEmpty && (info.objects !== 0 || info.schemas !== 0 || info.extensions !== 0 || info.sessions !== 0))
      throw Error("RESTORE_DATABASE_NOT_EMPTY");
    return info as { name: string; port: string; version: number; address: string | null };
  } catch (error) {
    if (error instanceof Error && error.message === "RESTORE_DATABASE_NOT_EMPTY") throw error;
    throw Error("RESTORE_DATABASE_UNAVAILABLE");
  } finally { await pool.end(); }
}

type RestoreCheckpoint = "reserved" | "before_sql" | "after_sql";
type RestoreObserver = (phase: RestoreCheckpoint) => Promise<void>;
type Identity = { dev: number; ino: number };
async function directoryIdentity(path: string): Promise<Identity> {
  const info = await lstat(path);
  if (!info.isDirectory() || info.isSymbolicLink() || await canonicalBackupPath(path) !== path) throw Error("RESTORE_DESTINATION_CHANGED");
  return { dev: info.dev, ino: info.ino };
}
async function assertIdentity(path: string, expected: Identity) {
  try {
    const actual = await directoryIdentity(path);
    if (actual.dev !== expected.dev || actual.ino !== expected.ino) throw Error();
  } catch { throw Error("RESTORE_DESTINATION_CHANGED"); }
}

export async function restoreIsolated(options: IsolatedRestoreOptions, observe?: RestoreObserver) {
  if ((await lstat(options.from)).isSymbolicLink()) throw Error("RESTORE_SOURCE_SYMLINK");
  const from = await canonicalBackupPath(options.from);
  const target = await canonicalBackupPath(options.targetDataDir);
  const active = await canonicalBackupPath(options.activeDataDir);
  await assertDisjointBackupPaths(from, target);
  await assertDisjointBackupPaths(active, target);
  await absent(target);
  const sourceEndpoint = localEndpoint(options.activeDatabaseUrl);
  const destination = localEndpoint(options.targetDatabaseUrl);
  // A separate name is required even if servers differ; an explicit local
  // recovery prefix limits accidental selection of an operational database.
  if (!/^agntia_restore_[a-z0-9_]{1,40}$/.test(destination.name) || sourceEndpoint.name === destination.name)
    throw Error("RESTORE_DISTINCT_DATABASE_REQUIRED");
  await verifyBackupInventory(from);
  const manifest = JSON.parse(await readFile(join(from, "manifest.json"), "utf8"));
  if (manifest.database?.engine !== "postgres" || manifest.database?.coverage !== "logical_dump" ||
      manifest.database?.dumpIncluded !== true || manifest.database?.dump?.format !== "custom")
    throw Error("RESTORE_NATIVE_DUMP_REQUIRED");
  // Only restore known application roots, never arbitrary archive entries.
  const roots = (await readdir(from)).filter(name => name !== "manifest.json" && name !== "database.dump");
  if (roots.some(name => !["files", "tenants", "session-signing-key"].includes(name))) throw Error("RESTORE_UNEXPECTED_ROOT");
  const sourceInfo = await inspectDatabase(options.activeDatabaseUrl, false);
  const targetInfo = await inspectDatabase(options.targetDatabaseUrl, true);
  // A TCP forwarding layer (Docker/NAT) can expose a different client port
  // from current_setting('port'). The authenticated connection already uses
  // the specified client endpoint. For Unix sockets the port is part of the
  // socket filename and must match the server setting exactly.
  const matches = (endpoint: ReturnType<typeof localEndpoint>, info: Awaited<ReturnType<typeof inspectDatabase>>) =>
    info.name === endpoint.name && (isAbsolute(endpoint.host)
      ? info.address === null && info.port === endpoint.port
      : info.address !== null);
  const sameClientEndpoint = sourceEndpoint.host === destination.host && sourceEndpoint.port === destination.port;
  if (!matches(sourceEndpoint, sourceInfo) || !matches(destination, targetInfo) ||
      sourceInfo.name === targetInfo.name ||
      (sameClientEndpoint && (sourceInfo.port !== targetInfo.port || sourceInfo.address !== targetInfo.address)))
    throw Error("RESTORE_ENDPOINT_MISMATCH");
  const serverMajor = Number(String(manifest.database.dump.serverVersion).split(".")[0]);
  const targetMajor = Math.floor(targetInfo.version / 10000);
  if (!Number.isInteger(serverMajor) || serverMajor !== targetMajor) throw Error("RESTORE_VERSION_MISMATCH");
  return withPostgresRestoreTools(options.targetDatabaseUrl, async run => {
    const version = Number((await run(["--version"])).match(/\b(\d+)\.\d+/)?.[1]);
    if (version < serverMajor || !Number.isInteger(version)) throw Error("RESTORE_CLIENT_VERSION_MISMATCH");
    const catalog = await run(["--list", join(from, "database.dump")]);
    if (!catalog.includes("TOC Entries:") || !catalog.includes("Dumped from database version:")) throw Error("RESTORE_INVALID_CATALOG");
    const plan = { mode: options.execute ? "execute" : "plan", databaseMajor: targetMajor, sourceIntact: true, consistency: "not_certified" };
    if (!options.execute) return { ...plan, available: false };
    await mkdir(dirname(target), { recursive: true, mode: 0o700 });
    const parent = await directoryIdentity(dirname(target));
    const stage = await mkdtemp(join(dirname(target), ".restore-stage-"));
    const stageIdentity = await directoryIdentity(stage);
    // Reserve target exclusively. Never replace or delete an existing target.
    try {
      await mkdir(target, { mode: 0o700 });
    } catch (error) { await rm(stage, { recursive: true, force: true }); throw error; }
    const targetIdentity = await directoryIdentity(target);
    let phase = "reserved";
    let sqlRestored = false;
    const assertDestination = async () => {
      await assertIdentity(dirname(target), parent);
      await assertIdentity(target, targetIdentity);
      await assertIdentity(stage, stageIdentity);
    };
    try {
      await assertDestination();
      await writeFile(join(target, ".restore-incomplete"), "restore in progress\n", { flag: "wx", mode: 0o600 });
      await observe?.("reserved");
      await assertDestination();
      for (const root of roots) await cp(join(from, root), join(stage, root), { recursive: true, force: false, errorOnExist: true });
      const expected = await inspectBackupTree(from, roots);
      if (JSON.stringify(await inspectBackupTree(stage, roots, true)) !== JSON.stringify(expected)) throw Error("RESTORE_FILE_MISMATCH");
      phase = "before_sql";
      await observe?.("before_sql");
      await assertDestination();
      await verifyBackupInventory(from);
      await inspectDatabase(options.targetDatabaseUrl, true);
      // No --clean or --create: only the explicitly empty recovery DB.
      await run(["--exit-on-error", "--single-transaction", "--no-owner", "--no-privileges", "--no-password", "--dbname", destination.name, join(from, "database.dump")]);
      sqlRestored = true;
      phase = "after_sql";
      await observe?.("after_sql");
      await assertDestination();
      await inspectDatabase(options.targetDatabaseUrl, false);
      for (const root of roots) {
        await assertDestination();
        await absent(join(target, root));
        await rename(join(stage, root), join(target, root));
      }
      if (JSON.stringify(await inspectBackupTree(target, roots)) !== JSON.stringify(expected)) throw Error("RESTORE_FILE_MISMATCH");
      await verifyBackupInventory(from);
      await assertDestination();
      await absent(join(target, ".restore-ready"));
      await writeFile(join(target, ".restore-incomplete"), JSON.stringify({ available: true, consistency: "not_certified" }), { mode: 0o600 });
      await assertDestination();
      await rename(join(target, ".restore-incomplete"), join(target, ".restore-ready"));
      return { ...plan, available: true };
    } catch (error) {
      // Only write a failure receipt to the directory we actually reserved.
      // If it was replaced, do not touch the new occupant or its markers.
      try {
        await assertIdentity(dirname(target), parent);
        await assertIdentity(target, targetIdentity);
        await writeFile(join(target, ".restore-failed"), JSON.stringify({ available: false, phase, sqlRestored, retry: "new_empty_database_and_new_directory" }), { flag: "wx", mode: 0o600 });
      } catch { /* destination changed or failure receipt unavailable */ }
      throw error;
    } finally {
      // Preserve foreign directories, even if an attacker moved one over stage.
      try {
        await assertIdentity(dirname(target), parent);
        await assertIdentity(stage, stageIdentity);
        await rm(stage, { recursive: true, force: true });
      } catch { /* operator must inspect displaced staging */ }
    }
  });
}
