import { verifyBackupInventory } from "../apps/server/src/backup-integrity.ts";

async function main() {
  const dir = process.argv[2];
  if (!dir) throw Error("COPY_DIRECTORY_REQUIRED");
  const { manifest } = await verifyBackupInventory(dir);
  if (manifest.database?.coverage !== "logical_dump" || !manifest.database.dumpIncluded) throw Error("COPY_SQL_REQUIRED");
  console.log(JSON.stringify({
    verified: true, createdAt: manifest.createdAt, bytes: manifest.bytes,
    serverVersion: manifest.database.dump.serverVersion, consistency: manifest.consistency,
  }));
}

main().catch(() => {
  console.error("COPY_VERIFICATION_FAILED");
  process.exitCode = 1;
});
