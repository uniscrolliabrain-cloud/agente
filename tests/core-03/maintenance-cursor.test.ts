// Campaign core-20 aspect 03, PS-04 (R21): el cursor de mantenimiento no avanza
// por encima de un resultado cuya publicación falló; se reintenta en la pasada
// siguiente.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { testConfig } from "../helpers/config.ts";

type Maintainer = { db: { put(o: string, k: string, v: unknown): Promise<unknown> }; maintainOwner(owner: string): Promise<void>; publishOutcome(owner: string, task: AgentTask): Promise<void> };

test("R21: a failed outcome publication is retried instead of skipped by the cursor", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-maint-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    const agent = server.agent as unknown as Maintainer;
    const owner = "maint-owner";
    for (const [i, id] of ["t1", "t2", "t3"].entries()) {
      const at = new Date(Date.UTC(2026, 11, 7, 10, 0, i)).toISOString();
      await agent.db.put(owner, "tasks", { id, tenantId: "default", title: id, prompt: id, kind: "agent", status: "succeeded", plan: [], evidence: [],
        input: {}, state: {}, createdAt: at, updatedAt: at, attempts: 1, leaseId: null, leaseUntil: null, artifactIds: [] });
    }
    const published: string[] = [];
    let failT2 = true;
    agent.publishOutcome = async (_owner, task) => {
      if (task.id === "t2" && failT2) throw new Error("bus down");
      published.push(task.id);
    };
    await agent.maintainOwner(owner);
    failT2 = false;
    await agent.maintainOwner(owner);
    assert.ok(published.includes("t2"), `t2 must be retried after its publication failed; published=${published.join(",")}`);
    assert.ok(published.includes("t3"));
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
