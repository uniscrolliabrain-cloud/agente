// VISTAS_CHAT_V1 - el agente elige qué enseñar; el servidor trae los datos con los permisos de ese momento.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { availableViews, parseFilters, readView } from "../apps/server/src/engine/views/catalog.ts";
import { CHAT_VIEWS_KIND, viewToolset, viewsOf } from "../apps/server/src/engine/views/chat-views.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";

const now = new Date("2026-12-25T10:00:00");
const ana = { tenantId: "empresa-a", owner: "ana" }, luis = { tenantId: "empresa-a", owner: "luis" }, ajena = { tenantId: "empresa-b", owner: "ana" };
const members = async (s: { tenantId: string; owner: string }) => s.owner === "ana" || s.owner === "luis";

async function company(t: TestContext) {
  const dir = await mkdtemp(join(tmpdir(), "vistas-")), base = await createStore({ dataDir: dir });
  t.after(async () => { await base.close(); await rm(dir, { recursive: true, force: true }); });
  const db = new TenantScopedStore(base, async () => currentTenantScope()?.tenantId ?? "empresa-a");
  const within = <T>(work: () => Promise<T>, s = ana) => runInTenantScope({ tenantId: s.tenantId, actorId: s.owner }, work);
  const item = (id: string, person: string, date: string, time: string, title: string, more = {}) => ({ id, person, title, date, time, minutes: 50, category: "Sprint", priority: "media", repeat: "no", done: [] as string[], version: 1, ...more });
  const task = (id: string, status: string, title: string, updatedAt: string, more = {}) => ({ id, title, status, prompt: "", kind: "agent", createdAt: updatedAt, updatedAt, ...more });
  await within(async () => {
    for (const i of [item("1", "marcos", "2026-12-25", "09:00", "Recuperar empresas"), item("2", "marcos", "2026-12-25", "08:00", "Elegir zonas", { done: ["2026-12-25"] }),
      item("3", "carla", "2026-12-25", "08:30", "Escuchar"), item("4", "carla", "2026-12-28", "10:00", "Calendario")]) await db.put("ana", AGENDA_KIND, i);
    for (const x of [task("t1", "succeeded", "Informe", "2026-12-25T08:00:00.000Z", { assignedTo: "agntia-marcos" }), task("t2", "waiting_input", "Propuesta", "2026-12-24T08:00:00.000Z", { question: "¿Qué precio?" }),
      task("t3", "running", "Mapa", "2026-11-01T08:00:00.000Z"), task("t4", "estado-nuevo", "Rara", "2026-12-25T08:00:00.000Z")]) await db.put("ana", "tasks", x);
  });
  const lead = (id: string, name: string, updatedAt: string) => ({ id, tenantId: "empresa-a", name, address: "Adeje", phone: "600", acceptedAt: updatedAt, updatedAt, notes: "" });
  const addLeads = () => within(async () => { for (const l of [lead("l1", "Café Águila", "2026-11-01T10:00:00.000Z"), lead("l2", "Bar Sol", "2026-12-24T10:00:00.000Z"), lead("l3", "Bar Luna", "2026-12-20T10:00:00.000Z")]) await db.put("ana", "leads", l); });
  return { db, within, addLeads };
}

test("cada vista trae datos reales, dice de cuándo son y se calla lo que no sabe", { timeout: 60000 }, async (t) => {
  const { db, addLeads } = await company(t);
  const read = (view: string, filters: unknown = {}, who = ana) => readView(db, who, members, view, filters, { now });
  assert.deepEqual((await availableViews(db, ana, now)).map((v) => v.id), ["trabajos", "agenda", "dia_en_cifras"], "sin clientes guardados, esa vista no se ofrece");
  await addLeads();
  assert.equal((await availableViews(db, ana, now)).length, 5);

  const marcos = await read("agenda", { profesional: "marcos" });
  assert.equal(marcos.envelope.spec.kind, "queue");
  assert.deepEqual(marcos.envelope.spec.kind === "queue" && marcos.envelope.spec.items.map((i) => [i.title, i.subtitle, i.status]), [["Elegir zonas", "08:00", "done"], ["Recuperar empresas", "09:00", "pending"]]);
  assert.deepEqual([marcos.envelope.tenantId, marcos.envelope.generatedAt, marcos.envelope.freshness.stale, marcos.envelope.provenance[0]!.label, marcos.envelope.permissions.canAct], ["empresa-a", now.toISOString(), false, "Agenda del equipo", []]);
  const team = (await read("agenda", { dias: 4 })).envelope.spec;
  assert.equal(team.kind === "queue" && team.items.length, 4);

  const board = (await read("trabajos")).envelope.spec;
  assert.ok(board.kind === "board");
  assert.deepEqual(board.columns.map((c) => c.id), ["te_esperan", "en_marcha", "terminados"]);
  assert.deepEqual(board.cards.map((c) => [c.title, c.subtitle]), [["Propuesta", "¿Qué precio?"], ["Mapa", undefined], ["Informe", "Marcos"]], "un estado desconocido no se da por terminado");
  assert.equal((await read("trabajos", { ultimos_dias: 7 })).envelope.spec.kind === "board" && ((await read("trabajos", { ultimos_dias: 7 })).envelope.spec as typeof board).cards.length, 2);

  const parados = await read("clientes", { sin_movimiento_dias: 4 });
  assert.deepEqual(parados.envelope.spec.kind === "table" && parados.envelope.spec.rows.map((r) => r.nombre), ["Café Águila", "Bar Luna"]);
  assert.equal((await read("cliente", { nombre: "cafe aguila" })).envelope.spec.title, "Café Águila");
  await assert.rejects(read("cliente", { nombre: "bar" }), /Bar Sol, Bar Luna|Bar Luna, Bar Sol/, "si hay dudas, pregunta");
  const day = (await read("dia_en_cifras")).envelope.spec;
  assert.deepEqual(day.kind === "dashboard" && day.kpis.map((k) => k.value), [3, 1, 1, 1, 1, 3]);
});

test("otra persona u otra empresa no obtiene nada y un filtro inventado se rechaza", { timeout: 60000 }, async (t) => {
  const { db, addLeads } = await company(t);
  await addLeads();
  const read = (view: string, filters: unknown, who = ana, allow = members) => readView(db, who, allow, view, filters, { now });
  assert.match((await read("agenda", {}, luis)).empty!, /nada previsto/);
  assert.match((await read("trabajos", {}, luis)).empty!, /Todavía no hay trabajos/);
  for (const view of ["agenda", "trabajos", "clientes"]) assert.ok((await read(view, {}, ajena)).empty, `${view} de otra empresa está vacía`);
  await assert.rejects(read("agenda", {}, ana, async () => false), /No tienes acceso/);
  for (const [view, filters] of [["agenda", { columna: "x" }], ["agenda", { dias: 90 }], ["agenda", { profesional: "gustavo" }], ["cliente", {}], ["dia_en_cifras", { sql: "1" }]] as const)
    assert.throws(() => parseFilters(view, filters), /Filtro no válido/);
  assert.throws(() => parseFilters("facturas", {}), /no existe/);
  assert.throws(() => parseFilters("constructor", {}), /no existe/);
  assert.deepEqual(parseFilters("agenda", { profesional: "marcos", dia: null, dias: undefined }).filters, { profesional: "marcos" });
  assert.equal((await read("agenda", { profesional: "marcos", dia: "2026-12-24" })).empty, "No hay nada previsto para Marcos el jueves, 24 de diciembre. Lo siguiente es hoy.");
});

test("enseñar guarda la petición, no los datos: al reabrir salen los de ahora", { timeout: 60000 }, async (t) => {
  const { db, within } = await company(t);
  const signal = new AbortController().signal, turn = { threadId: "t1", messageId: "m1", personaId: "agntia-marcos" };
  const tools = async (more = {}, who = ana, allow = members) => (await viewToolset(db, who, allow, { ...turn, ...more }, signal))!;
  const show = async (args: unknown, more = {}, who = ana, allow = members) => (await tools(more, who, allow)).tools[0]!.execute(args) as Promise<Record<string, unknown>>;
  const seen = (threadId = "t1", who = ana, allow = members) => within(() => viewsOf(db, who, allow, threadId), who);

  assert.doesNotMatch((await tools()).tools[0]!.description, /clientes:/, "no ofrece lo que no tiene datos");
  assert.equal((await show({ vista: "trabajos", filtros: { estado: "en_marcha" } })).mostrada, true);
  const said = await show({ vista: "agenda", filtros: { profesional: "marcos", dia: "2026-12-25" } });
  assert.equal(said.mostrada, true);
  assert.match(JSON.stringify(said.resumen), /2 citas previstas.*Elegir zonas/);
  assert.equal((await seen()).length, 1, "una por respuesta: vale la última");
  const [saved] = await within(() => db.list<Record<string, unknown>>("ana", CHAT_VIEWS_KIND));
  assert.deepEqual([saved!.view, saved!.filters, saved!.messageId], ["agenda", { profesional: "marcos", dia: "2026-12-25" }, "m1"]);
  assert.doesNotMatch(JSON.stringify(saved), /Elegir zonas/, "no se guardan los datos");

  await within(async () => { const i = (await db.get<Record<string, unknown> & { id: string }>("ana", AGENDA_KIND, "2"))!; await db.put("ana", AGENDA_KIND, { ...i, title: "Zonas nuevas" }); });
  const [served] = await seen();
  assert.equal(served!.envelope.spec.kind === "queue" && served!.envelope.spec.items[0]!.title, "Zonas nuevas");
  assert.deepEqual([await seen("t2"), await seen("t1", luis), await seen("t1", ajena), await seen("t1", ana, async () => false)], [[], [], [], []]);

  await within(async () => { await db.put("ana", CHAT_VIEWS_KIND, { ...saved!, id: "rota", view: "ya-no-existe" } as never); for (const id of ["1", "2"]) await db.remove("ana", AGENDA_KIND, id); });
  const after = await seen();
  assert.equal(after.length, 1, "una vista que ya no existe no rompe el chat");
  assert.match(after[0]!.empty!, /nada previsto/);

  for (const args of [{ vista: "facturas" }, { vista: "agenda", filtros: { columnas: ["x"] } }, { vista: "agenda", datos: [1] }, {}]) assert.ok((await show(args, { messageId: "m2" })).error);
  assert.deepEqual(await show({ vista: "agenda", filtros: { dia: "2020-01-01", profesional: "juan" } }, { messageId: "m2" }), { mostrada: false, di: "No hay nada previsto para Juan el miércoles, 1 de enero." });
  assert.match(String((await show({ vista: "agenda" }, { messageId: "m2" }, ana, async () => false)).error), /No tienes acceso/);
  assert.equal((await seen()).length, 1, "lo que falla o no tiene datos no deja tarjeta");
  assert.equal(await viewToolset(db, ana, members, { ...turn, personaId: "ajena" }, signal), null);
});
