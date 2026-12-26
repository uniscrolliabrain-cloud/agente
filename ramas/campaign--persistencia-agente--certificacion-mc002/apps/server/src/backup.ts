import { mkdir, cp, readdir, writeFile, rm, realpath, lstat, mkdtemp, rename, readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { join, resolve, dirname, relative, isAbsolute, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { writePostgresDump } from "./backup-postgres.ts";
import { assertLocalWritersStopped } from "./backup-maintenance.ts";
import { inspectBackupTree, validateBackupRelativePath, verifyBackupInventory } from "./backup-integrity.ts";
import { logWarn } from "./log.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");

export interface BackupOptions {
  outDir?: string;
  includePostgresDump?: boolean;
  requireMaintenance?: boolean;
  sourceDir?: string;
  retentionDays?: number;
  automatic?: boolean;
  signal?: AbortSignal;
  // BACKUP_DATA_DIR_V1 - en produccion el estado vive en DATA_DIR (/data en la
  // imagen), no en <repo>/.agente: dentro del contenedor `repoRoot` resuelve a
  // /app/dist y el backup fallaba con "No existe /app/dist/.agente".
  dataDir?: string;
}

export interface BackupResult {
  outDir: string;
  createdAt: string;
  bytes: number;
  pruned: number;
  databaseCoverage: "none" | "filesystem_copy" | "logical_dump";
}

/** Motor del Store, no ubicación geográfica. "external" conserva el
 * significado histórico: la base no forma parte de la copia filesystem. */
export function databaseMode(): {
  mode: "embedded" | "external";
  engine: "pglite" | "postgres";
  transport: "embedded" | "unix_socket" | "tcp" | "unknown";
  host: string | null;
} {
  const dsn = process.env.DATABASE_URL;
  if (!dsn) return { mode: "embedded", engine: "pglite", transport: "embedded", host: null };
  try {
    const url = new URL(dsn);
    if (!["postgres:", "postgresql:"].includes(url.protocol)) throw Error();
    // node-postgres accepts a host query parameter overriding the URL host.
    // Do not publish a socket path or connection credentials.
    const host = url.searchParams.get("host") ?? url.hostname;
    const transport = host.startsWith("/") || host.startsWith("@") ? "unix_socket" : host ? "tcp" : "unknown";
    if (url.searchParams.has("host") && !host) throw Error();
    return { mode: "external", engine: "postgres", transport, host: transport === "tcp" ? host : null };
  } catch {
    throw Error("BACKUP_INVALID_DATABASE_URL");
  }
}

/** Resolve existing ancestors too: a symlink must not bypass overlap checks. */
export async function canonicalBackupPath(path: string): Promise<string> {
  const absolute = resolve(path);
  try { return await realpath(absolute); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    // A dangling symlink is not a nonexistent destination.
    try { await lstat(absolute); throw Error("BACKUP_UNRESOLVED_PATH"); }
    catch (missing) { if ((missing as NodeJS.ErrnoException).code !== "ENOENT") throw missing; }
    const parent = dirname(absolute);
    if (parent === absolute) throw error;
    return join(await canonicalBackupPath(parent), basename(absolute));
  }
}

function containsPath(parent: string, child: string): boolean {
  const rel = relative(parent, child);
  return rel === "" || (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + sep));
}

export async function assertDisjointBackupPaths(a: string, b: string): Promise<void> {
  const [left, right] = await Promise.all([canonicalBackupPath(a), canonicalBackupPath(b)]);
  if (containsPath(left, right) || containsPath(right, left)) throw Error("BACKUP_PATH_OVERLAP");
}

/** These are logical roots, not PostgreSQL server-side cluster paths. */
export function persistenceRoots(dataDir: string, databaseUrl?: string) {
  const root = resolve(dataDir);
  return { dataDir: root, pglite: databaseUrl ? null : join(root, "postgres"),
    legacyFiles: join(root, "files"), tenants: join(root, "tenants"),
    signingKey: join(root, "session-signing-key"), backups: join(root, "backups") };
}

async function pruneAutomaticCopies(root: string, latest: string, days: number, engine: "pglite" | "postgres", coverage: BackupResult["databaseCoverage"]) {
  if (!Number.isFinite(days) || days <= 0) return 0;
  const cutoff = Date.now() - days * 86_400_000;
  let pruned = 0;
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^\d{4}-\d{2}-\d{2}T[\dZ-]+-[a-f0-9-]{36}$/.test(entry.name)) continue;
    const candidate = join(root, entry.name);
    if (candidate === latest) continue;
    try {
      const file = join(candidate, "manifest.json");
      const info = await lstat(file);
      if (!info.isFile() || info.size > 32 * 1024 * 1024) continue;
      const manifest = JSON.parse(await readFile(file, "utf8"));
      if (manifest.schema !== "GLOBAL_BACKUP_V2" || manifest.origin !== "automatic_filesystem" ||
          manifest.database?.dumpIncluded !== false || manifest.database?.engine !== engine || manifest.database?.coverage !== coverage ||
          !(Date.parse(manifest.createdAt) < cutoff)) continue;
      await rm(candidate, { recursive: true });
      pruned++;
    } catch { logWarn("backup.automatic_retention", { note: "Could not prune an older automatic copy." }); }
  }
  return pruned;
}

export async function runBackup(options: BackupOptions = {}): Promise<BackupResult> {
  // BACKUP_DATA_DIR_V1 - el origen por defecto es DATA_DIR si se conoce.
  options.signal?.throwIfAborted();
  const defaultSource = options.dataDir ? resolve(options.dataDir) : join(repoRoot, ".agente");
  const source = await canonicalBackupPath(options.sourceDir ?? defaultSource);
  if (!existsSync(source)) {
    throw new Error(`No existe ${source}. Nada que respaldar.`);
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-") + "-" + randomUUID();
  // BACKUP_DATA_DIR_V1 - los backups se guardan junto al dato, no en el
  // directorio del compilado (que es de solo lectura y se pierde al desplegar).
  const backupsDir = join(options.dataDir ? resolve(options.dataDir) : repoRoot, "backups");
  if (options.automatic && (options.outDir || options.includePostgresDump || options.requireMaintenance)) {
    throw Error("BACKUP_INVALID_AUTOMATIC_OPTIONS");
  }
  const automaticDir = join(source, "backups", "automatic");
  const out = await canonicalBackupPath(options.outDir ?? join(options.automatic ? automaticDir : backupsDir, stamp));
  if (options.automatic && (dirname(out) !== automaticDir || await canonicalBackupPath(automaticDir) !== automaticDir)) {
    throw Error("BACKUP_AUTOMATIC_PATH_ALIAS");
  }
  const database = databaseMode();
  // The default backups subtree is allowed, but never a copied data root.
  if (containsPath(out, source)) throw Error("BACKUP_PATH_OVERLAP");
  for (const name of ["postgres", "files", "tenants", "session-signing-key"]) {
    await assertDisjointBackupPaths(join(source, name), out);
  }
  const explicitDump = options.includePostgresDump === true && database.engine === "postgres";
  if (options.requireMaintenance && !explicitDump) throw Error("BACKUP_MAINTENANCE_REQUIRES_POSTGRES_DUMP");
  const lock = join(source, ".backup-lock");
  await mkdir(lock, { mode: 0o700 }).catch(error => { if (error.code === "EEXIST") throw Error("BACKUP_ALREADY_RUNNING"); throw error; });
  let stage: string | undefined;
  try {
  if (options.requireMaintenance) await assertLocalWritersStopped(source, process.env.DATABASE_URL!);
  const paths = database.mode === "external"
    ? ["files", "session-signing-key"]
    : ["postgres", "files", "session-signing-key"];
  // Do not copy entire tenant roots: they also contain earlier backups.
  const tenants = join(source, "tenants");
  const issues: string[] = [];
  if (existsSync(tenants)) {
    const info = await lstat(tenants);
    if (!info.isDirectory() || info.isSymbolicLink()) throw Error("BACKUP_SYMLINK_REJECTED");
    for (const id of (await readdir(tenants)).sort()) {
      validateBackupRelativePath(id);
      const tenant = join(tenants, id);
      const entry = await lstat(tenant);
      if (entry.isSymbolicLink()) throw Error("BACKUP_SYMLINK_REJECTED");
      if (!entry.isDirectory()) continue;
      const documents = join(tenant, "files");
      try { await lstat(documents); paths.push("tenants/" + id + "/files"); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
    }
  }
  const present: string[] = [];
  for (const path of paths) {
    try { await lstat(join(source, path)); present.push(path); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      issues.push("missing_optional_root:" + path);
    }
  }
  // Inspect source before copying, reject symlinks and special files.
  await inspectBackupTree(source, present);
  await mkdir(dirname(out), { recursive: true });
  if (existsSync(out)) throw Error("BACKUP_DESTINATION_EXISTS");
  stage = await mkdtemp(join(dirname(out), ".backup-stage-"));
  const staging = stage;
  for (const path of present) {
    options.signal?.throwIfAborted();
    const to = join(staging, path);
    await mkdir(dirname(to), { recursive: true, mode: 0o700 });
    await cp(join(source, path), to, { recursive: true, errorOnExist: true, force: false });
  }
  options.signal?.throwIfAborted();
  let databaseCoverage: BackupResult["databaseCoverage"] = "none";
  const dump = explicitDump ? await writePostgresDump(process.env.DATABASE_URL!, join(staging, "database.dump"), options.signal) : undefined;
  const inventory = await inspectBackupTree(staging, await readdir(staging), true);
  const totalBytes = inventory.reduce((sum, item) => sum + item.bytes, 0);
  const dumpEntry = inventory.find(item => item.path === "database.dump");
  if (dump && (!dumpEntry || dumpEntry.bytes !== dump.bytes)) throw Error("BACKUP_DUMP_MISMATCH");
  if (dump) databaseCoverage = "logical_dump";
  else if (inventory.some(item => item.path.startsWith("postgres/") && item.bytes > 0)) databaseCoverage = "filesystem_copy";
  if (databaseCoverage === "none") issues.push("database_not_included");
  if (options.requireMaintenance) await assertLocalWritersStopped(source, process.env.DATABASE_URL!);
  // Even an empty local registry and SQL session census cannot establish that
  // the actual Android launcher and all external writers obey this protocol.
  issues.push("joint_consistency_not_certified");
  const manifest = {
    schema: "GLOBAL_BACKUP_V2",
    formatVersion: 2,
    origin: options.automatic ? "automatic_filesystem" : "manual",
    gitSha: /^[a-f0-9]{40}$/i.test(process.env.GITHUB_SHA ?? "") ? process.env.GITHUB_SHA : null,
    inventory,
    issues,
    consistency: "not_certified",
    maintenance: options.requireMaintenance ? "local_guard_and_sql_census_passed" : "not_checked",
    recoveryRequirements: {
      tokenEncryptionKey: "Preserve original TOKEN_ENCRYPTION_KEY separately if configured; never included.",
      sessionSigningKey: present.includes("session-signing-key") ? "included_private_file" : "not_included",
    },
    createdAt: new Date().toISOString(),
    source,
    node: process.version,
    bytes: totalBytes,
    // BACKUP_DATABASE_MODE_V1 - el manifiesto declara explicitamente que la
    // base no viaja aqui cuando es externa. Sin esto, un backup vacio se lee
    // como un backup valido.
    database: {
      mode: database.mode,
      engine: database.engine,
      transport: database.transport,
      host: database.host,
      coverage: databaseCoverage,
      dumpIncluded: Boolean(dump),
      ...(dump ? { dump: { ...dump, sha256: dumpEntry!.sha256 } } : {}),
      recovery:
        dump ? "Dump lógico validado por catálogo; restauración y consistencia conjunta aún no certificadas."
          : database.mode === "external"
          ? "PostgreSQL nativo NO incluido: se requiere un dump o respaldo independiente del motor."
          : databaseCoverage === "filesystem_copy"
            ? "Copia filesystem de PGlite; consistencia y restauración no certificadas."
            : "No se incluyeron datos de PGlite.",
    },
    empty: totalBytes === 0,
  };
  if (database.mode === "external" && !dump) {
    logWarn("backup.external_database", {
      host: database.host,
      bytes: totalBytes,
      note: "Copia filesystem parcial: PostgreSQL nativo no incluido.",
    });
  }
  await writeFile(join(staging, "manifest.json"), JSON.stringify(manifest, null, 2), { encoding: "utf8", mode: 0o600, flag: "wx" });

  await verifyBackupInventory(staging);
  options.signal?.throwIfAborted();
  if (existsSync(out)) throw Error("BACKUP_DESTINATION_EXISTS");
  await rename(staging, out);
  stage = undefined;
  // Only scheduler-owned filesystem copies can be pruned. Preserve manual
  // copies, logical dumps and the newly published copy.
  let pruned = 0;
  if (options.automatic && totalBytes > 0) {
    try { pruned = await pruneAutomaticCopies(automaticDir, out, options.retentionDays ?? 0, database.engine, databaseCoverage); }
    catch { logWarn("backup.automatic_retention", { note: "Could not list automatic copies." }); }
  }

  return { outDir: out, createdAt: manifest.createdAt, bytes: totalBytes, pruned, databaseCoverage };
  } finally {
    try { if (stage) await rm(stage, { recursive: true, force: true }); }
    finally { await rm(lock, { recursive: true, force: true }); }
  }
}