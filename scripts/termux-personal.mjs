import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { lstatSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const envFile = fileURLToPath(new URL("../.env", import.meta.url));

function run() {
  const args = process.argv.slice(2);
  const edge = args.length === 1 && args[0] === "--edge";
  const company = args.length === 4 && args[2] === "--empresa" ? args[3] : undefined;
  if (!edge && args.length !== 0 && !(args[0] === "--activar" && (args.length === 2 || company))) {
    throw new Error("Uso: node scripts/termux-personal.mjs [--edge | --activar email [--empresa agntia]]");
  }
  if (company && company !== "agntia") throw new Error("El lanzador de Mi Empresa espera el tenant agntia.");
  if (!lstatSync(envFile).isFile()) throw new Error("Se necesita el .env local de ~/agente.");
  const text = readFileSync(envFile, "utf8");
  const env = parseEnv(text);
  if (env.NODE_ENV !== "development" || env.WORKSPACE_MODE !== "sample" ||
      env.HOST !== "127.0.0.1" || env.AUTH_PROVIDER !== "session" ||
      env.PUBLIC_API_URL !== `http://127.0.0.1:${env.PORT || "8787"}` ||
      !env.ALLOWED_ORIGINS?.split(",").some(origin => origin.trim() === "http://127.0.0.1:5173")) {
    throw new Error("El .env no está configurado para Termux local en 127.0.0.1.");
  }

  if (args[0] === "--activar") {
    const email = args[1].trim().toLowerCase();
    if (!/^[^\s@"'#=`]+@[^\s@"'#=`]+$/.test(email)) throw new Error("Introduce un email válido.");
    const configured = env.AGNTIA_PERSONAL_EMAIL === email &&
      /^[a-f0-9]{64}$/.test(env.AGNTIA_PERSONAL_LAUNCH_KEY ?? "");
    if (!configured && (env.AGNTIA_PERSONAL_EMAIL || env.AGNTIA_PERSONAL_LAUNCH_KEY)) {
      throw new Error("Ya existe una configuración personal. Revisa las variables AGNTIA_PERSONAL del .env local.");
    }
    if (company && env.AGNTIA_PERSONAL_TENANT && env.AGNTIA_PERSONAL_TENANT !== company) {
      throw new Error("El .env ya fija otra empresa personal.");
    }
    const key = configured ? env.AGNTIA_PERSONAL_LAUNCH_KEY : randomBytes(32).toString("hex");
    const additions = configured ? [] : [
      `AGNTIA_PERSONAL_EMAIL=${email}`,
      `AGNTIA_PERSONAL_LAUNCH_KEY=${key}`,
    ];
    if (company && !env.AGNTIA_PERSONAL_TENANT) additions.push(`AGNTIA_PERSONAL_TENANT=${company}`);
    if (additions.length === 0) {
      console.log("El modo personal ya está configurado.");
      return;
    }
    const updated = text.trimEnd() + "\n\n" + additions.join("\n") + "\n";
    const parsed = parseEnv(updated);
    if (parsed.AGNTIA_PERSONAL_EMAIL !== email || parsed.AGNTIA_PERSONAL_LAUNCH_KEY !== key ||
        (company && parsed.AGNTIA_PERSONAL_TENANT !== company) ||
        Object.entries(env).some(([name, value]) => parsed[name] !== value)) {
      throw new Error("No se pudo conservar el .env existente.");
    }
    const privateDir = mkdtempSync(join(dirname(envFile), ".termux-personal-"));
    try {
      const file = join(privateDir, "env");
      writeFileSync(file, updated, { mode: 0o600, flag: "wx" });
      if (!lstatSync(envFile).isFile() || readFileSync(envFile, "utf8") !== text) {
        throw new Error("El .env cambió durante la operación. Vuelve a ejecutar el comando.");
      }
      renameSync(file, envFile);
    } finally {
      rmSync(privateDir, { recursive: true, force: true });
    }
    console.log("Modo personal configurado. Reinicia AgntiaPro desde Termux:Widget y vuelve a ejecutar el script sin argumentos.");
    return;
  }

  const key = env.AGNTIA_PERSONAL_LAUNCH_KEY;
  if (!env.AGNTIA_PERSONAL_EMAIL || !/^[a-f0-9]{64}$/.test(key ?? "")) {
    throw new Error("Activa el modo personal para tu cuenta antes de abrir el chat.");
  }
  const home = env.AGNTIA_PERSONAL_TENANT === "agntia" ? "&empresa=1" : "";
  const url = `http://127.0.0.1:5173/?personal=1${home}#personal=${key}`;
  const opener = edge ? spawnSync("am", ["start", "-a", "android.intent.action.VIEW", "-d", url, "-p", "com.microsoft.emmx"], { stdio: "ignore" }) : spawnSync("termux-open-url", [url], { stdio: "ignore" });
  if (opener.status !== 0) throw new Error("Termux no pudo abrir el navegador.");
}

try {
  run();
} catch (error) {
  console.error(error?.constructor === Error ? error.message : "No se pudo leer o actualizar el .env local.");
  process.exitCode = 1;
}
