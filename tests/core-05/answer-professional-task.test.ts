// Campaign core-20 aspect 05, PS-02 (S19): responder a una tarea profesional
// en espera no la reasigna al humano. El rol ejecutor (assignedTo = roleId) se
// conserva para que el worker la vuelva a reclamar; el responsable humano es el
// owner de la tarea. Una tarea escalada a otro usuario sigue protegida.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { testConfig } from "../helpers/config.ts";

type Agent = { db: { put(o: string, k: string, v: unknown): Promise<unknown> } };

const waitingTask = (id: string, extra: Partial<AgentTask> & { state?: Record<string, unknown> }) => {
  const at = new Date().toISOString();
  return {
    id, tenantId: "default", title: id, prompt: id, kind: "sop", status: "waiting_input",
    question: "¿Importe?", plan: [], evidence: [], input: { sopId: "conciliar" },
    createdAt: at, updatedAt: at, attempts: 1, leaseId: null, leaseUntil: null, artifactIds: [],
    ...extra,
    state: { sopId: "conciliar", sopStepIndex: 1, pendingInputStepId: "s2", ...(extra.state ?? {}) },
  };
};

test("S19: the owner answers a professional task without stealing it from the executor role", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-answer-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    const agent = server.agent as unknown as Agent;
    const owner = "duena";
    await agent.db.put(owner, "tasks", waitingTask("prof", { assignedTo: "gestor", assignedBy: owner, state: { roleId: "gestor" } }));
    const answered = await server.agent.answer(owner, "prof", "1.250 EUR");
    assert.equal(answered.status, "queued");
    assert.equal(answered.assignedTo, "gestor", "executor role is preserved so the worker can resume it");
    assert.equal((answered.state as { answer?: string }).answer, "1.250 EUR");
    await assert.rejects(server.agent.answer(owner, "prof", "otra"), /not waiting for input/);

    // Escalada a otra persona: el owner no puede contestar por ella.
    await agent.db.put(owner, "tasks", waitingTask("esc", { assignedTo: "otra-persona", state: { roleId: "gestor", escalatedTo: "otra-persona" } }));
    await assert.rejects(server.agent.answer(owner, "esc", "x"), /asignada a otro usuario/);

    // Rol en assignedTo sin roleId durable que lo respalde: sigue protegido.
    await agent.db.put(owner, "tasks", waitingTask("spoof", { assignedTo: "gestor" }));
    await assert.rejects(server.agent.answer(owner, "spoof", "x"), /asignada a otro usuario/);
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
