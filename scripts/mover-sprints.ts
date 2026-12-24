// SPRINTS_MOVER_V1 - cambia el día 1 de los planes ya cargados y mueve con él la agenda y la historia.
// Todo o nada. Conserva lo editado, las horas y lo hecho; no ejecuta sprints ni toca Google Calendar.
//
//   pnpm sprints:mover --dia-1 2026-12-26 --email <owner> [--tenant agntia] [--confirmo]
//
// Sin --confirmo solo enseña lo que haría. Se da la fecha final, no «un día más»: repetirlo no mueve dos veces.
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import type { AgendaItem } from "../apps/server/src/agenda-routes.ts";
import type { Config } from "../apps/server/src/config.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { DAYS_KIND, isDay, type StoryDays } from "../apps/server/src/engine/agents/personas/professional-days.ts";
import { SPRINTS_KIND, type SprintPlan } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { agendaIdOf, sprintDate } from "../apps/server/src/engine/agents/personas/sprint-proposals.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";

export interface Moved {
  person: string;
  from: string;
  to: string;
  last: string;
  agenda: number;
  done: number;
  missing: number;
}
const utc = (day: string) => Date.parse(`${day}T12:00:00Z`);

export async function moverSprints(
  db: Store,
  input: { tenantId: string; email: string; start: string; save: boolean },
): Promise<{ plans: Moved[]; stories: number }> {
  if (!isDay(input.start)) throw new Error("El día 1 tiene que ser una fecha con formato 2026-12-26");
  const user = await new UserService(db).getByEmail(input.email.trim().toLowerCase());
  if (
    !user?.active ||
    (await new TenantService(db, {} as Config).findMembership(user.id, input.tenantId))?.role !== "owner"
  )
    throw new Error("Esa cuenta no es propietaria de la empresa");
  const records = new TenantScopedStore(db, async () => input.tenantId);
  const now = new Date().toISOString();
  return runInTenantScope({ tenantId: input.tenantId, actorId: user.id }, () =>
    records.transaction(async (tx) => {
      const plans = await tx.list<SprintPlan>(user.id, SPRINTS_KIND, { limit: 200 });
      if (!plans.length) throw new Error("Esa cuenta no tiene planes de sprints cargados");
      const out: Moved[] = [];
      for (const plan of plans) {
        const days = Math.round((utc(input.start) - utc(plan.start)) / 86_400_000);
        const last = sprintDate(input.start, Math.max(1, ...plan.sprints.map((s) => s.day)));
        const row: Moved = { person: plan.id, from: plan.start, to: input.start, last, agenda: 0, done: 0, missing: 0 };
        out.push(row);
        if (!days) continue;
        for (const sprint of plan.sprints) {
          const item = await tx.get<AgendaItem>(user.id, AGENDA_KIND, agendaIdOf(input.tenantId, sprint.id));
          if (!item?.date) row.missing++;
          else if (item.done.length) row.done++;
          else {
            row.agenda++;
            // Se desplaza su fecha actual: lo que la persona había cambiado de día conserva ese cambio.
            if (input.save)
              await tx.put(user.id, AGENDA_KIND, { ...item, date: sprintDate(item.date, days + 1), updatedAt: now });
          }
        }
        if (input.save) await tx.put(user.id, SPRINTS_KIND, { ...plan, start: input.start, importedAt: now });
      }
      const stories = (await tx.list<StoryDays>(user.id, DAYS_KIND, { limit: 200 })).filter(
        (s) => s.start !== input.start,
      );
      if (input.save)
        for (const story of stories)
          await tx.put(user.id, DAYS_KIND, { ...story, start: input.start, importedAt: now });
      return { plans: out, stories: stories.length };
    }),
  );
}

async function main() {
  const flag = (name: string) => {
    const i = process.argv.indexOf(`--${name}`);
    return i < 0 ? undefined : process.argv[i + 1];
  };
  const need = (name: string) => {
    const v = flag(name);
    if (!v || v.startsWith("--")) throw new Error(`Falta --${name}`);
    return v;
  };
  const start = need("dia-1");
  const email = need("email");
  const save = process.argv.includes("--confirmo");
  if (!process.env.DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error("Falta DATABASE_URL");
  const db = await createStore({ databaseUrl });
  try {
    const r = await moverSprints(db, { tenantId: flag("tenant") ?? "agntia", email, start, save });
    for (const p of r.plans)
      console.log(
        p.from === p.to
          ? `${p.person}: ya empieza el ${p.to}`
          : `${p.person}: del ${p.from} al ${p.to} (acaba el ${p.last}) · ${p.agenda} citas · ${p.done} hechas sin mover · ${p.missing} sin cita`,
      );
    console.log(`Historias por mover: ${r.stories}.`);
    console.log(save ? "Hecho." : "No he guardado nada: añade --confirmo para moverlo.");
  } finally {
    await db.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "No se han podido mover");
    process.exitCode = 1;
  });
