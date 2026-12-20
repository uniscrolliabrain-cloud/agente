import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { lstat, readdir, chmod, readFile } from "node:fs/promises";
import { join } from "node:path";

export type BackupEntry = { path: string; bytes: number; sha256: string };
export function validateBackupRelativePath(path: string): void {
  if (!path || path.includes("\\") || path.split("/").some(part => !part || part === "." || part === ".." || /[\x00-\x1f:]/.test(part))) throw Error("BACKUP_INVALID_RELATIVE_PATH");
}

// Reject all symlinks, including internal ones, rather than following them.
export async function inspectBackupTree(base: string, roots: string[], restrict = false): Promise<BackupEntry[]> {
  const entries: BackupEntry[] = [];
  let nodes = 0;
  async function walk(path: string, depth: number) {
    validateBackupRelativePath(path);
    if (++nodes > 100000 || depth > 64) throw Error("BACKUP_INVENTORY_LIMIT");
    const full = join(base, ...path.split("/"));
    const info = await lstat(full);
    if (info.isSymbolicLink()) throw Error("BACKUP_SYMLINK_REJECTED");
    if (info.isDirectory()) {
      if (restrict) await chmod(full, 0o700);
      entries.push({ path: path + "/", bytes: 0, sha256: "directory" });
      for (const name of (await readdir(full)).sort()) await walk(path + "/" + name, depth + 1);
    } else if (info.isFile()) {
      if (restrict) await chmod(full, 0o600);
      const hash = createHash("sha256");
      let bytes = 0;
      for await (const chunk of createReadStream(full)) { hash.update(chunk); bytes += chunk.length; }
      if (bytes !== info.size) throw Error("BACKUP_FILE_CHANGED");
      entries.push({ path, bytes, sha256: hash.digest("hex") });
    } else throw Error("BACKUP_UNSUPPORTED_FILE");
  }
  for (const root of [...roots].sort()) await walk(root, 0);
  return entries;
}

export async function verifyBackupInventory(base: string) {
  const file = join(base, "manifest.json");
  const info = await lstat(file);
  if (!info.isFile() || info.isSymbolicLink() || info.size > 32 * 1024 * 1024) throw Error("BACKUP_INVALID_MANIFEST");
  const manifest = JSON.parse(await readFile(file, "utf8"));
  if (manifest.schema !== "GLOBAL_BACKUP_V2" || !Array.isArray(manifest.inventory)) throw Error("BACKUP_UNVERIFIED_MANIFEST");
  for (const entry of manifest.inventory) {
    if (!entry || typeof entry.path !== "string") throw Error("BACKUP_INVALID_RELATIVE_PATH");
    validateBackupRelativePath(entry.path.endsWith("/") ? entry.path.slice(0, -1) : entry.path);
  }
  const roots = (await readdir(base)).filter(name => name !== "manifest.json");
  const actual = await inspectBackupTree(base, roots);
  if (JSON.stringify(actual) !== JSON.stringify(manifest.inventory) ||
      actual.reduce((sum, item) => sum + item.bytes, 0) !== manifest.bytes) throw Error("BACKUP_INTEGRITY_MISMATCH");
  const dump = actual.find(item => item.path === "database.dump");
  if (manifest.database?.dumpIncluded === true) {
    if (!dump || manifest.database.coverage !== "logical_dump" || manifest.database.dump?.sha256 !== dump.sha256 ||
        manifest.database.dump?.bytes !== dump.bytes || manifest.database.dump?.path !== dump.path) throw Error("BACKUP_DUMP_MISMATCH");
  } else if (dump || manifest.database?.coverage === "logical_dump") throw Error("BACKUP_DUMP_MISMATCH");
  return { manifest, roots, inventory: actual };
}
