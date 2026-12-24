// SPRINT_HACER_CLI_V1 - lanza a mano un sprint del plan.
//
//   pnpm sprints:hacer --sprint M-01-1 --email <propietario> [--tenant agntia] [--confirmo]
//
// Sin --confirmo enseña los pasos y el prompt y no llama a ningún modelo.
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { readConfig } from "../apps/server/src/config.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import type { AgentTask } from "../packages/domain/src/agent.ts";
import { findSprintPlan, readSprintContext, buildSprintPreparationPrompt, buildSprintReviewPrompt, dayOf, SPRINT_PEOPLE } from "../apps/server/src/engine/agents/personas/sprint-runtime.ts";
import { checkSprintReport } from "../apps/server/src/engine/agents/personas/sprint-report.ts";
import { SPRINT_SOP, SPRINT_SOP_ID, ensureSprintSop } from "../apps/server/src/engine/agents/personas/sprint-sop.ts";

const flag = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; };
const need = (name: string) => { const value = flag(name); if (!value || value.startsWith("--")) throw new Error(`Falta --${name}`); return value; };

async function main() {
  const sprintId = need("sprint"), email = need("email").trim().toLowerCase(), tenantId = flag("tenant") ?? "agntia";
  if (!process.env.DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error("Falta DATABASE_URL");
  const db = await createStore({ databaseUrl });
  try {
    const user = await new UserService(db).getByEmail(email);
    const membership = user ? await new TenantService(db, readConfig()).findMembership(user.id, tenantId) : null;
    if (!user?.active || membership?.role !== "owner") throw new Error("Esa cuenta no es propietaria de la empresa");
    const records = new TenantScopedStore(db, async () => tenantId);
    const day = dayOf(new Date());
    const scope = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId, actorId: user.id }, fn);

    const { plan, sprint } = await scope(() => findSprintPlan(records, user.id, { sprintId }));
    const previewTask = { id: "preview", tenantId, input: { sprintId, person: plan.id, day }, state: {}, prompt: "", title: "", assignedBy: user.id } as unknown as AgentTask;
    const context = await scope(() => readSprintContext(records, user.id, previewTask));
    const prepare = buildSprintPreparationPrompt(context);
    console.log(`Sprint ${sprint.id} · ${SPRINT_PEOPLE[plan.id] ?? plan.id} · jornada ${sprint.day} · ${sprint.title} (${sprint.time}, ${sprint.minutes} min)`);
    console.log("Pasos:");
    for (const step of SPRINT_SOP.steps) console.log(`  - ${step.id}: ${step.title} [${step.tool}${step.required ? "" : ", opcional"}]`);
    console.log("\nPrompt de preparar:\n" + prepare.system + "\n\n" + prepare.user);
    console.log("\nPrompt de revisar (con el borrador de preparar):\n" + buildSprintReviewPrompt(context, checkSprintReport({
      resumen: "borrador", hallazgos: [], entregables: [], propuestas: [], falta: [],
    })).system);
    if (!process.argv.includes("--confirmo")) {
      console.log("\nNo he creado ninguna tarea ni llamado a ningún modelo. Añade --confirmo para lanzarlo.");
      return;
    }
    await scope(async () => {
      await ensureSprintSop(records, user.id);
      const { createApp } = await import("../apps/server/src/app.ts");
      const server = await createApp(db, readConfig());
      try {
        const key = `sprint-manual:${tenantId}:${sprint.id}:${day}:${Date.now()}`;
        const task = await server.agent.createTask(user.id, {
          kind: "sop",
          title: `Sprint ${sprint.id}: ${sprint.title}`.slice(0, 160),
          prompt: `Sprint ${sprint.id} (${plan.id}): ${sprint.title}. ${sprint.objective}`.slice(0, 2000),
          input: { sopId: SPRINT_SOP_ID, person: plan.id, sprintId: sprint.id, day, sprint: { person: plan.id, sprintId: sprint.id, day } },
          roleId: plan.id,
        }, key);
        console.log(`\nTarea creada: ${task.id} (${task.status})`);
      } finally {
        await server.agent.stop();
      }
    });
  } finally {
    await db.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "No se ha podido lanzar el sprint");
    process.exitCode = 1;
  });
}
