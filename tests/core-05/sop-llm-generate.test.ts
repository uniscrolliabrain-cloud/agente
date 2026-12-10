import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { sopSchema } from "../../packages/domain/src/sop.ts";
import { testConfig } from "../helpers/config.ts";
import { modelFixture } from "../helpers/model.ts";

test("llm_generate conserva todos los fragmentos de texto del SDK en orden", async (t) => {
  const chunks = ["Primera parte", " y segunda parte."];
  const { requests } = await modelFixture(t, () => ({ chunks }));
  const directory = await mkdtemp(join(tmpdir(), "agente-sop-texto-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const db = await createStore();
  const { agent } = await createApp(db, testConfig({ dataDir: directory, model: "openai/fixture" }));
  t.after(async () => { await agent.stop(); await db.close(); });

  const owner = "operadora";
  const now = new Date().toISOString();
  const sop = sopSchema.parse({
    id: "redactar",
    name: "Redactar",
    allowedTools: ["llm_generate"],
    steps: [{ id: "texto", title: "Generar texto", tool: "llm_generate" }],
    createdAt: now,
    updatedAt: now,
  });
  await agent.db.put(owner, "sops", sop);
  const task = await agent.createTask(owner, { kind: "sop", prompt: sop.name, input: { sopId: sop.id } });
  await agent.worker.tick();

  assert.equal(requests.length, 1);
  assert.equal(requests[0].path, "/v1/responses");
  const result = await agent.getTask(owner, task.id);
  assert.equal(result.status, "succeeded", result.error ?? undefined);
  assert.deepEqual(result.state.sopResults, { texto: chunks.join("") });
});
