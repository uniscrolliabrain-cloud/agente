// Campaign core-20 aspect 03, PS-02 (R08): una clave de idempotencia reutilizada
// con otro contenido es un conflicto, no un exito aparente con la tarea vieja.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { testConfig } from "../helpers/config.ts";

test("R08: same key + same request is idempotent; same key + different request is 409", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-dedupe-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  try {
    const first = await server.agent.createTask("owner-d", { kind: "agent", prompt: "Revisar facturas de enero" }, "op-1", true);
    const again = await server.agent.createTask("owner-d", { kind: "agent", prompt: "Revisar facturas de enero" }, "op-1", true);
    assert.equal(again.id, first.id);
    await assert.rejects(
      server.agent.createTask("owner-d", { kind: "agent", prompt: "Borrar facturas de enero" }, "op-1", true),
      (error: { status?: number; message?: string }) => error.status === 409 && /IDEMPOTENCY/.test(String(error.message)),
    );
    const replay = await server.agent.createTask("owner-d", { kind: "agent", prompt: "Revisar facturas de enero" }, "op-1", true);
    assert.equal(replay.prompt, "Revisar facturas de enero", "the conflicting request changed nothing");
  } finally {
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
