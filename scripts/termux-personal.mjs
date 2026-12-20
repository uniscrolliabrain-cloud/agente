import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { lstatSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const envFile = fileURLToPath(new URL("../.env", import.meta.url));

function run() {
  const args = process.argv.slice(2);
  if (args.length !== 0 && !(args.length === 2 && args[0] === "--activar")) {
    throw new Error("Uso: node scripts/termux-personal.mjs [--activar email]");
  }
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
    if (env.AGNTIA_PERSONAL_EMAIL === email && /^[a-f0-9]{64}$/.test(env.AGNTIA_PERSONAL_LAUNCH_KEY ?? "")) {
      console.log("El modo personal ya está configurado para esta cuenta.");
      return;
    }
    if (env.AGNTIA_PERSONAL_EMAIL || env.AGNTIA_PERSONAL_LAUNCH_KEY) {
      throw new Error("Ya existe una configuración personal. Revisa las variables AGNTIA_PERSONAL del .env local.");
    }
    const key = randomBytes(32).toString("hex");
    const updated = text.trimEnd() + `\n\nAGNTIA_PERSONAL_EMAIL=${email}\nAGNTIA_PERSONAL_LAUNCH_KEY=${key}\n`;
    const parsed = parseEnv(updated);
    if (parsed.AGNTIA_PERSONAL_EMAIL !== email || parsed.AGNTIA_PERSONAL_LAUNCH_KEY !== key ||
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
  const opener = spawnSync("termux-open-url", [`http://127.0.0.1:5173/?personal=1#personal=${key}`], { stdio: "ignore" });
  if (opener.status !== 0) throw new Error("Termux no pudo abrir el navegador.");
}

try {
  run();
} catch (error) {
  console.error(error?.constructor === Error ? error.message : "No se pudo leer o actualizar el .env local.");
  process.exitCode = 1;
}
