// SPRINTS_ARCHIVADOS_V1 - sin ejecución no hay sprint: no sale en ningún sitio, no se borra y vuelve al encenderlo.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { AGENDA_KIND, buildDossier, plannedOf, renderDossier } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { SPRINTS_KIND } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { agendaIdOf, sprintToolset } from "../apps/server/src/engine/agents/personas/sprint-proposals.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

const day = "2026-12-28", now = new Date(`${day}T09:00:00`);
test("los sprints sin ejecución se archivan; las tareas escritas a mano y lo ya hecho se quedan", async () => {
  const dir = await mkdtemp(join(tmpdir(), "archivo-")), db = await createStore({ dataDir: dir });
  const before = process.env.SPRINTS_RUNTIME;
  try {
    await runInTenantScope({ tenantId: "t", actorId: "yo" }, async () => {
      const item = (id: string, person: string, title: string, category: string, done: string[] = []) => db.put("yo", AGENDA_KIND, { id, person, title, date: day, time: "10:00", minutes: 50, category, priority: "media", repeat: "no", done, version: 1 });
      await item(agendaIdOf("t", "M-01-1"), "marcos", "Leer negociaciones", "Sprint");
      await item(agendaIdOf("t", "M-01-2"), "marcos", "Ya terminado", "Sprint", [day]);
      await item("3f0c1f0e-6f0a-4c39-9d3a-0d6f2b1c9a11", "marcos", "Mi tarea", "Sprint");
      await item("3f0c1f0e-6f0a-4c39-9d3a-0d6f2b1c9a12", "marcos", "Llamar a Sol", "Ventas");
      await db.put("yo", SPRINTS_KIND, { id: "marcos", start: day, revision: "r", importedAt: "x", sprints: [{ id: "M-01-1", day: 1, time: "10:00", minutes: 50, title: "Leer negociaciones", objective: "o", sops: [], needs: [], produces: [], handoffs: [], missing: "" }] });
      const titles = async () => (await plannedOf(db, "yo")).map((i) => i.title).sort();
      const said = async () => renderDossier(await buildDossier(db, { get: () => undefined } as never, { tenantId: "t", owner: "yo" }, "marcos", "s", now), now, "¿qué sprints tienes hoy en la agenda?").map((v) => v[0]).join("\n");
      const tools = () => sprintToolset(db, { tenantId: "t", actorId: "yo" }, "yo", "hilo", new AbortController().signal, "agntia-marcos");

      delete process.env.SPRINTS_RUNTIME;
      assert.deepEqual(await titles(), ["Llamar a Sol", "Mi tarea", "Ya terminado"]);
      const quiet = await said();
      assert.doesNotMatch(quiet, /Leer negociaciones|plan de sprints/); assert.match(quiet, /Llamar a Sol/);
      assert.equal(await tools(), null);
      assert.equal((await db.list("yo", AGENDA_KIND)).length, 4, "no se borra nada");

      process.env.SPRINTS_RUNTIME = "marcos";
      assert.equal((await titles()).length, 4);
      assert.match(await said(), /Leer negociaciones/); assert.ok(await tools());
      process.env.SPRINTS_RUNTIME = "carla";
      assert.equal((await titles()).length, 3, "encender a otra persona no saca los de Marcos");
    });
  } finally { if (before === undefined) delete process.env.SPRINTS_RUNTIME; else process.env.SPRINTS_RUNTIME = before; await db.close(); await rm(dir, { recursive: true, force: true }); }
});
