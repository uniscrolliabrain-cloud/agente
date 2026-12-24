// Campaign core-20 aspect 05, PS-01 (S28/S29): el evaluador de disparadores de
// SOP recorre todos los SOPs con cursor keyset (no solo los 200 primeros) y
// evalua cada uno bajo el tenant y el owner de su fila durable, nunca bajo un
// owner heuristico (primer agent-settings global).
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { testConfig } from "../helpers/config.ts";

type Db = {
  put(o: string, k: string, v: unknown): Promise<unknown>;
  list<T>(o: string, k: string): Promise<T[]>;
};
type Agent = { db: Db; evaluateSopTriggers(): Promise<void> };

const sop = (id: string, active: boolean) => {
  const at = new Date().toISOString();
  return {
    id, name: `SOP ${id}`, description: "", version: 1, active,
    trigger: { type: "cron", value: "every:1m" },
    steps: [{ id: "s1", tool: "ask_user", params: { question: "ok?" } }],
    allowedTools: ["ask_user"], createdAt: at, updatedAt: at,
  };
};
const sopIdsOf = (tasks: AgentTask[]) => tasks.filter((t) => t.kind === "sop").map((t) => String(t.input.sopId)).sort();

test("S28/S29: SOPs past the first 200 fire, each under its own tenant and owner", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "agente-sop-sched-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    const agent = server.agent as unknown as Agent;
    // Un owner ajeno con agent-settings: el heuristico antiguo lo elegia.
    await runInTenantScope({ tenantId: "intruso", actorId: "o-intruso" }, () =>
      agent.db.put("o-intruso", "agent-settings", { id: "settings" }));
    // 200 SOPs inactivos llenan la primera pagina de la empresa A.
    await runInTenantScope({ tenantId: "empresa-a", actorId: "o-a" }, async () => {
      for (let i = 0; i < 200; i++) await agent.db.put("o-a", "sops", sop(`viejo-${String(i).padStart(3, "0")}`, false));
      await agent.db.put("o-a", "sops", sop("cierre", true));
      await agent.db.put("o-a", "sops", sop("solo-a", true));
    });
    // La empresa B tiene un SOP con el mismo id que A.
    await runInTenantScope({ tenantId: "empresa-b", actorId: "o-b" }, () =>
      agent.db.put("o-b", "sops", sop("cierre", true)));

    // Reloj quieto: las dos pasadas son del mismo minuto aunque el de verdad cambie entre medias.
    t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
    await agent.evaluateSopTriggers();

    const tasksA = await runInTenantScope({ tenantId: "empresa-a", actorId: "o-a" }, () => agent.db.list<AgentTask>("o-a", "tasks"));
    const tasksB = await runInTenantScope({ tenantId: "empresa-b", actorId: "o-b" }, () => agent.db.list<AgentTask>("o-b", "tasks"));
    const tasksX = await runInTenantScope({ tenantId: "intruso", actorId: "o-intruso" }, () => agent.db.list<AgentTask>("o-intruso", "tasks"));
    assert.deepEqual(sopIdsOf(tasksA), ["cierre", "solo-a"], "A's SOPs beyond the first page must fire under A");
    assert.deepEqual(sopIdsOf(tasksB), ["cierre"], "B's SOP fires under B");
    assert.deepEqual(sopIdsOf(tasksX), [], "no SOP is evaluated under a heuristic owner");
    for (const task of tasksA) assert.equal(task.tenantId, "empresa-a");
    for (const task of tasksB) assert.equal(task.tenantId, "empresa-b");

    // Segunda pasada en el mismo minuto: dedupe por bucket, sin duplicados.
    await agent.evaluateSopTriggers();
    const again = await runInTenantScope({ tenantId: "empresa-a", actorId: "o-a" }, () => agent.db.list<AgentTask>("o-a", "tasks"));
    assert.equal(sopIdsOf(again).length, 2);
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
