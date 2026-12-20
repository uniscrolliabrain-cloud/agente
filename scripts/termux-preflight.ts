import { readConfig } from "../apps/server/src/config.ts";
import { connection } from "../apps/server/src/backup-postgres.ts";
import { inspectPostgres } from "./termux-db-status.ts";
import { spawnSync } from "node:child_process";
import { lstat, statfs } from "node:fs/promises";
async function main() {
 const config = readConfig();
 if (!config.databaseUrl) throw Error("DATABASE_REQUIRED");
 const {env} = connection(config.databaseUrl);
 if (env.PGDATABASE !== "agntia_local" || env.PGPORT !== "55433" || !env.PGHOST?.startsWith("/")) throw Error("LOCAL_SOCKET_PROFILE_REQUIRED");
 const socket = await lstat(env.PGHOST + "/.s.PGSQL.55433");
 if (!socket.isSocket()) throw Error("SOCKET_REQUIRED");
 const tools = Object.fromEntries(["pg_dump","pg_restore","psql","createdb"].map(name => [name, spawnSync(name,["--version"],{encoding:"utf8",timeout:5000}).status === 0]));
 const fs = await statfs(config.dataDir, { bigint: true });
 const db = await inspectPostgres(config.databaseUrl);
 console.log(JSON.stringify({tools,db,freeBytes:String(fs.bavail * fs.bsize),personalConfigured:Boolean(process.env.AGNTIA_PERSONAL_EMAIL && process.env.AGNTIA_PERSONAL_LAUNCH_KEY)}));
 if (db.status !== "ok" || db.transport !== "unix_socket" || !Object.values(tools).every(Boolean)) process.exitCode=1;
}
main().catch(()=>{console.error("TERMUX_PREFLIGHT_FAILED");process.exitCode=1;});
