// SPRINT_HORA_V1 - qué sprints tocan ahora según el plan guardado y el reloj
// de la agenda (día y hora locales del proceso, Canarias). Solo la jornada de
// hoy; lo de días pasados no se recupera en bloque. `SPRINTS_RUNTIME` vacío no
// hace nada; `marcos` activa a uno; `todos`, a los siete.
import { storyDayOn } from "./professional-days.ts";
import type { Sprint, SprintPlan } from "./professional-sprints.ts";
import { dayOf, minutesOfTime, SPRINT_PEOPLE } from "./sprint-runtime.ts";

export function sprintRuntimeEnabled(env: NodeJS.ProcessEnv = process.env): Set<string> {
  const raw = (env.SPRINTS_RUNTIME ?? "").trim();
  if (!raw) return new Set();
  const names = raw.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean);
  if (names.includes("todos")) return new Set(Object.keys(SPRINT_PEOPLE));
  return new Set(names.filter((name) => name in SPRINT_PEOPLE));
}

export interface DueSprint {
  tenantId: string;
  owner: string;
  plan: SprintPlan;
  sprint: Sprint;
  day: string;
}

/** Sprints de hoy, ya pasada su hora y activos en `SPRINTS_RUNTIME`. */
export function dueSprints(
  plans: readonly { tenantId: string; owner: string; plan: SprintPlan }[],
  now: Date = new Date(),
  env: NodeJS.ProcessEnv = process.env,
): DueSprint[] {
  const enabled = sprintRuntimeEnabled(env);
  if (!enabled.size) return [];
  const day = dayOf(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const due: DueSprint[] = [];
  for (const { tenantId, owner, plan } of plans) {
    if (!plan?.id || !enabled.has(plan.id)) continue;
    const storyDay = storyDayOn(plan.start, day);
    if (storyDay < 1) continue;
    for (const sprint of plan.sprints ?? []) {
      if (sprint.day !== storyDay) continue;
      if (minutesOfTime(sprint.time) > nowMinutes) continue;
      due.push({ tenantId, owner, plan, sprint, day });
    }
  }
  // Primero los que otros necesitan cuando coinciden en hora.
  const byId = new Map(due.map((item) => [item.sprint.id, item]));
  const incoming = new Map<string, Set<string>>();
  for (const item of due) {
    const deps = new Set<string>();
    for (const need of item.sprint.needs) {
      const ref = need.from.split(",").at(-1)?.trim() ?? "";
      if (ref !== item.sprint.id && byId.has(ref)) deps.add(ref);
    }
    incoming.set(item.sprint.id, deps);
  }
  const sorted: DueSprint[] = [];
  const emitted = new Set<string>();
  const visit = (item: DueSprint, trail: Set<string>) => {
    if (emitted.has(item.sprint.id) || trail.has(item.sprint.id)) return;
    trail.add(item.sprint.id);
    for (const dep of incoming.get(item.sprint.id) ?? []) {
      const target = byId.get(dep);
      if (target) visit(target, trail);
    }
    emitted.add(item.sprint.id);
    sorted.push(item);
  };
  for (const item of [...due].sort((a, b) => minutesOfTime(a.sprint.time) - minutesOfTime(b.sprint.time) || a.sprint.id.localeCompare(b.sprint.id))) {
    visit(item, new Set());
  }
  return sorted;
}
