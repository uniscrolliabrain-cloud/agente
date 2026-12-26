// SPRINTS_MOVER_V1 - el plan, la agenda y la historia cambian de día 1 a la vez; mañana no se lanza nada.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import type { AgendaItem } from "../apps/server/src/agenda-routes.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { DAYS_KIND, type StoryDays } from "../apps/server/src/engine/agents/personas/professional-days.ts";
import { SPRINTS_KIND, type SprintPlan } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { agendaIdOf, SPRINT_PROPOSALS_KIND } from "../apps/server/src/engine/agents/personas/sprint-proposals.ts";
import { dueSprints } from "../apps/server/src/engine/agents/personas/sprint-schedule.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";
import { moverSprints } from "../scripts/mover-sprints.ts";
import { testConfig } from "./helpers/config.ts";

test("mueve todo un día, conserva lo cambiado y repetirlo no mueve dos veces", { timeout: 60000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), "mover-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const db = await createStore({ dataDir: join(root, "db") });
  try {
    const owner = await new UserService(db).create({
      email: "owner@example.test",
      password: "una-clave-larga-1",
      name: "owner",
      role: "user",
      authProviderId: "synthetic:owner",
    });
    await new TenantService(db, testConfig({ dataDir: root })).addMembership(owner.id, "uno", "owner");
    const records = new TenantScopedStore(db, async () => "uno");
    const inUno = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId: "uno", actorId: owner.id }, fn);
    const sprint = (id: string, day: number) => ({
      id,
      day,
      time: "08:00",
      minutes: 50,
      title: id,
      objective: "x",
      sops: [],
      needs: [],
      produces: [],
      handoffs: [],
      missing: "",
    });
    const plan: SprintPlan = {
      id: "marcos",
      start: "2026-12-25",
      revision: "r",
      importedAt: "2026-12-22T00:00:00.000Z",
      sprints: [sprint("M-01-1", 1), sprint("M-01-2", 1), sprint("M-14-1", 14)],
    };
    const item = (ref: string, date: string, done: string[] = []) => ({
      id: ref.length === 36 ? ref : agendaIdOf("uno", ref),
      person: "marcos",
      title: ref,
      date,
      time: "08:00",
      minutes: 50,
      category: "Sprint",
      priority: "media",
      repeat: "no",
      done,
      version: 1,
      createdAt: "x",
      updatedAt: "x",
    });
    const other = "11111111-1111-4111-8111-111111111111";
    await inUno(async () => {
      await records.put(owner.id, SPRINTS_KIND, plan);
      await records.put(owner.id, DAYS_KIND, {
        id: "marcos",
        start: "2026-12-25",
        revision: "r",
        importedAt: "x",
        days: [],
      });
      await records.put(owner.id, AGENDA_KIND, item("M-01-1", "2026-12-25"));
      await records.put(owner.id, AGENDA_KIND, item("M-01-2", "2026-12-28")); // cambiado a mano
      await records.put(owner.id, AGENDA_KIND, item("M-14-1", "2027-01-07"));
      await records.put(owner.id, AGENDA_KIND, item(other, "2026-12-25")); // no es un sprint
      await records.put(owner.id, SPRINT_PROPOSALS_KIND, { id: "p", person: "marcos", status: "saved" }); // plan editado
    });
    const dates = () =>
      inUno(() =>
        Promise.all(
          [agendaIdOf("uno", "M-01-1"), agendaIdOf("uno", "M-01-2"), agendaIdOf("uno", "M-14-1"), other].map(
            async (id) => (await records.get<AgendaItem>(owner.id, AGENDA_KIND, id))?.date,
          ),
        ),
      );
    const saved = () => inUno(async () => (await records.get<SprintPlan>(owner.id, SPRINTS_KIND, "marcos"))!);
    const due = async (now: Date) =>
      dueSprints([{ tenantId: "uno", owner: owner.id, plan: await saved() }], now, { SPRINTS_RUNTIME: "todos" }).length;
    const move = (save: boolean, email = "owner@example.test") =>
      moverSprints(db, { tenantId: "uno", email, start: "2026-12-26", save });
    const christmas = new Date(2026, 11, 25, 12),
      next = new Date(2026, 11, 26, 12);

    await assert.rejects(move(true, "nadie@example.test"), /propietaria/);
    assert.equal((await move(false)).plans[0]?.agenda, 3);
    assert.deepEqual(
      [(await saved()).start, (await dates())[0], await due(christmas)],
      ["2026-12-25", "2026-12-25", 2],
      "sin confirmar no cambia",
    );

    const moved = await move(true);
    assert.deepEqual(moved, {
      stories: 1,
      plans: [
        { person: "marcos", from: "2026-12-25", to: "2026-12-26", last: "2027-01-08", agenda: 3, done: 0, missing: 0 },
      ],
    });
    assert.deepEqual(await dates(), ["2026-12-26", "2026-12-29", "2027-01-08", "2026-12-25"]);
    assert.equal((await inUno(() => records.get<StoryDays>(owner.id, DAYS_KIND, "marcos")))?.start, "2026-12-26");
    assert.deepEqual([await due(christmas), await due(next)], [0, 2], "el 25 no se lanza nada; el 26 sí");

    await move(true);
    assert.deepEqual(
      await dates(),
      ["2026-12-26", "2026-12-29", "2027-01-08", "2026-12-25"],
      "repetirlo no mueve dos veces",
    );
  } finally {
    await db.close();
  }
});
