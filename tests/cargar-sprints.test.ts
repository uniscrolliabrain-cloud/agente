// SPRINTS_EN_AGENDA_V1 - los sprints diseñados llegan a la agenda como plan, sin duplicar ni pisar nada.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import type { AgendaItem } from "../apps/server/src/agenda-routes.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { professionalRoutes } from "../apps/server/src/professional-routes.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { UserService } from "../apps/server/src/users.ts";
import { cargarSprints, leerSprints, sprintId } from "../scripts/cargar-sprints.ts";
import { testConfig } from "./helpers/config.ts";

const doc = (day: number) => `# Pedro — Día ${day}\n\n` + [8, 9, 10, 11, 12, 13, 15, 16].map((h, i) =>
  `## P-0${day}-${i + 1} · ${String(h).padStart(2, "0")}:00–${String(h).padStart(2, "0")}:50 · Paso ${day}.${i + 1}\n\n**Misión:** x`).join("\n\n");

test("se leen los ocho sprints de cada jornada y una jornada incompleta se rechaza", () => {
  const found = leerSprints("pedro", 1, doc(1));
  assert.deepEqual(found[6], { ref: "P-01-7", person: "pedro", day: 1, time: "15:00", minutes: 50, title: "Paso 1.7" });
  assert.throws(() => leerSprints("pedro", 2, doc(1)), /no es de la jornada/);
  assert.throws(() => leerSprints("pedro", 1, doc(1).split("## P-01-8")[0]!), /ocho sprints/);
  assert.match(sprintId("uno", "P-01-1"), /^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-a[0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(sprintId("uno", "P-01-1"), sprintId("dos", "P-01-1"));
});

test("cargarlos cambia lo que enseña el equipo; repetirlo respeta lo editado", { timeout: 60000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), "sprints-"));
  const before = process.env.SPRINTS_RUNTIME;
  t.after(() => { if (before === undefined) delete process.env.SPRINTS_RUNTIME; else process.env.SPRINTS_RUNTIME = before; return rm(root, { recursive: true, force: true }); });
  const db = await createStore({ dataDir: join(root, "db") });
  try {
    const users = new UserService(db), tenants = new TenantService(db, testConfig({ dataDir: root }));
    const owner = await users.create({ email: "owner@example.test", password: "una-clave-larga-1", name: "owner", role: "user", authProviderId: "synthetic:owner" });
    await tenants.addMembership(owner.id, "uno", "owner");
    const records = new TenantScopedStore(db, async () => "uno");
    const inUno = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId: "uno", actorId: owner.id }, fn);
    const now = new Date(), local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const sprints = [...leerSprints("pedro", 1, doc(1)), ...leerSprints("pedro", 2, doc(2))];
    const load = (start = local, email = "owner@example.test") => cargarSprints(db, { tenantId: "uno", email, start, sprints });
    const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
    app.use("*", async (c, next) => { c.set("owner", owner.id); c.set("ctx", { tenantId: "uno" }); await next(); });
    app.route("/", professionalRoutes(records, { get: () => undefined, canStartWork: () => ({ allowed: false }) } as never));
    const pedro = () => inUno(async () => (await (await app.request("/")).json() as { team: { person: string; planned: number; done: number; next: { title: string } | null }[] }).team.find((p) => p.person === "pedro")!);

    assert.deepEqual([(await pedro()).planned, (await pedro()).next], [0, null], "sin cargar, vacío real");
    await assert.rejects(load(local, "nadie@example.test"), /propietaria/);
    assert.deepEqual(await load(), { created: 16, moved: 0, kept: 0 });
    delete process.env.SPRINTS_RUNTIME;
    assert.deepEqual([(await pedro()).planned, (await pedro()).next], [0, null], "sin ejecución quedan archivados");
    process.env.SPRINTS_RUNTIME = "todos";
    const seen = await pedro();
    assert.deepEqual([seen.planned, seen.done], [8, 0], "previsto no es hecho"); assert.match(seen.next!.title, /^Paso 1\./);

    const id = sprintId("uno", "P-01-1"), first = (await inUno(() => records.get<AgendaItem>(owner.id, AGENDA_KIND, id)))!;
    await inUno(() => records.put(owner.id, AGENDA_KIND, { ...first, title: "Cambiado a mano", done: [local], version: 2 }));
    assert.equal((await pedro()).done, 1, "marcarlo se ve en el equipo");
    assert.deepEqual(await load(), { created: 0, moved: 0, kept: 16 });
    assert.deepEqual(await load("2030-01-01"), { created: 0, moved: 15, kept: 1 });
    assert.equal((await inUno(() => records.get<AgendaItem>(owner.id, AGENDA_KIND, id)))!.title, "Cambiado a mano");
    assert.equal((await inUno(() => records.list(owner.id, "tasks"))).length, 0, "no crea trabajo del motor");
  } finally { await db.close(); }
});
