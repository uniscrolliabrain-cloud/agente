// CHATS_SEMANALES_V1 - una vez, el lunes en la hora de cada uno, sin lo hablado; y quien dice que no, no recibe más.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PersonAlertHandler } from "../apps/server/src/alerts/service.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { Semanal } from "../apps/server/src/semanal.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

test("el correo semanal: a su hora, una vez, sin copiar nada, y con baja de un toque", async (t) => {
  const root = await createStore(); t.after(() => root.close());
  const db = new TenantScopedStore(root, async () => "A"), who = { id: "alba", tenantId: "A", nombre: "Alba Ruiz", correo: "alba@example.com" };
  const inside = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId: "A", actorId: "alba" }, fn);
  let now = Date.parse("2027-01-04T08:30:00Z"); const sent: { to: string; text: string; html: string }[] = []; let fails = false;
  const semanal = new Semanal({ db, url: "https://app.example", ahora: () => now, quienes: async () => [who], firma: (m) => `f${m.length}`, vale: (m, f) => f === `f${m.length}`, envia: async (m) => { if (fails) throw new Error("no se sabe"); sent.push(m); return { id: "1" }; } });
  assert.equal(await semanal.tick(), 0, "en Canarias aún son las ocho y media");
  now += 3_600_000; assert.equal(await semanal.tick(), 0, "sin chats no hay correo");
  await inside(() => db.put("alba", "threads", { id: "t", title: "Mi divorcio", agent: "marcos", createdAt: "", updatedAt: new Date(now - 1000).toISOString(), messageCount: 3 }));
  assert.equal(await semanal.tick(), 1); assert.equal(await semanal.tick(), 0, "una vez por semana");
  assert.match(sent[0]!.text, /Marcos: una conversación/); assert.doesNotMatch(sent[0]!.text + sent[0]!.html, /divorcio/);
  now += 7 * 86_400_000; await inside(() => db.put("alba", "threads", { id: "t", title: "x", createdAt: "", updatedAt: new Date(now - 1000).toISOString(), messageCount: 3 }));
  fails = true; await semanal.tick(); fails = false; assert.equal(await semanal.tick(), 0, "si no se sabe si salió, no se repite");
  const app = semanal.bajaRoutes(), path = new URL(semanal.baja(who)); const link = `/baja${path.search}`;
  assert.equal((await app.request(`/baja?e=A&p=alba&f=mala`)).status, 404);
  assert.equal((await app.request(link)).status, 200); now += 7 * 86_400_000; await inside(() => db.put("alba", "threads", { id: "t", title: "x", createdAt: "", updatedAt: new Date(now - 1000).toISOString(), messageCount: 3 }));
  assert.equal(await semanal.tick(), 1, "abrir el enlace no da de baja");
  assert.match(await (await app.request(link, { method: "POST" })).text(), /Hecho/);
  now += 7 * 86_400_000; await inside(() => db.put("alba", "threads", { id: "t", title: "x", createdAt: "", updatedAt: new Date(now - 1000).toISOString(), messageCount: 3 })); assert.equal(await semanal.tick(), 0);
});
test("una alarma del sistema le llega a una persona", async () => {
  const got: string[] = []; await new PersonAlertHandler(async () => [{ id: "a" }], async (p, title, body) => { got.push(`${p.id}: ${title}. ${body}`); }).fire({ id: "x", description: "La cola está parada", severity: "critical", firedAt: "2026-12-28T10:00:00Z" } as never);
  assert.deepEqual(got, ["a: Aviso del sistema. La cola está parada"]);
});
