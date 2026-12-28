// JUNTOS_V1 - lo hecho y su aviso se guardan a la vez: o quedan los dos o ninguno.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { ActionService } from "../apps/server/src/actions.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { EventBus } from "../apps/server/src/engine/events/bus.ts";
import { StoreSink } from "../apps/server/src/engine/events/sinks/store.ts";
import type { SystemEvent } from "../apps/server/src/engine/events/types.ts";
import { Fichas } from "../apps/server/src/fichas.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

const q = { id: "ana", nombre: "Ana", dirige: true };
async function scene() {
  const root = await createStore(), db = new TenantScopedStore(root, async () => "acme");
  let broken = false;
  const sink = new StoreSink(db), write = sink.write.bind(sink);
  sink.write = async (event) => { if (broken) throw new Error("se fue la luz"); return write(event); };
  const bus = new EventBus(db, sink), events = async () => (await root.scan<SystemEvent>("system-events", 100)).map((r) => r.value.type);
  return { root, db, bus, events, cut: (v: boolean) => { broken = v; }, in: <T>(fn: () => T) => runInTenantScope({ tenantId: "acme", actorId: "ana" }, fn) };
}
test("una ficha y su aviso quedan juntos, o ninguno", async (t) => {
  const s = await scene(); t.after(() => s.root.close());
  const fichas = new Fichas(s.db, async (who, cambio) => { const r = await s.bus.emit(who.id, "ficha.changed", { kind: "system", id: "fichas" }, { ...cambio }, { tenantId: "acme" }); if (!r.persisted && !r.pendingCommit) throw new Error("sin aviso"); });
  const id = randomUUID(), otra = randomUUID();
  const { ficha } = await s.in(() => fichas.crea("clientes", id, { nombre: "Taller Bruma" }, q));
  assert.deepEqual(await s.events(), ["ficha.changed"]);
  s.cut(true);
  await assert.rejects(s.in(() => fichas.crea("clientes", otra, { nombre: "Lumen" }, q)));
  await assert.rejects(s.in(() => fichas.cambia("clientes", id, ficha.version, { nombre: "Otro nombre" }, q)));
  s.cut(false);
  assert.deepEqual((await s.in(() => fichas.lista("clientes", q))).map((f) => f.nombre), ["Taller Bruma"], "nada a medias");
  assert.equal((await s.in(() => fichas.cambia("clientes", id, ficha.version, { nombre: "Bruma" }, q))).nombre, "Bruma", "al repetir, entra");
  assert.deepEqual(await s.events(), ["ficha.changed", "ficha.changed"]);
});
test("una acción aprobada y su aviso quedan juntos; un efecto que ya salió se apunta siempre", async (t) => {
  const s = await scene(); t.after(() => s.root.close());
  let sent = 0;
  const actions = new ActionService(s.db, { connected: async () => true, execute: async () => { sent++; s.cut(true); return "enviado"; } } as never, s.bus);
  const make = () => s.in(() => actions.propose("ana", { kind: "email.send", data: { to: ["a@example.com"], cc: [], bcc: [], subject: "Hola", body: "Hola", attachmentIds: [] } } as never));
  s.cut(true); await assert.rejects(make()); s.cut(false);
  assert.equal((await s.in(() => s.db.list("ana", "actions"))).length, 0);
  const a = await make(); s.cut(true);
  await assert.rejects(s.in(() => actions.decide("ana", a.id, a.hash, "approve", "ana")));
  assert.equal(sent, 0, "sin apuntar la decisión no sale nada"); s.cut(false);
  assert.equal((await s.in(() => s.db.get<{ status: string }>("ana", "actions", a.id)))?.status, "awaiting_review");
  const done = await s.in(() => actions.decide("ana", a.id, a.hash, "approve", "ana"));
  assert.equal(sent, 1); assert.equal(done.status, "succeeded");
  assert.equal((await s.in(() => s.db.get<{ status: string }>("ana", "actions", a.id)))?.status, "succeeded", "aunque falle el aviso, consta que salió");
  assert.deepEqual((await s.events()).sort(), ["action.approved", "action.proposed"]);
});
test("en el grafo, el cambio y su aviso van juntos, y dos cambios a la vez no se pisan", async (t) => {
  const s = await scene(); t.after(() => s.root.close());
  const { BusinessGraph } = await import("../apps/server/src/engine/business/graph.ts"), graph = new BusinessGraph(s.db as never, s.bus), who = { actor: "ana", source: "chat" };
  s.cut(true); await assert.rejects(s.in(() => graph.createEntity("ana", { id: "b", type: "cliente", name: "Bruma", ...who }))); s.cut(false);
  assert.equal(await s.in(() => graph.getEntity("ana", "b")), null, "sin aviso no queda nada");
  await s.in(() => graph.createEntity("ana", { id: "b", type: "cliente", name: "Bruma", ...who }));
  const both = await Promise.allSettled([1, 2].map((n) => s.in(() => graph.updateEntity("ana", "b", { properties: { [`n${n}`]: n }, ...who }))));
  const saved = (await s.in(() => graph.getEntity("ana", "b")))!, won = both.filter((r) => r.status === "fulfilled").length;
  assert.equal(Object.keys(saved.properties).length, won, "lo que se dijo guardado, está guardado"); assert.equal((await s.events()).filter((e) => e === "entity.updated").length, won);
});
