import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { spawnSync } from "node:child_process";
const env = parseEnv(readFileSync(new URL("../.env", import.meta.url), "utf8"));
const url = new URL(env.DATABASE_URL);
const hosts = url.searchParams.getAll("host");
if (env.NODE_ENV !== "development" || env.WORKSPACE_MODE !== "sample" ||
    env.HOST !== "127.0.0.1" || env.AUTH_PROVIDER !== "session" ||
    env.AGNTIA_PERSONAL_TENANT !== "agntia" || !env.AGNTIA_PERSONAL_EMAIL ||
    url.protocol !== "postgresql:" || url.hostname !== "localhost" ||
    url.pathname !== "/agntia_local" || hosts.length !== 1 || !hosts[0].startsWith("/") ||
    [...url.searchParams.keys()].some(k => !["host","sslmode"].includes(k))) {
  throw Error("Se requiere el perfil personal agntia y PostgreSQL local por socket.");
}
if (env.COGNITION_V2_PERSONA_TENANTS?.split(",").map(x=>x.trim()).includes("agntia") !== true) throw Error("Configura COGNITION_V2_PERSONA_TENANTS=agntia en .env antes de publicar.");
if (process.argv.slice(2).join(" ") !== "--confirmo") throw Error("Uso: agntia equipo --confirmo");
const childEnv = {HOME:process.env.HOME,PATH:process.env.PATH,PREFIX:process.env.PREFIX,TMPDIR:process.env.TMPDIR,LANG:"C.UTF-8",...env};
const result = spawnSync(process.execPath, ["--import","tsx","scripts/pmv-agentes.ts","publicar","--empresa=agntia","--tenant","agntia","--email",env.AGNTIA_PERSONAL_EMAIL,"--confirmo"], {env:childEnv,stdio:"inherit"});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
const check = spawnSync(process.execPath, ["scripts/termux-db.mjs","agentes"], {stdio:"inherit"});
process.exitCode = check.status ?? 1;
