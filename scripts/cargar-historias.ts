// HISTORIA_POR_DIAS_V1 - carga la historia por jornadas de los siete profesionales desde una copia
// local del repositorio privado de la empresa. Ejecutarlo es la decisión del fundador de darlas por
// buenas. No toca la «historia validada» de cada ficha, ni agenda, tareas, permisos o memoria.
//
//   pnpm historias:cargar --desde ../agntiapro-tenant/OPERACION-14-DIAS --dia-1 2026-12-25 --email <owner> [--tenant agntia] [--confirmo]
//
// Sin --confirmo solo comprueba y enseña lo que haría. Repetirlo sustituye las jornadas anteriores.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Config } from "../apps/server/src/config.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import type { Professional as Everyone } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { DAYS_KIND, isDay, parseStoryDay, type StoryDay, type StoryDays } from "../apps/server/src/engine/agents/personas/professional-days.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";

/** Lucas trabaja sus objetivos con el fundador: no tiene plan de 14 días que cargar. */
type Professional = Exclude<Everyone, "lucas">;
export const FOLDERS: Record<Professional, string> = { laia: "01-LAIA", marcos: "02-MARCOS", pedro: "03-PEDRO", "ana-publicista": "04-ANA", carla: "05-CARLA", antonio: "06-ANTONIO", juan: "07-JUAN" };

/** Todo o nada: falta una jornada o un profesional y no se carga ninguna. */
export async function leerHistorias(folder: string): Promise<Map<Professional, StoryDay[]>> {
  const out = new Map<Professional, StoryDay[]>();
  for (const [person, name] of Object.entries(FOLDERS) as [Professional, string][]) {
    const files = (await readdir(join(folder, name)).catch(() => { throw new Error(`No encuentro la carpeta ${name}`); })).filter((f) => /^DIA-\d{2}\.md$/.test(f)).sort();
    const days = await Promise.all(files.map(async (f) => {
      const day = parseStoryDay(await readFile(join(folder, name, f), "utf8"));
      if (day.day !== Number(f.slice(4, 6))) throw new Error(`${name}/${f} dice ser la jornada ${day.day}`);
      return day;
    }));
    if (!days.length || days.some((d, i) => d.day !== i + 1)) throw new Error(`A ${name} le falta alguna jornada`);
    out.set(person, days);
  }
  if (new Set([...out.values()].map((d) => d.length)).size !== 1) throw new Error("No todos los profesionales tienen las mismas jornadas");
  return out;
}

export async function cargarHistorias(db: Store, input: { tenantId: string; email: string; start: string; revision: string; stories: Map<Professional, StoryDay[]> }): Promise<void> {
  if (!isDay(input.start)) throw new Error("El día 1 tiene que ser una fecha con formato 2026-12-25");
  const user = await new UserService(db).getByEmail(input.email.trim().toLowerCase());
  const tenants = new TenantService(db, {} as Config);
  if (!user?.active || (await tenants.findMembership(user.id, input.tenantId))?.role !== "owner") throw new Error("Esa cuenta no es propietaria de la empresa");
  const records = new TenantScopedStore(db, async () => input.tenantId), importedAt = new Date().toISOString();
  await runInTenantScope({ tenantId: input.tenantId, actorId: user.id }, () => records.transaction(async (tx) => {
    for (const [person, days] of input.stories)
      await tx.put(user.id, DAYS_KIND, { id: person, start: input.start, revision: input.revision, importedAt, days } satisfies StoryDays);
  }));
}

async function main() {
  const flag = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; };
  const need = (name: string) => { const v = flag(name); if (!v || v.startsWith("--")) throw new Error(`Falta --${name}`); return v; };
  const folder = need("desde"), start = need("dia-1");
  const stories = await leerHistorias(folder);
  for (const [person, days] of stories) console.log(`${person}: ${days.length} jornadas · empieza por «${days[0]!.title}»`);
  if (!process.argv.includes("--confirmo")) { console.log("Todo correcto. No he guardado nada: añade --confirmo para cargarlas."); return; }
  if (!process.env.DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error("Falta DATABASE_URL");
  let revision = "sin-revision";
  try { revision = execFileSync("git", ["-C", folder, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { /* carpeta sin git */ }
  const db = await createStore({ databaseUrl });
  try { await cargarHistorias(db, { tenantId: flag("tenant") ?? "agntia", email: need("email"), start, revision, stories }); }
  finally { await db.close(); }
  console.log(`Cargadas. La jornada 1 es el ${start}. Cada profesional las tendrá presentes en unos segundos.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "No se han podido cargar"); process.exitCode = 1; });
