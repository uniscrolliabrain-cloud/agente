// AVISO_APARTADO_V1 - lo que pasó con el servidor parado se recupera, y un aviso imposible no para a los demás.
import assert from "node:assert/strict";
import test from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { EventBus } from "../apps/server/src/engine/events/bus.ts";
import { recoverListener } from "../apps/server/src/engine/events/consumers/notifications.ts";
import { ReactionEngine, recoverReactions } from "../apps/server/src/engine/reactions/engine.ts";
import { executeReactionActions } from "../apps/server/src/engine/reactions/executor.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

async function scene() {
  const root = await createStore(), db = new TenantScopedStore(root, async () => "acme"), bus = new EventBus(db);
  const ficha = (fichaId: string) => bus.emit("ana", "ficha.changed", { kind: "system", id: "fichas" }, { modulo: "clientes", fichaId, version: 2, que: "cambiada", datos: [], estado: "Cliente" }, { tenantId: "acme" });
  return { root, db, bus, ficha, ana: <T>(fn: () => T) => runInTenantScope({ tenantId: "acme", actorId: "ana" }, fn) };
}
test("una reacción perdida se propone al volver, una sola vez y sin avisar dos veces", async (t) => {
  const s = await scene(); t.after(() => s.root.close());
  const said: string[] = [], service = { db: s.db, nameOfRecord: async () => "Hotel Sol", notify: async () => { said.push("aviso"); } };
  const engine = new ReactionEngine(s.db, undefined, (ctx, actions, event) => executeReactionActions(service as never, {} as never, ctx, actions, event));
  await recoverReactions(s.db, s.bus, engine, "acme"); // Arranca: desde ahora no se pierde nada.
  await runInTenantScope({ tenantId: "acme", actorId: "acme" }, () => s.db.put("acme", "reactions", { id: "propia", tenantId: "acme", name: "propia", enabled: true, trigger: { eventType: "ficha.changed", filter: {} }, actions: [{ kind: "notify", params: {} }], targets: [], createdAt: "" }));
  await new Promise((go) => setTimeout(go, 5)); await s.ficha("f1"); // Nadie escuchaba.
  await recoverReactions(s.db, s.bus, engine, "acme"); await recoverReactions(s.db, s.bus, engine, "acme");
  assert.deepEqual((await s.ana(() => s.db.list<{ title: string }>("ana", "ideas"))).map((i) => i.title), ["Preparar el arranque de Hotel Sol"]);
  assert.deepEqual(said, [], "lo que no se puede repetir sin molestar no se repite");
});
test("a la tercera se aparta, los demás siguen y su dueño se entera", async (t) => {
  const s = await scene(); t.after(() => s.root.close());
  for (const id of ["buena", "mala", "otra"]) await s.ficha(id);
  const done: string[] = [], pass = () => recoverListener(s.db, s.bus, "acme", { id: "prueba", windowMs: 60_000, project: async (e) => { const id = String((e.payload as { fichaId: string }).fichaId); if (id === "mala") throw new Error("imposible"); done.push(id); } });
  await assert.rejects(pass(), /imposible/); await assert.rejects(pass(), /imposible/); assert.equal(done.includes("otra"), false);
  await pass(); assert.equal(done.at(-1), "otra"); assert.equal(await pass(), 0);
  assert.equal((await runInTenantScope({ tenantId: "acme", actorId: "acme" }, () => s.db.list("acme", "events-set-aside"))).length, 1);
  assert.match((await s.ana(() => s.db.list<{ title: string }>("ana", "notifications")))[0]!.title, /sin procesar/);
});
