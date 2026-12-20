// Restore filesystem legacy a DATA_DIR. El backend debe estar parado.
// Uso: pnpm exec tsx scripts/restore.ts --from DIR

import { cp, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { restoreIsolated } from "../apps/server/src/restore-isolated.ts";
import { readConfig } from "../apps/server/src/config.ts";
import { verifyBackupInventory } from "../apps/server/src/backup-integrity.ts";
import { assertDisjointBackupPaths, canonicalBackupPath, databaseMode } from "../apps/server/src/backup.ts";

async function main() {
  const args = process.argv.slice(2);
  const fromIdx = args.indexOf("--from");
  if (fromIdx < 0 || !args[fromIdx + 1]) {
    console.error("Uso: pnpm exec tsx scripts/restore.ts --from DIR");
    process.exit(1);
  }
  const config = readConfig();
  if (args.includes("--plan") || args.includes("--execute") || args.includes("--target-data-dir")) {
    const dest = args.indexOf("--target-data-dir");
    if (args.includes("--plan") === args.includes("--execute") || dest < 0 || !args[dest + 1] || !config.databaseUrl || !process.env.RESTORE_DATABASE_URL) throw Error("RESTORE_EXPLICIT_DESTINATION_REQUIRED");
    const result = await restoreIsolated({ from: args[fromIdx + 1], activeDataDir: config.dataDir, activeDatabaseUrl: config.databaseUrl, targetDataDir: args[dest + 1], targetDatabaseUrl: process.env.RESTORE_DATABASE_URL, execute: args.includes("--execute") });
    console.log(JSON.stringify(result));
    return;
  }
  const from = await canonicalBackupPath(args[fromIdx + 1]);
  const target = await canonicalBackupPath(config.dataDir);
  await assertDisjointBackupPaths(from, target);
  if (databaseMode().engine === "postgres") throw Error("NATIVE_RESTORE_PENDING_011");
  if (!existsSync(join(from, "manifest.json"))) {
    console.error(`No hay manifest en ${from}. Asegurate de que es un backup de Laia.`);
    process.exit(1);
  }
  const manifest = JSON.parse(await readFile(join(from, "manifest.json"), "utf8"));
  if (manifest.database?.mode === "external" || manifest.database?.engine === "postgres") throw Error("NATIVE_RESTORE_PENDING_011");
  if (manifest.schema === "GLOBAL_BACKUP_V2") await verifyBackupInventory(from);
  console.log(`Restore desde ${from}`);
  console.log(`  createdAt: ${manifest.createdAt}`);
  if (existsSync(target)) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const keep = `${target}.before-restore-${stamp}`;
    console.log(`  Muevo ${target} -> ${keep}`);
    await assertDisjointBackupPaths(from, keep);
    await assertDisjointBackupPaths(target, keep);
    if (existsSync(keep)) throw Error("RESTORE_KEEP_EXISTS");
    await cp(target, keep, { recursive: true });
    await rm(target, { recursive: true, force: true });
  }
  await cp(from, target, { recursive: true });
  await rm(join(target, "manifest.json"), { force: true });
  console.log("Restore completo. Arranca el backend con pnpm dev.");
}

main().catch((err) => {
  console.error("Restore failed:", err);
  process.exit(1);
});
