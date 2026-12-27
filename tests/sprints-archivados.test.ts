// Comprueba que los planes antiguos no se cargan y las citas normales se conservan.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { AGENDA_KIND, buildDossier, plannedOf, renderDossier } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

const day = "2026-12-28", now = new Date(`${day}T09:00:00`);
test("los sprints sin ejecución se archivan; las tareas escritas a mano y lo ya hecho se quedan", async () => {
  const dir = await mkdtemp(join(tmpdir(), "archivo-")), db = await createStore({ dataDir: dir });
  const before = process.env.SPRINTS_RUNTIME;
  try {
    await runInTenantScope({ tenantId: "t", actorId: "yo" }, async () => {
      const item = (id: string, person: string, title: string, category: string, done: string[] = []) => db.put("yo", AGENDA_KIND, { id, person, title, date: day, time: "10:00", minutes: 50, category, priority: "media", repeat: "no", done, version: 1 });
      await item("aaaa1111-1111-8111-8111-111111111111", "marcos", "Leer negociaciones", "Sprint");
      await item("aaaa2222-2222-8222-8222-222222222222", "marcos", "Ya terminado", "Sprint", [day]);
      await item("3f0c1f0e-6f0a-4c39-9d3a-0d6f2b1c9a11", "marcos", "Mi tarea", "Sprint");
      await item("3f0c1f0e-6f0a-4c39-9d3a-0d6f2b1c9a12", "marcos", "Llamar a Sol", "Ventas");
      await db.put("yo", "professional-sprints", { id: "marcos", start: day, revision: "r", importedAt: "x", sprints: [{ id: "M-01-1", day: 1, time: "10:00", minutes: 50, title: "Leer negociaciones", objective: "o", sops: [], needs: [], produces: [], handoffs: [], missing: "" }] });
      const titles = async () => (await plannedOf(db, "yo")).map((i) => i.title).sort();
      const said = async () => renderDossier(await buildDossier(db, { get: () => undefined } as never, { tenantId: "t", owner: "yo" }, "marcos", "s", now), now, "¿qué sprints tienes hoy en la agenda?").map((v) => v[0]).join("\n");

      delete process.env.SPRINTS_RUNTIME;
      assert.deepEqual(await titles(), ["Llamar a Sol", "Mi tarea", "Ya terminado"]);
      const quiet = await said();
      assert.doesNotMatch(quiet, /Leer negociaciones|plan de sprints/); assert.match(quiet, /Llamar a Sol/);
      assert.equal((await db.list("yo", AGENDA_KIND)).length, 4, "no se borra nada");

      process.env.SPRINTS_RUNTIME = "marcos";
      assert.deepEqual(await titles(), ["Llamar a Sol", "Mi tarea", "Ya terminado"]);
      assert.doesNotMatch(await said(), /Leer negociaciones/);
      assert.equal((await db.list("yo", "professional-sprints")).length, 1);
    });
  } finally { if (before === undefined) delete process.env.SPRINTS_RUNTIME; else process.env.SPRINTS_RUNTIME = before; await db.close(); await rm(dir, { recursive: true, force: true }); }
});
