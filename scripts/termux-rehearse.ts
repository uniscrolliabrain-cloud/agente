import { lstat, readFile } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";
import { parseEnv } from "node:util";

async function main() {
  const targetArg = process.argv[2];
  const dsn = process.env.RESTORE_DATABASE_URL;
  if (!targetArg || !dsn || process.argv.length !== 3) throw Error("RESTORE_REHEARSAL_CONFIGURATION_REQUIRED");
  const env = parseEnv(await readFile(".env", "utf8"));
  const target = resolve(targetArg);
  const local = resolve(env.DATA_DIR || ".agente");
  const { connection } = await import("../apps/server/src/backup-postgres.ts");
  const source = connection(env.DATABASE_URL || "").env;
  const destination = connection(dsn).env;
  if (source.PGDATABASE !== "agntia_local" || source.PGPORT !== "55433" ||
      !source.PGHOST || !isAbsolute(source.PGHOST) || source.PGHOST !== destination.PGHOST ||
      destination.PGPORT !== source.PGPORT) throw Error("RESTORE_REHEARSAL_SOCKET_REQUIRED");
  const { canonicalBackupPath, assertDisjointBackupPaths } = await import("../apps/server/src/backup.ts");
  if (await canonicalBackupPath(target) !== target) throw Error("RESTORE_REHEARSAL_TARGET_ALIAS");
  await assertDisjointBackupPaths(local, target);
  // Start without provider secrets, admin bootstrap, worker flags, or automatic .env discovery.
  await lstat(join(target, ".env")).then(
    () => { throw Error("RESTORE_REHEARSAL_DOTENV_PRESENT"); },
    error => { if (error.code !== "ENOENT") throw error; },
  );
  for (const key of Object.keys(process.env)) {
    if (!["HOME", "PATH", "PREFIX", "TMPDIR", "LANG", "TERM"].includes(key)) delete process.env[key];
  }
  Object.assign(process.env, {
    NODE_ENV: "development", WORKSPACE_MODE: "sample", AGENT_BACKEND: "sample",
    HOST: "127.0.0.1", PORT: "8787", AUTH_PROVIDER: "session",
    PUBLIC_API_URL: "http://127.0.0.1:8787", ALLOWED_ORIGINS: "http://127.0.0.1:5173",
    DATABASE_URL: dsn, DATA_DIR: target, AGENTE_PROCESS_ROLE: "api", TASK_WORKER_ENABLED: "false",
    COMPUTER_ENABLED: "false", DATABASE_POOL_MAX: "4", AGENTE_KERNEL_STORE: "store",
    AGNTIA_PERSONAL_EMAIL: env.AGNTIA_PERSONAL_EMAIL,
    AGNTIA_PERSONAL_LAUNCH_KEY: env.AGNTIA_PERSONAL_LAUNCH_KEY,
  });
  // Assign only configured values: assigning undefined to process.env creates the string "undefined".
  if (!env.AGNTIA_PERSONAL_EMAIL) delete process.env.AGNTIA_PERSONAL_EMAIL;
  if (!env.AGNTIA_PERSONAL_LAUNCH_KEY) delete process.env.AGNTIA_PERSONAL_LAUNCH_KEY;
  if (env.TOKEN_ENCRYPTION_KEY) process.env.TOKEN_ENCRYPTION_KEY = env.TOKEN_ENCRYPTION_KEY;
  process.chdir(target);
  globalThis.fetch = async () => { throw Error("RESTORE_REHEARSAL_EGRESS_DISABLED"); };
  const { inspectRestoredEffects } = await import("../apps/server/src/restore-inspection.ts");
  await inspectRestoredEffects(dsn, target);
  const { serve } = await import("@hono/node-server");
  const config = (await import("../apps/server/src/config.ts")).readConfig();
  const { createStore } = await import("../apps/server/src/db.ts");
  const db = await createStore({ databaseUrl: dsn });
  try {
    const { app, agent } = await (await import("../apps/server/src/app.ts")).createApp(db, config, { restoreRehearsal: true });
    const server = serve({ fetch: app.fetch, hostname: config.host, port: config.port }, () => {
      console.log("Ensayo local activo en 127.0.0.1:8787. Chat de muestra: Hello.");
    });
    let stopping = false;
    const stop = () => {
      if (stopping) return;
      stopping = true;
      server.close(() => void agent.stop().finally(() => db.close()).then(
        () => { process.exitCode = 0; }, () => { process.exitCode = 1; },
      ));
    };
    server.once("error", () => { process.exitCode = 1; void agent.stop().finally(() => db.close()); });
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
  } catch (error) {
    await db.close();
    throw error;
  }
}

main().catch(() => {
  console.error("RESTORE_REHEARSAL_START_FAILED");
  process.exitCode = 1;
});
