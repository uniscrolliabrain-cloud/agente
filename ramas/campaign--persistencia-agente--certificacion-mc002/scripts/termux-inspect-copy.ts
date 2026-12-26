import { inspectRestoredEffects } from "../apps/server/src/restore-inspection.ts";

async function main() {
  const dir = process.argv[2];
  const dsn = process.env.RESTORE_DATABASE_URL;
  if (!dir || !dsn) throw Error("RESTORE_INSPECTION_CONFIGURATION_REQUIRED");
  console.log(JSON.stringify(await inspectRestoredEffects(dsn, dir)));
}

main().catch(() => {
  console.error("RESTORE_INSPECTION_FAILED");
  process.exitCode = 1;
});
