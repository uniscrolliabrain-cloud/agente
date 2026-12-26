import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import { agendaRoutes, founderBoard, ideaId, routinesBetween, type AgendaItem } from "../apps/server/src/agenda-routes.ts";
import { createStore } from "../apps/server/src/db.ts";
import { agendaIdOf } from "../apps/server/src/engine/agents/personas/sprint-proposals.ts";
import { readView } from "../apps/server/src/engine/views/catalog.ts";
import type { SOP } from "../packages/domain/src/sop.ts";

const sop = (id: string, value: string, active = true) => ({ id, name: id, active, trigger: { type: "cron", value } }) as unknown as SOP;
const ID = "11111111-1111-4111-8111-111111111111";
const draft = { id: ID, person: "marcos", title: "Llamar", date: "2026-12-22", time: "10:00", minutes: 30, category: "", priority: "alta", repeat: "no" };

test("rutinas: calendario del motor, sin continuas ni inactivas", () => {
  const from = Date.parse("2026-12-21T00:00:00Z"), to = from + 7 * 86_400_000;
  const out = routinesBetween("laia", [sop("resumen", "weekly:fri:18:00"), sop("cobros", "daily:10:00"), sop("cont", "every:5m"), sop("off", "daily:09:00", false), sop("rota", "daily:99:00")], from, to);
  assert.deepEqual(out.filter((r) => r.title === "resumen").map((r) => r.at), ["2026-12-25T18:00:00.000Z"]);
  assert.equal(out.length, 8);
});

test("agenda: crear, repetir envío, versión, hecha, pendientes de antes, aislamiento y borrado", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "agenda-"));
  const db = await createStore({ dataDir });
  t.after(async () => { await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const registry = {
    get: (_t: string, id: string) => (id === "agntia-laia" ? { persona: { id, metadata: { identityId: id } }, activation: { sopIds: [] } }
      : id === "laia" ? { persona: { id, metadata: {} }, activation: { sopIds: ["cobros"] } } : undefined),
    canStartWork: () => ({ allowed: true }),
  } as unknown as Parameters<typeof agendaRoutes>[1];
  const call = (owner: string, method: string, path: string, body?: unknown) => {
    const a = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
    a.use("*", (c, next) => { c.set("owner", owner); c.set("ctx", { tenantId: "agntia" }); return next(); });
    a.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 422));
    a.route("/a", agendaRoutes(db, registry));
    return a.request(`/a${path}`, { method, ...(body ? { body: JSON.stringify(body), headers: { "content-type": "application/json" } } : {}) });
  };
  const week = async (owner: string, q = "?desde=2026-12-21&hasta=2026-12-27") => (await (await call(owner, "GET", q)).json()) as { items: AgendaItem[]; routines: unknown[]; available: string[] };
  await db.put("ana", "sops", sop("cobros", "weekly:wed:10:00") as unknown as { id: string });

  assert.equal((await call("ana", "POST", "", draft)).status, 201);
  assert.equal((await call("ana", "POST", "", draft)).status, 200);
  for (const bad of [{ person: "otro" }, { time: "25:00" }, { title: " " }, { date: "2026-02-31" }, { done: ["x"] }])
    assert.equal((await call("ana", "POST", "", { ...draft, ...bad })).status, 422, JSON.stringify(bad));
  const first = await week("ana");
  assert.equal(first.items.length, 1);
  assert.equal(first.routines.length, 1);
  assert.deepEqual(first.available, { laia: "agntia-laia" });
  assert.equal((await week("juan")).items.length, 0);

  assert.equal((await week("ana", "?desde=2026-12-28&hasta=2027-01-03")).items.length, 1, "lo no hecho sigue visible");
  assert.equal((await call("ana", "PUT", `/${ID}/hecha`, { version: 1, date: "2026-12-22", done: true })).status, 200);
  assert.equal((await call("ana", "PATCH", `/${ID}`, { version: 1, title: "Tarde" })).status, 409);
  assert.equal((await week("ana", "?desde=2026-12-28&hasta=2027-01-03")).items.length, 0);
  const moved = await (await call("ana", "PATCH", `/${ID}`, { version: 2, time: "12:00" })).json() as AgendaItem;
  assert.deepEqual([moved.time, moved.title, moved.version, moved.done], ["12:00", "Llamar", 3, ["2026-12-22"]]);
  assert.equal((await call("ana", "GET", "?desde=2026-01-01&hasta=2026-12-31")).status, 422);
  assert.equal((await call("juan", "PATCH", `/${ID}`, { version: 3, title: "No" })).status, 404);
  assert.equal((await call("ana", "DELETE", `/${ID}`)).status, 200);
  assert.equal((await week("ana")).items.length, 0);
});

test("agenda propia: ideas preparadas, sin día, descripción del sprint y nada para los demás", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "agenda-yo-"));
  const db = await createStore({ dataDir });
  t.after(async () => { await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const registry = { get: () => undefined, canStartWork: () => ({ allowed: false }) } as unknown as Parameters<typeof agendaRoutes>[1];
  const call = (owner: string, method: string, path: string, body?: unknown) => {
    const a = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
    a.use("*", (c, next) => { c.set("owner", owner); c.set("ctx", { tenantId: "agntia" }); return next(); });
    a.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 422));
    a.route("/a", agendaRoutes(db, registry, async (s) => (s.owner === "ana" ? founderBoard(s.tenantId, ["no-existe", "clientes"]) : null)));
    return a.request(`/a${path}`, { method, ...(body ? { body: JSON.stringify(body), headers: { "content-type": "application/json" } } : {}) });
  };
  const week = async (owner: string) => (await (await call(owner, "GET", "?desde=2026-12-21&hasta=2026-12-27")).json()) as { items: (AgendaItem & { about?: string })[]; me?: { photo?: string; ideas: number } };
  const all = founderBoard("agntia", ["clientes"])!.ideas.length;
  assert.equal(founderBoard("../agntia", ["clientes"]), null);
  assert.equal(founderBoard("otra", ["clientes"]), null);
  assert.deepEqual((await week("ana")).me, { photo: "fundador", ideas: all });
  assert.equal((await week("juan")).me, undefined);
  assert.equal((await call("juan", "POST", "/ideas")).status, 404);
  assert.deepEqual(await (await call("ana", "POST", "/ideas")).json(), { created: all });
  assert.deepEqual(await (await call("ana", "POST", "/ideas")).json(), { created: 0 }, "repetir no duplica");
  const ideas = founderBoard("agntia", ["clientes"])!.ideas, of = (id: string) => ideaId("agntia", "ana", id), first = ideas.filter((i) => i.batch === 1);
  for (const i of ideas.filter((x) => x.batch > 1)) await db.remove("ana", "agenda-items", of(i.id));
  await db.remove("ana", "agenda-items", of(first[0]!.id));
  assert.equal((await week("ana")).me!.ideas, ideas.length - first.length, "con las de antes puestas, se ofrecen las nuevas");
  assert.deepEqual(await (await call("ana", "POST", "/ideas")).json(), { created: ideas.length - first.length }, "la borrada no vuelve");
  assert.equal((await db.get("ana", "agenda-items", of(first[0]!.id))), null);
  await call("ana", "DELETE", `/${of(ideas.at(-1)!.id)}`);
  assert.equal((await week("ana")).me!.ideas, 0, "borrar una nueva no la vuelve a ofrecer");
  const total = ideas.length - 2;
  const mine = await week("ana"), idea = mine.items[0]!;
  assert.equal(mine.me!.ideas, 0);
  assert.equal(mine.items.length, total);
  assert.ok(mine.items.every((i) => i.person === "yo" && i.date === "" && i.notes));
  assert.equal((await call("ana", "PUT", `/${idea.id}/hecha`, { version: 1, date: "", done: true })).status, 200);
  assert.equal((await week("ana")).items.length, total, "lo hecho sigue en el tablero");
  assert.equal((await call("ana", "PATCH", `/${idea.id}`, { version: 2, person: "marcos" })).status, 422, "un profesional necesita día");
  assert.equal((await call("ana", "PATCH", `/${idea.id}`, { version: 2, date: "2027-02-01", notes: "Con día" })).status, 200);
  assert.equal((await call("ana", "POST", "", { ...draft, date: "" })).status, 422);

  await db.put("ana", "professional-sprints", { id: "marcos", start: "2026-12-22", revision: "r", importedAt: "", sprints: [
    { id: "MAR-01-1", day: 1, time: "09:00", minutes: 60, title: "Buscar", objective: "Tres negocios elegidos.", sops: [], needs: [{ what: "La oferta", from: "Laia" }], produces: ["Lista corta"], handoffs: [], missing: "" }] } as unknown as { id: string });
  const id = agendaIdOf("agntia", "MAR-01-1");
  assert.equal((await call("ana", "POST", "", { ...draft, id, title: "Buscar" })).status, 201);
  assert.equal((await week("ana")).items.find((i) => i.id === id)!.about, "Tres negocios elegidos.\nNecesita: La oferta, de Laia.\nEntrega: Lista corta.");
  const view = await readView(db, { tenantId: "agntia", owner: "ana" }, async () => true, "agenda", { dia: "2026-12-22" }, { now: new Date("2026-12-22T08:00:00") });
  assert.doesNotMatch(JSON.stringify(view), /Chat maestro/, "una idea sin día no es una cita");
});
