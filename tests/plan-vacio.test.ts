// PLAN_VACIO_V1 - sin pasos no hay nada hecho: se dice por qué y no se ejecuta ni se da por logrado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { BusinessOSOrchestrator } from "../apps/server/src/engine/orchestrator/orchestrator.ts";
import { StubPlanner } from "../apps/server/src/engine/planner/planner.ts";

test("un plan sin pasos se para y lo dice", async () => {
  let ejecutado = 0, verificado = 0;
  const orchestrator = new BusinessOSOrchestrator({
    planner: new StubPlanner(), context: { assemble: async () => ({}) }, capabilities: { list: async () => [] },
    executor: { execute: async () => { ejecutado++; return { status: "succeeded", steps: [] }; } },
    verifier: { verify: async () => { verificado++; return { verified: true, reason: "todo bien" }; } }, replanner: { replan: async () => null },
  } as never);
  const result = await orchestrator.runGoal({ tenantId: "A", owner: "ana", actorId: "ana" } as never, { id: "g", tenantId: "A", owner: "ana", title: "Abrir la tienda", description: "", successCriteria: [] } as never);
  assert.equal(result.status, "blocked"); assert.match(result.summary, /No se ha hecho nada/); assert.match(result.summary, /modelo/); assert.equal(ejecutado + verificado, 0);
});
