import { mkdir, cp, readdir, stat, writeFile, readFile, rm, mkdtemp, rename, lstat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { connection, writePostgresDump } from "./backup-postgres.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");

export interface BackupOptions {
  outDir?: string;
  sourceDir?: string;
  retentionDays?: number;
  // BACKUP_DATA_DIR_V1 - en produccion el estado vive en DATA_DIR (/data en la
  // imagen), no en <repo>/.agente: dentro del contenedor `repoRoot` resuelve a
  // /app/dist y el backup fallaba con "No existe /app/dist/.agente".
  dataDir?: string;
  databaseUrl?: string;
}

export interface BackupResult {
  outDir: string;
  createdAt: string;
  bytes: number;
  pruned: number;
}

/** DATABASE_URL selecciona PostgreSQL aunque se conecte por loopback o socket. */
export function databaseMode(databaseUrl = process.env.DATABASE_URL): "embedded" | "postgres" {
  return databaseUrl ? "postgres" : "embedded";
}

export async function assertBackupEntry(path: string): Promise<true> {
  const entry = await lstat(path);
  if (!entry.isDirectory() && !entry.isFile()) {
    throw new Error("La copia solo admite archivos y carpetas normales.");
  }
  return true;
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
  const source = options.sourceDir ? resolve(options.sourceDir) : defaultSource;
  if (!existsSync(source)) {
    throw new Error(`No existe ${source}. Nada que respaldar.`);
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  // BACKUP_DATA_DIR_V1 - los backups se guardan junto al dato, no en el
  // directorio del compilado (que es de solo lectura y se pierde al desplegar).
  const backupsDir = join(options.dataDir ? resolve(options.dataDir) : repoRoot, "backups");
  const out = options.outDir ? resolve(options.outDir) : join(backupsDir, stamp);
  const targetInSource = relative(source, out).split(sep)[0];
  if (!targetInSource || ["files", "tenants", "postgres", "session-signing-key"].includes(targetInSource)) {
    throw new Error("La copia debe quedar fuera de los archivos que se respaldan.");
  }
  if (existsSync(out)) throw new Error("El destino de la copia ya existe.");
  await mkdir(dirname(out), { recursive: true, mode: 0o700 });
  const stage = await mkdtemp(join(dirname(out), ".backup-"));
  const databaseUrl = options.databaseUrl ?? process.env.DATABASE_URL;
  const mode = databaseMode(databaseUrl);
  const createdAt = new Date().toISOString();
  let totalBytes = 0;
  try {
    let sourceDatabase: string | undefined;
    if (mode === "postgres" && databaseUrl) {
      sourceDatabase = connection(databaseUrl).env.PGDATABASE;
      const dump = await writePostgresDump(databaseUrl, join(stage, "database.dump"));
      totalBytes += dump.bytes;
    }
    const paths = mode === "postgres"
      ? ["files", "tenants", "session-signing-key"]
      : ["postgres", "files", "tenants", "session-signing-key"];
    for (const name of paths) {
      const from = join(source, name);
      if (!existsSync(from)) continue;
      await cp(from, join(stage, name), { recursive: true, filter: assertBackupEntry });
      const info = await stat(from);
      totalBytes += info.isDirectory() ? await dirSize(from) : info.size;
    }
    await writeFile(join(stage, "manifest.json"), JSON.stringify({
      createdAt,
      node: process.version,
      bytes: totalBytes,
      database: { mode, sourceDatabase },
      empty: totalBytes === 0,
    }, null, 2), { mode: 0o600 });
    await rename(stage, out);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }

  const pruned =
    options.retentionDays && !options.outDir
      ? await pruneOld(backupsDir, options.retentionDays)
      : 0;

  return { outDir: out, createdAt, bytes: totalBytes, pruned };
}