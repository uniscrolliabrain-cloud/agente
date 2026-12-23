// SPRINTS_EN_AGENDA_V1 - pone en la agenda del equipo los sprints diseñados: día, hora y título.
// Son plan, no trabajo hecho: no lanza nada, no crea tareas del motor ni concede permisos.
//
//   pnpm sprints:cargar --dia-1 2026-12-25 --email <owner> [--tenant agntia] [--rama origin/campaign/agntia-convergencia-operativa] [--confirmo]
//
// Sin --confirmo solo comprueba y enseña lo que haría. Repetirlo no duplica: respeta lo que ya hayas
// movido, editado o marcado, y no vuelve a crear lo que sigue en la agenda.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import type { AgendaItem } from "../apps/server/src/agenda-routes.ts";
import type { Config } from "../apps/server/src/config.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND, type Professional as Everyone } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { isDay } from "../apps/server/src/engine/agents/personas/professional-days.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";

const ROOT = "docs/campaigns/agntia-convergencia-operativa";
/** Lucas trabaja sus objetivos con el fundador: no tiene plan de 14 días que cargar. */
type Professional = Exclude<Everyone, "lucas">;
export const SPRINT_FOLDERS: Record<Professional, string> = { marcos: "MT02-MARCOS", pedro: "MT03-PEDRO", "ana-publicista": "MT04-ANA", carla: "MT05-CARLA", antonio: "MT06-ANTONIO", juan: "MT07-JUAN", laia: "MT08-LAIA" };
export interface Sprint { ref: string; person: Professional; day: number; time: string; minutes: number; title: string }

export function leerSprints(person: Professional, day: number, text: string): Sprint[] {
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const found = [...text.matchAll(/^## ([A-Z]+-(\d{2})-([1-8])) · ((?:[01]\d|2[0-3]):[0-5]\d)–((?:[01]\d|2[0-3]):[0-5]\d) · (.+?)\s*$/gmu)].map((m): Sprint => {
    if (Number(m[2]) !== day) throw new Error(`${m[1]} no es de la jornada ${day}`);
    return { ref: m[1]!, person, day, time: m[4]!, minutes: minutes(m[5]!) - minutes(m[4]!), title: m[6]! };
  });
  if (found.length !== 8 || new Set(found.map((s) => s.ref)).size !== 8 || found.some((s) => s.minutes < 5 || s.title.length > 160)) throw new Error(`La jornada ${day} de ${person} no tiene ocho sprints válidos`);
  return found;
}

/** Siempre el mismo identificador para el mismo sprint. */
export function sprintId(tenantId: string, ref: string): string {
  const h = createHash("sha256").update(`agenda-sprint-v1:${tenantId}:${ref}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-8${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
const dateOf = (start: string, day: number) => new Date(Date.parse(`${start}T12:00:00Z`) + (day - 1) * 86_400_000).toISOString().slice(0, 10);

export async function cargarSprints(db: Store, input: { tenantId: string; email: string; start: string; sprints: Sprint[] }): Promise<{ created: number; moved: number; kept: number }> {
  if (!isDay(input.start)) throw new Error("El día 1 tiene que ser una fecha con formato 2026-12-25");
  const user = await new UserService(db).getByEmail(input.email.trim().toLowerCase());
  const tenants = new TenantService(db, {} as Config);
  if (!user?.active || (await tenants.findMembership(user.id, input.tenantId))?.role !== "owner") throw new Error("Esa cuenta no es propietaria de la empresa");
  const records = new TenantScopedStore(db, async () => input.tenantId), now = new Date().toISOString();
  return runInTenantScope({ tenantId: input.tenantId, actorId: user.id }, () => records.transaction(async (tx) => {
    const existing = new Map((await tx.list<AgendaItem>(user.id, AGENDA_KIND, { limit: 2000 })).map((i) => [i.id, i]));
    const ids = input.sprints.map((s) => sprintId(input.tenantId, s.ref));
    if (existing.size + ids.filter((id) => !existing.has(id)).length > 2000) throw new Error("No caben en la agenda: hay demasiadas tareas guardadas");
    const out = { created: 0, moved: 0, kept: 0 };
    for (const [n, s] of input.sprints.entries()) {
      const id = ids[n]!, date = dateOf(input.start, s.day), prior = existing.get(id);
      if (!prior) {
        await tx.put(user.id, AGENDA_KIND, { id, person: s.person, title: s.title, date, time: s.time, minutes: s.minutes, category: "Sprint", priority: "media", repeat: "no", done: [], version: 1, createdAt: now, updatedAt: now } satisfies AgendaItem);
        out.created++;
      } else if (prior.version === 1 && prior.date !== date) {
        await tx.put(user.id, AGENDA_KIND, { ...prior, date, updatedAt: now });
        out.moved++;
      } else out.kept++;
    }
    return out;
  }));
}

function desdeGit(ref: string): Sprint[] {
  const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 24, stdio: ["ignore", "pipe", "ignore"] });
  try { git("rev-parse", "--verify", `${ref}^{commit}`); } catch { throw new Error(`No tengo la rama ${ref}. Descárgala con: git fetch origin`); }
  const out: Sprint[] = [];
  for (const [person, folder] of Object.entries(SPRINT_FOLDERS) as [Professional, string][]) {
    const files = git("ls-tree", "--name-only", ref, `${ROOT}/${folder}/`).split("\n").filter((f) => /\/DIA-\d{2}\.md$/.test(f)).sort();
    if (!files.length || files.some((f, i) => Number(f.slice(-5, -3)) !== i + 1)) throw new Error(`A ${folder} le falta alguna jornada`);
    files.forEach((f, i) => out.push(...leerSprints(person, i + 1, git("show", `${ref}:${f}`))));
  }
  return out;
}

async function main() {
  const flag = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; };
  const need = (name: string) => { const v = flag(name); if (!v || v.startsWith("--")) throw new Error(`Falta --${name}`); return v; };
  const start = need("dia-1");
  if (!isDay(start)) throw new Error("El día 1 tiene que ser una fecha con formato 2026-12-25");
  const sprints = desdeGit(flag("rama") ?? "origin/campaign/agntia-convergencia-operativa"), last = Math.max(...sprints.map((s) => s.day));
  for (const person of Object.keys(SPRINT_FOLDERS)) console.log(`${person}: ${sprints.filter((s) => s.person === person).length} sprints · empieza por «${sprints.find((s) => s.person === person)!.title}»`);
  console.log(`En total ${sprints.length}, del ${start} al ${dateOf(start, last)}.`);
  if (!process.argv.includes("--confirmo")) { console.log("Todo correcto. No he guardado nada: añade --confirmo para ponerlos en la agenda."); return; }
  if (!process.env.DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error("Falta DATABASE_URL");
  const db = await createStore({ databaseUrl });
  try {
    const r = await cargarSprints(db, { tenantId: flag("tenant") ?? "agntia", email: need("email"), start, sprints });
    console.log(`Hecho: ${r.created} nuevos, ${r.moved} cambiados de fecha y ${r.kept} que ya estaban.`);
  } finally { await db.close(); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "No se han podido cargar"); process.exitCode = 1; });
