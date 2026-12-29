// INT-2 e INT-7B: un aviso sin empresa va a la bandeja, no a una empresa; lo parado y lo apartado se ve y se puede volver a intentar.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cognitionWorkerReady } from "../../apps/server/src/engine/cognition/v2/workers.ts";
import { UNASSIGNED } from "../../apps/server/src/engine/events/bus.ts";
import { recoverListener } from "../../apps/server/src/engine/events/consumers/notifications.ts";
import { globalSubscribers } from "../../apps/server/src/engine/events/subscriber.ts";
import { retryDeadLetter } from "../../apps/server/src/engine/observation/circuit.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { EMPRESAS } from "../capacidades/harness.ts";
import { escena } from "../circuito/escena.ts";

const A = EMPRESAS.a, B = EMPRESAS.b;
interface Bus { consumers: { consumer: string; lag: number }[]; problems: { eventId: string; status: string }[]; setAside: { listener: string; eventId: string }[] }

test("un aviso que nadie sabe de quién es se guarda en la bandeja, no se reparte y solo lo ve quien lleva la instalación", async (t) => {
  const s = await escena(t), { bus, agent } = s.h.server, oido: string[] = [], oye = globalSubscribers.subscribeAll((e) => { oido.push(e.id); }); t.after(() => oye.unsubscribe());
  Object.assign(agent.tenantService!, { strict: true });
  const ficha = (title: string) => [s.h.ownerId, "task.created", { kind: "task", id: title }, { taskId: title, title, kind: "agent" }] as const;
  const sin = await bus.emit(...ficha("sin empresa")); // La persona está en dos, y nadie dice en cuál.
  assert.equal(sin.persisted, true); assert.equal(sin.tenantId, UNASSIGNED); assert.ok(!oido.includes(sin.id!));
  for (const how of [() => bus.emit(...ficha("explícita"), { tenantId: B }), () => runInTenantScope({ tenantId: B, actorId: s.h.ownerId }, () => bus.emit(...ficha("ámbito")))]) assert.equal((await how()).tenantId, B);
  assert.equal((await bus.emit("system", "system.maintenance", { kind: "system", id: "x" }, { tasks: 0, monitors: 0 })).tenantId, "system");
  for (const e of ["a", "b"] as const) assert.doesNotMatch(await (await s.h.pedir(e, "/api/events")).text(), /sin empresa/);
  assert.equal((await s.h.pedir("a", "/api/observation/unassigned")).status, 403, "ser dueño de una empresa no basta");
  assert.equal((await s.h.pedir("a", "/api/observation/bus", { headers: { "X-Tenant-Id": UNASSIGNED } })).status, 403, "no es una empresa en la que se pueda entrar");
});
test("si no se puede averiguar la empresa, el aviso no se pierde ni cae en otra", async (t) => {
  const s = await escena(t), { bus, agent } = s.h.server; Object.assign(agent.tenantService!, { strict: true });
  t.mock.method(agent.tenantService!, "membershipsFor", async () => { throw Error("base caída"); });
  const said = await bus.emit(s.h.ownerId, "task.created", { kind: "task", id: "x" }, { taskId: "x", title: "x", kind: "agent" });
  assert.ok(said.tenantId === UNASSIGNED || said.error, JSON.stringify(said)); assert.ok(![A, B].includes(said.tenantId ?? ""));
});
test("lo apartado se ve, y se vuelve a intentar a mano una sola vez", async (t) => {
  const s = await escena(t), { bus, agent } = s.h.server, db = agent.db as never;
  const e = await bus.emit(s.h.ownerId, "monitor.changed", { kind: "monitor", id: "m" } as never, { monitorId: "m", url: "https://tienda.example", excerpt: "Ha cambiado el precio" } as never, { tenantId: A }); assert.equal(e.error, undefined);
  const roto = { id: "business-notification-replay-v1", windowMs: 60_000, project: async (x: { id: string }) => { if (x.id === e.id) throw Error("roto"); } };
  for (let i = 0; i < 3; i++) await recoverListener(db, bus, A, roto).catch(() => 0);
  const ve = async () => (await s.h.json<Bus>("a", "/api/observation/bus")).setAside;
  assert.deepEqual((await ve()).map((x) => [x.listener, x.eventId]), [[roto.id, e.id]]); assert.deepEqual((await s.h.json<Bus>("b", "/api/observation/bus")).setAside, []);
  const otra = (who: "a" | "b") => s.h.pedir(who, "/api/observation/bus/retry", { method: "POST", body: { consumer: roto.id, eventId: e.id } });
  assert.equal((await otra("b")).status, 404); assert.equal((await otra("a")).status, 200); assert.deepEqual(await ve(), []); assert.equal((await otra("a")).status, 404);
  const campana = (await s.h.db.list<{ id: string }>(`${A}:${s.h.ownerId}`, "notifications")).filter((n) => n.id.endsWith(e.id!)); assert.equal(campana.filter((n) => n.id.startsWith("bus-notif-")).length, 1);
});
test("uno que agota sus intentos para la cola, se ve, y al reintentarlo sigue por su orden", async (t) => {
  const s = await escena(t), ok = await s.aprueba("a", await s.pide("a")); await s.trabaja("a", ok.taskId); await runInTenantScope({ tenantId: A, actorId: "w" }, () => s.memoria.projector.tick(A));
  const real = s.memoria.memories.fromEvent.bind(s.memoria.memories); s.memoria.memories.fromEvent = async () => { throw Error("roto"); };
  const lee = () => runInTenantScope({ tenantId: A, actorId: "w" }, () => s.memoria.receiptMemories.tick(A));
  for (let i = 0; i < 6; i++) { await lee(); await s.h.db.rawQuery("UPDATE cognition_v2_inbox SET next_at=NULL WHERE status='retry'"); }
  const antes = await s.h.json<Bus>("a", "/api/observation/bus"), malo = antes.problems.find((p) => p.status === "dead_letter")!; assert.ok(malo);
  assert.ok(antes.consumers.find((c) => c.consumer === "receipt-memory-v1")!.lag > 0); assert.equal(await cognitionWorkerReady(s.h.db, new Set([A])), false);
  s.memoria.memories.fromEvent = real; await lee(); assert.ok((await s.h.json<Bus>("a", "/api/observation/bus")).problems.length, "no se salta solo");
  assert.equal(await retryDeadLetter(s.h.db, B, "receipt-memory-v1", malo.eventId), false, "otra empresa no puede");
  assert.equal((await s.h.pedir("a", "/api/observation/bus/retry", { method: "POST", body: { consumer: "receipt-memory-v1", eventId: malo.eventId } })).status, 200);
  assert.match(await s.recuerda("a"), /consta la confirmación/); const luego = await s.h.json<Bus>("a", "/api/observation/bus"); assert.equal(luego.problems.length, 0); assert.equal(s.proveedor.llamadas("a").length, 1);
});
test("un envío en duda se aclara desde el botón de siempre, entero y una sola vez", async (t) => {
  const s = await escena(t), d = await s.pide("a"), ok = await s.aprueba("a", d); s.proveedor.modo("calla"); await s.trabaja("a", ok.taskId); s.proveedor.modo("confirma");
  const apunte = async () => (await s.h.json<{ actions: { id: string; status: string }[] }>("a", "/api/workspace")).actions.find((x) => x.id === d.reviewId);
  await s.h.db.recoverInterruptedActions(); // El repaso que la app hace sola cada poco.
  assert.equal((await apunte())?.status, "outcome_unknown", "es lo que hace salir el botón");
  const boton = (who: "a" | "b", outcome: string) => s.h.pedir(who, `/api/agent/actions/${d.reviewId}/reconcile`, { method: "POST", body: { outcome, note: "Lo he mirado en la tienda" } });
  assert.equal((await boton("b", "executed")).status, 404);
  assert.equal((await boton("a", "executed")).status, 200); assert.equal((await boton("a", "not_executed")).status, 409);
  const r = await s.recibo("a", ok.receiptId); assert.deepEqual([r.stage, r.reconciled?.by, (await apunte())?.status], ["reconciled_executed", s.h.ownerId, "succeeded"]);
  assert.match(await s.recuerda("a"), /sí se hizo/); await s.trabaja("a", ok.taskId); assert.equal(s.proveedor.llamadas("a").length, 1);
});
test("«Borrar y olvidar» quita el recuerdo de un pedido, y releer los avisos no lo trae de vuelta", async (t) => {
  const s = await escena(t), ok = await s.aprueba("a", await s.pide("a")); await s.trabaja("a", ok.taskId); const otro = await s.aprueba("b", await s.pide("b")); await s.trabaja("b", otro.taskId);
  assert.match(await s.recuerda("a"), /consta la confirmación/);
  await s.h.json("a", "/api/privacidad", { method: "PUT", body: { olvidar: true } }); await s.h.json("a", "/api/privacidad/olvidar-todo", { method: "POST", body: { seguro: true } });
  assert.doesNotMatch(await s.recuerda("a"), /Enviar el pedido/, "y la memoria de la empresa sigue andando");
  await s.h.db.rawQuery("UPDATE cognition_v2_cursors SET sequence=0 WHERE consumer='receipt-memory-v1'"); await s.h.db.rawQuery("DELETE FROM cognition_v2_inbox WHERE consumer='receipt-memory-v1'");
  assert.doesNotMatch(await s.recuerda("a"), /Enviar el pedido/, "tampoco al releer"); assert.match(await s.recuerda("b"), /consta la confirmación/, "lo de la otra empresa sigue");
  assert.equal((await s.recibo("a", ok.receiptId)).stage, "confirmed", "el trabajo no es un chat: su recibo sigue");
});
test("sin paquetes por empresa (modo antiguo), tampoco se ve ni se decide lo de otra", async (t) => {
  const s = await escena(t, { env: { TENANT_CAPABILITY_BUNDLES: "legacy" } }), d = await s.pide("a"); assert.equal(s.h.server.agent.capabilityMode, "legacy");
  assert.ok([403, 404].includes((await s.decide("b", d)).status)); const ok = await s.aprueba("a", d); await s.trabaja("a", ok.taskId);
  assert.equal((await s.h.pedir("b", `/api/operations/receipts/${ok.receiptId}`)).status, 404); assert.equal((await s.recibo("a", ok.receiptId)).stage, "confirmed"); assert.equal(s.proveedor.llamadas("b").length, 0);
});
