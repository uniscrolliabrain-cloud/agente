import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { spawnSync } from "node:child_process";
const env = parseEnv(readFileSync(new URL("../.env", import.meta.url), "utf8"));
const url = new URL(env.DATABASE_URL);
const hosts = url.searchParams.getAll("host");
if (env.NODE_ENV !== "development" || env.WORKSPACE_MODE !== "sample" ||
    env.HOST !== "127.0.0.1" || url.protocol !== "postgresql:" ||
    url.hostname !== "localhost" || url.pathname !== "/agntia_local" ||
    hosts.length !== 1 || !hosts[0].startsWith("/") ||
    [...url.searchParams.keys()].some(k => !["host","sslmode"].includes(k))) {
  throw Error("Solo PostgreSQL local Termux por socket.");
}
const queries = {
  status: "SELECT current_database(), current_user, current_setting('port') AS port, current_setting('unix_socket_directories') AS socket, version();",
  agentes: "SELECT id, data->>'tenantId' AS empresa, data->'persona'->>'displayName' AS nombre, data->'activation'->>'enabled' AS activo FROM records WHERE owner='system' AND kind='persona-instances' ORDER BY id;",
  empresas: "SELECT id, data->>'displayName' AS nombre FROM records WHERE owner='system' AND kind='tenant-membership' ORDER BY id;",
  inventario: "SELECT kind, count(*) FROM records GROUP BY kind ORDER BY kind;"
};
const cmd = process.argv[2] ?? "console";
if (cmd !== "console" && !Object.hasOwn(queries, cmd)) throw Error("Uso: agntia db [status|agentes|empresas|inventario]");
const pg = { HOME: process.env.HOME, PATH: process.env.PATH, PREFIX: process.env.PREFIX, PGHOST: hosts[0], PGPORT: url.port || "5432", PGDATABASE: "agntia_local", PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password), PGOPTIONS: "-c default_transaction_read_only=on", PGCONNECT_TIMEOUT: "5", PGPAGER: "cat" };
const result = spawnSync("psql", ["-X","-w","-v","ON_ERROR_STOP=1", ...(cmd === "console" ? [] : ["-c",queries[cmd]])], {env:pg,stdio:"inherit"});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
