// Ejecuta las herramientas de PostgreSQL con un archivo privado de credenciales.
import { spawn } from "node:child_process";
import { mkdtemp, writeFile, stat, rm, chmod } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

export function tool(command: "pg_dump" | "pg_restore", args: string[], env: NodeJS.ProcessEnv, signal?: AbortSignal, timeout = 120000): Promise<string> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const child = spawn(command, args, { env, shell: false, stdio: ["ignore", "pipe", "ignore"] });
    let output = "";
    let failed = false;
    const stop = () => { failed = true; child.kill("SIGKILL"); };
    const timer = setTimeout(stop, timeout);
    signal?.addEventListener("abort", stop, { once: true });
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", stop);
    };
    child.stdout.on("data", chunk => {
      if (output.length + chunk.length > 8 * 1024 * 1024) { failed = true; child.kill("SIGKILL"); }
      else output += chunk.toString();
    });
    child.once("error", () => { cleanup(); reject(Error("BACKUP_TOOL_UNAVAILABLE:" + command)); });
    child.once("close", code => {
      cleanup();
      if (signal?.aborted) reject(signal.reason);
      else if (failed || code !== 0) reject(Error("BACKUP_TOOL_FAILED:" + command));
      else resolve(output);
    });
  });
}

export function connection(dsn: string) {
  try {
    const url = new URL(dsn);
    if (!["postgres:", "postgresql:"].includes(url.protocol)) throw Error();
    const allowed = new Set(["host", "port", "sslmode", "sslrootcert", "sslcert", "sslkey"]);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw Error();
    }
    const host = url.searchParams.get("host") ?? url.hostname.replace(/^\[|\]$/g, "");
    const port = url.searchParams.get("port") ?? (url.port || "5432");
    const db = decodeURIComponent(url.pathname.slice(1));
    const user = decodeURIComponent(url.username);
    const password = decodeURIComponent(url.password);
    if (!host || !db || !user || !/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535 ||
        [host, db, user, password].some(v => /[\r\n\x00]/.test(v))) throw Error();
    const env: NodeJS.ProcessEnv = { LC_ALL: "C" };
    for (const key of ["PATH", "HOME", "USERPROFILE", "SystemRoot", "TMPDIR", "TMP", "TEMP"]) {
      if (process.env[key] !== undefined) env[key] = process.env[key];
    }
    Object.assign(env, { PGHOST: host, PGPORT: port, PGDATABASE: db, PGUSER: user, PGCONNECT_TIMEOUT: "5" });
    for (const key of ["sslmode", "sslrootcert", "sslcert", "sslkey"]) {
      const value = url.searchParams.get(key);
      if (value) env["PG" + key.toUpperCase()] = value;
    }
    if (process.env.DATABASE_CA_FILE?.trim()) {
      env.PGSSLROOTCERT = process.env.DATABASE_CA_FILE.trim();
      env.PGSSLMODE = "verify-full";
    }
    const escape = (v: string) => v.replace(/\\/g, "\\\\").replace(/:/g, "\\:");
    // libpq uses localhost for password-file matching on Unix sockets.
    const passHost = host.startsWith("/") || host.startsWith("@") ? "localhost" : host;
    return { env, pass: [passHost, port, db, user, password].map(escape).join(":") + "\n" };
  } catch { throw Error("BACKUP_UNSUPPORTED_DATABASE_URL"); }
}

export async function writePostgresDump(dsn: string, out: string, signal?: AbortSignal) {
  const { env, pass } = connection(dsn);
  const privateDir = await mkdtemp(join(tmpdir(), "agntia-pgdump-"));
  try {
    const passfile = join(privateDir, "pgpass");
    await writeFile(passfile, pass, { mode: 0o600, flag: "wx" });
    env.PGPASSFILE = passfile;
    const dumpVersion = (await tool("pg_dump", ["--version"], env, signal, 10000)).match(/\b(\d+)\.\d+/)?.[1];
    const restoreVersion = (await tool("pg_restore", ["--version"], env, signal, 10000)).match(/\b(\d+)\.\d+/)?.[1];
    if (!dumpVersion || dumpVersion !== restoreVersion) throw Error("BACKUP_TOOL_VERSION_MISMATCH");
    // The destination is inside the private staging directory. Reserve it
    // exclusively, then let pg_dump write it directly without a second copy.
    await writeFile(out, "", { mode: 0o600, flag: "wx" });
    await tool("pg_dump", ["--format=custom", "--no-password", "--file", out], env, signal);
    const info = await stat(out);
    if (!info.isFile() || info.size === 0) throw Error("BACKUP_EMPTY_DUMP");
    await chmod(out, 0o600);
    const catalog = await tool("pg_restore", ["--list", out], env, signal);
    if (!catalog.includes("TOC Entries:") || !catalog.includes("Dumped from database version:")) throw Error("BACKUP_INVALID_DUMP");
    // pg_dump rejects newer incompatible servers; pg_restore validates the archive header/TOC.
    const serverVersion = catalog.match(/Dumped from database version:\s*([0-9.]+)/)?.[1];
    if (!serverVersion) throw Error("BACKUP_UNKNOWN_SERVER_VERSION");
    return { path: "database.dump", bytes: info.size, clientMajor: Number(dumpVersion), serverVersion, format: "custom" as const };
  } finally { await rm(privateDir, { recursive: true, force: true }); }
}

export async function withPostgresRestoreTools<T>(dsn: string, fn: (run: (args: string[]) => Promise<string>) => Promise<T>, signal?: AbortSignal): Promise<T> {
  const { env, pass } = connection(dsn);
  const privateDir = await mkdtemp(join(tmpdir(), "agntia-pgrestore-"));
  try {
    const passfile = join(privateDir, "pgpass");
    await writeFile(passfile, pass, { mode: 0o600, flag: "wx" });
    env.PGPASSFILE = passfile;
    return await fn(args => tool("pg_restore", args, env, signal));
  } finally { await rm(privateDir, { recursive: true, force: true }); }
}
