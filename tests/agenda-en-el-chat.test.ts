// AGENDA_EN_EL_CHAT_V1 - se pide, se hace una vez, se recuerda con su nombre y nunca despierta a nadie.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agendaToolset } from "../apps/server/src/agenda-tools.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { receiptMemoryKinds, toldAs } from "../apps/server/src/engine/cognition/v2/receipt-kinds.ts";
import type { SystemEvent } from "../apps/server/src/engine/events/types.ts";
import { AgentService } from "../apps/server/src/engine/service.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

test("la agenda se lleva hablando", async (t) => {
  const root = await createStore(); t.after(() => root.close());
  const db = new TenantScopedStore(root, async () => "A"), scope = { tenantId: "A", actorId: "alba" }, told: string[] = [];
  const set = (await agendaToolset(db, scope, "alba", new AbortController().signal, async (h) => { told.push(`${h.agente} ${h.que}`); }, "agntia-antonio"))!;
  const call = (name: string, args: unknown) => set.tools.find((x) => x.name === name)!.execute(args as never) as Promise<Record<string, any>>;
  assert.match((await call("agenda_apuntar", { que: "Llamar a Bruma", dia: "2027-01-04" })).error, /hora/); assert.equal(told.length, 0);
  const one = await call("agenda_apuntar", { que: "Llamar a Bruma", dia: "2027-01-04", hora: "10:00" });
  assert.ok((await call("agenda_apuntar", { que: "Llamar a Bruma", dia: "2027-01-04", hora: "10:00" })).ya_estaba, "dos veces lo mismo es una vez");
  await call("agenda_cambiar", { id: one.apuntado.id, dia: "2027-01-05" }); await call("agenda_cambiar", { id: one.apuntado.id, hecha: true });
  assert.deepEqual((await call("agenda_ver", { desde: "2027-01-04", hasta: "2027-01-06" })).agenda.map((x: any) => [x.que, x.dia, x.hecha]), [["Llamar a Bruma", "2027-01-05", true]]);
  assert.deepEqual(told, ["Antonio apuntó «Llamar a Bruma» para el 2027-01-04 a las 10:00", "Antonio cambió «Llamar a Bruma»: 2027-01-05 a las 10:00", "Antonio dio por hecho «Llamar a Bruma»"]);
  const saved = await runInTenantScope(scope, () => db.list<any>("alba", "agenda-items")); assert.ok(saved.every((x) => !x.despierta));
  const event = { id: "e", type: "agent.did", owner: "alba", tenantId: "A", emittedAt: "2027-01-04T10:00:00Z", source: { kind: "system", id: "apps" }, payload: { app: "Agenda", agente: "Antonio", que: "apuntó «Llamar a Bruma»" } } as unknown as SystemEvent;
  assert.deepEqual(receiptMemoryKinds(event), ["episodic"]); assert.equal(toldAs(event)!.said, "Antonio apuntó «Llamar a Bruma» (Agenda) el 2027-01-04.");
});
test("el límite de uso cuenta de un mensaje al siguiente", async (t) => {
  const root = await createStore(); t.after(() => root.close());
  const check = (AgentService.prototype as any).checkTenantRateLimit, me = { useLimits: new Map() };
  assert.equal((await check.call(me, "alba", "chat", 2)).allowed, true); assert.equal((await check.call(me, "alba", "chat", 2)).allowed, true);
  assert.equal((await check.call(me, "alba", "chat", 2)).allowed, false);
});
