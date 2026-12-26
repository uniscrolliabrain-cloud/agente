import assert from "node:assert/strict";
import { test } from "node:test";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { planSchema } from "../packages/domain/src/plan.ts";
import { arrancar, EMPRESAS } from "./capacidades/harness.ts";

test("crear una meta conserva el objetivo aunque la ejecución quede bloqueada sin rol", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const { agent } = h.server;
  const runGoal = agent.orchestrator.runGoal.bind(agent.orchestrator);
  type GoalContext = Parameters<typeof runGoal>[0];
  type GoalOutcome = Awaited<ReturnType<typeof runGoal>>;
  let resolve!: (run: { context: GoalContext; outcome: GoalOutcome }) => void;
  const automatic = new Promise<{ context: GoalContext; outcome: GoalOutcome }>((done) => { resolve = done; });
  t.mock.method(agent.orchestrator, "runGoal", async (context: GoalContext, goal: Parameters<typeof runGoal>[1]) => {
    const outcome = await runGoal(context, goal);
    resolve({ context, outcome });
    return outcome;
  });

  const goal = await h.json<{ id: string; status: string }>("a", "/api/agent/goals", {
    method: "POST", body: { title: "Planificar revisión interna" },
  });
  assert.equal(goal.status, "active");
  const { context, outcome } = await automatic;
  assert.equal(context.tenantId, EMPRESAS.a);
  assert.equal(context.roleId, undefined);
  assert.equal(outcome.status, "blocked");
  assert.match(outcome.summary, /GOAL_EXECUTOR_ROLE_REQUIRED|GOAL_SCOPE_OR_STATE_INVALID/);

  const now = new Date().toISOString();
  const plan = planSchema.parse({
    id: "revision-interna",
    tenantId: context.tenantId,
    owner: context.owner,
    goalId: goal.id,
    steps: [{ id: "nota", title: "Preparar nota", capabilityId: "save_artifact" }],
    createdAt: now,
    updatedAt: now,
  });
  const execution = await runInTenantScope(
    { tenantId: EMPRESAS.a, actorId: context.owner },
    () => agent.executor.execute(context, plan),
  );
  assert.equal(execution.status, "blocked");
  assert.equal(execution.steps[0]?.error, "GOVERNED_PRINCIPAL_REQUIRED");
});
