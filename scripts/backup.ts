// CLI wrapper. La logica vive en apps/server/src/backup.ts (compilada a dist).
// Uso: pnpm exec tsx scripts/backup.ts [--out DIR] [--retention-days N] [--maintenance]

import { readConfig } from "../apps/server/src/config.ts";
import { runBackup } from "../apps/server/src/backup.ts";

async function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf("--out");
  const retentionIdx = args.indexOf("--retention-days");
  const outDir = outIdx >= 0 && args[outIdx + 1] ? args[outIdx + 1] : undefined;
  const retentionDays =
    retentionIdx >= 0 && args[retentionIdx + 1] ? Number(args[retentionIdx + 1]) : undefined;

  const controller = new AbortController();
  const cancel = () => controller.abort(Error("BACKUP_INTERRUPTED"));
  process.on("SIGINT", cancel);
  process.on("SIGTERM", cancel);
  try {
    const result = await runBackup({
      outDir, retentionDays, dataDir: readConfig().dataDir, includePostgresDump: true,
      requireMaintenance: args.includes("--maintenance"), signal: controller.signal,
    });
    const mb = (result.bytes / 1024 / 1024).toFixed(2);
    console.log(`Backup (${result.databaseCoverage}; restauración no certificada): ${result.outDir} (${mb} MB)`);
    if (result.pruned > 0) console.log(`Backups antiguos borrados: ${result.pruned}`);
  } catch (err) {
    console.error("Backup failed:", err);
    process.exitCode = 1;
  } finally {
    process.off("SIGINT", cancel);
    process.off("SIGTERM", cancel);
  }
}

void main();