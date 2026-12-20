import { mkdir, cp, readdir, stat, writeFile, readFile, rm, realpath, lstat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve, dirname, relative, isAbsolute, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { writePostgresDump } from "./backup-postgres.ts";
import { logWarn } from "./log.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");

export interface BackupOptions {
  outDir?: string;
  includePostgresDump?: boolean;
  sourceDir?: string;
  retentionDays?: number;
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

async function dirSize(path: string): Promise<number> {
  let total = 0;
  const entries = await readdir(path, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(path, entry.name);
    if (entry.isDirectory()) total += await dirSize(full);
    else total += (await stat(full)).size;
  }
  return total;
}

async function pruneOld(backupsDir: string, retentionDays: number): Promise<number> {
  if (!existsSync(backupsDir) || retentionDays <= 0) return 0;
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  let pruned = 0;
  for (const entry of await readdir(backupsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(backupsDir, entry.name);
    const manifestPath = join(full, "manifest.json");
    if (!existsSync(manifestPath)) continue;
    try {
      const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as { createdAt?: string };
      const created = manifest.createdAt ? Date.parse(manifest.createdAt) : 0;
      if (created > 0 && created < cutoff) {
        await rm(full, { recursive: true, force: true });
        pruned++;
      }
    } catch {
      /* manifest ilegible, no borrar */
    }
  }
  return pruned;
}

export async function runBackup(options: BackupOptions = {}): Promise<BackupResult> {
  // BACKUP_DATA_DIR_V1 - el origen por defecto es DATA_DIR si se conoce.
  const defaultSource = options.dataDir ? resolve(options.dataDir) : join(repoRoot, ".agente");
  const source = await canonicalBackupPath(options.sourceDir ?? defaultSource);
  if (!existsSync(source)) {
    throw new Error(`No existe ${source}. Nada que respaldar.`);
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  // BACKUP_DATA_DIR_V1 - los backups se guardan junto al dato, no en el
  // directorio del compilado (que es de solo lectura y se pierde al desplegar).
  const backupsDir = join(options.dataDir ? resolve(options.dataDir) : repoRoot, "backups");
  const out = await canonicalBackupPath(options.outDir ?? join(backupsDir, stamp));
  const database = databaseMode();
  // The default backups subtree is allowed, but never a copied data root.
  if (containsPath(out, source)) throw Error("BACKUP_PATH_OVERLAP");
  for (const name of ["postgres", "files", "tenants", "session-signing-key"]) {
    await assertDisjointBackupPaths(join(source, name), out);
  }
  const explicitDump = options.includePostgresDump === true && database.engine === "postgres";
  if (explicitDump) {
    await mkdir(dirname(out), { recursive: true });
    await mkdir(out, { mode: 0o700 }); // never overwrite an existing backup
  } else await mkdir(out, { recursive: true });
  // Con base externa no hay ficheros de Postgres que copiar: el estado vive en
  // el proveedor y su recuperacion es PITR/branch, no este directorio.
  const paths =
    database.mode === "external"
      ? ["files", "session-signing-key"]
      : ["postgres", "files", "session-signing-key"];
  let totalBytes = 0;
  let databaseCoverage: BackupResult["databaseCoverage"] = "none";
  for (const name of paths) {
    const from = join(source, name);
    if (!existsSync(from)) continue;
    const to = join(out, name);
    await cp(from, to, { recursive: true });
    const size = (await stat(from)).isDirectory() ? await dirSize(from) : (await stat(from)).size;
    totalBytes += size;
    if (name === "postgres" && size > 0) databaseCoverage = "filesystem_copy";
  }

  const dump = explicitDump ? await writePostgresDump(process.env.DATABASE_URL!, join(out, "database.dump")) : undefined;
  if (dump) { totalBytes += dump.bytes; databaseCoverage = "logical_dump"; }
  const manifest = {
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
      ...(dump ? { dump } : {}),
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
  await writeFile(join(out, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

  const pruned =
    options.retentionDays && !options.outDir
      ? await pruneOld(backupsDir, options.retentionDays)
      : 0;

  return { outDir: out, createdAt: manifest.createdAt, bytes: totalBytes, pruned, databaseCoverage };
}