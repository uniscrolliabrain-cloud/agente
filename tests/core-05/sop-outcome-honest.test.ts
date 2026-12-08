// Campaign core-20 aspect 05, PS-04 (S17/S18/S35): un SOP cuyos pasos se saltan
// no se declara completado con exito ni aprende hechos de exito; un paso
// opcional con efecto incierto no se oculta como "skipped".
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { OutcomeUnknownError } from "../../packages/domain/src/errors.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { testConfig } from "../helpers/config.ts";

type Internals = {
  db: { put(o: string, k: string, v: unknown): Promise<unknown> };
  learn(owner: string, task: AgentTask, facts: string[]): Promise<unknown>;
  sopExecutor: { runStep(...args: unknown[]): Promise<unknown> };
};

const sop = (id: string, steps: unknown[]) => {
  const at = new Date().toISOString();
  return { id, name: `SOP ${id}`, description: "", category: "General", version: 1, active: true,
    trigger: { type: "manual", value: "" }, steps, allowedTools: ["recall_memory", "save_artifact"], createdAt: at, updatedAt: at };
};

async function runToEnd(server: Awaited<ReturnType<typeof createApp>>, owner: string, sopId: string) {
  const task = await server.agent.createTask(owner, { kind: "sop", title: sopId, prompt: sopId, input: { sopId } });
  let current = await server.agent.getTask(owner, task.id);
  for (let i = 0; i < 8 && !["succeeded", "failed", "cancelled"].includes(current.status); i++) {
    await server.agent.worker.tick();
    current = await server.agent.getTask(owner, task.id);
  }
  return current;
}

test("S17/S35: a SOP whose steps were all skipped is a no-op, not a learned success", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-sop-outcome-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    const agent = server.agent as unknown as Internals;
    const owner = "duena";
    const learned: string[][] = [];
    agent.learn = async (_o, _t, facts) => { learned.push(facts); };
    await agent.db.put(owner, "sops", sop("nada", [
      { id: "s1", title: "Leer", tool: "recall_memory", prompt: "", params: {}, required: true, when: "false" },
      { id: "s2", title: "Guardar", tool: "save_artifact", prompt: "", params: {}, required: true, when: "0" },
    ]));
    const done = await runToEnd(server, owner, "nada");
    assert.equal(done.status, "succeeded", done.error ?? "");
    const outcome = (done.state as { sopOutcome?: { kind: string; executed: number; skipped: number } }).sopOutcome;
    assert.deepEqual(outcome && { kind: outcome.kind, executed: outcome.executed, skipped: outcome.skipped }, { kind: "no_op", executed: 0, skipped: 2 });
    assert.ok(!learned.flat().some((f) => /completed successfully/.test(f)), `no success fact for a no-op: ${JSON.stringify(learned)}`);
    assert.ok(!done.evidence.some((e) => /Completed 2 step/.test(e.excerpt ?? "")), "evidence must not claim the steps were completed");
    assert.match(done.result ?? "", /0 de 2/);
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});

test("S18: an optional step with an uncertain effect is not hidden as skipped", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-sop-outcome-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    const agent = server.agent as unknown as Internals;
    const owner = "duena";
    const original = agent.sopExecutor.runStep.bind(agent.sopExecutor);
    agent.sopExecutor.runStep = async (...args: unknown[]) => {
      const step = args[2] as { id: string };
      if (step.id === "s1") throw new OutcomeUnknownError();
      return original(...args);
    };
    await agent.db.put(owner, "sops", sop("incierto", [
      { id: "s1", title: "Efecto", tool: "recall_memory", prompt: "", params: {}, required: false },
    ]));
    const done = await runToEnd(server, owner, "incierto");
    assert.notEqual(done.status, "succeeded", "an outcome_unknown step must not be swallowed by required:false");
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
