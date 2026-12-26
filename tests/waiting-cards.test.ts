// VISTAS_CHAT_V4 - lo que se prepara para la espera sale de los registros, se justifica y lo ordena Slow sin escribirlo.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { Hono } from "hono";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AGENDA_KIND } from "../apps/server/src/engine/agents/personas/professional-brief.ts";
import { SPRINTS_KIND } from "../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { agendaIdOf } from "../apps/server/src/engine/agents/personas/sprint-proposals.ts";
import { WAITING_KIND, currentCards, openWaiting, prepareWaitingCards, stillTrue, waitingCards, waitingOrder } from "../apps/server/src/engine/views/waiting-cards.ts";
import { chatViewsRoutes } from "../apps/server/src/routes/chat-views.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";

process.env.SPRINTS_RUNTIME = "todos"; // SPRINTS_ARCHIVADOS_V1 - aquí se prueban encendidos.

const now = new Date("2026-12-25T08:30:00"), ago = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();
const ana = { tenantId: "empresa-a", owner: "ana" }, luis = { tenantId: "empresa-a", owner: "luis" }, ajena = { tenantId: "empresa-b", owner: "ana" };
const members = async (s: { owner: string; tenantId: string }) => s.tenantId === "empresa-a";

async function company(t: TestContext) {
  const dir = await mkdtemp(join(tmpdir(), "espera-")), base = await createStore({ dataDir: dir });
  t.after(async () => { await base.close(); await rm(dir, { recursive: true, force: true }); });
  const db = new TenantScopedStore(base, async () => currentTenantScope()?.tenantId ?? "empresa-a");
  const within = <T>(work: () => Promise<T>, s = ana) => runInTenantScope({ tenantId: s.tenantId, actorId: s.owner }, work);
  const item = (ref: string, person: string, time: string, title: string, more = {}) => ({ id: agendaIdOf("empresa-a", ref), person, title, date: "2026-12-25", time, minutes: 50, category: "Sprint", priority: "media", repeat: "no", done: [] as string[], ...more });
  const task = (id: string, status: string, title: string, updatedAt: string, more = {}) => ({ id, title, status, prompt: "", kind: "agent", createdAt: updatedAt, updatedAt, ...more });
  const sprint = (id: string, needs: { what: string; from: string }[]) => ({ id, day: 1, time: "09:00", minutes: 50, title: id, objective: "", sops: [], needs, produces: [], handoffs: [], missing: "" });
  await within(async () => {
    for (const i of [item("M-01-1", "marcos", "08:00", "Elegir zonas"), item("M-01-2", "marcos", "09:00", "Recuperar empresas"), item("A-01-1", "ana-publicista", "10:00", "Escribir la propuesta")]) await db.put("ana", AGENDA_KIND, i);
    await db.put("ana", SPRINTS_KIND, { id: "marcos", start: "2026-12-25", revision: "r", importedAt: "", sprints: [sprint("M-01-2", [{ what: "la propuesta", from: "Ana, A-01-1" }])] });
    for (const x of [task("t1", "waiting_input", "Informe", ago(1), { question: "¿Desde cuándo?", assignedTo: "agntia-pedro" }), task("t2", "succeeded", "Calendario", ago(0.1), { assignedTo: "agntia-carla" }), task("t3", "succeeded", "Viejo", ago(5)), task("t4", "running", "Mapa", ago(0))])
      await db.put("ana", "tasks", x);
    for (const [id, d] of [["l1", 30], ["l2", 2]] as const) await db.put("ana", "leads", { id, tenantId: "empresa-a", name: `Cliente ${id}`, address: "Adeje", notes: "", acceptedAt: ago(d), updatedAt: ago(d) });
  });
  return { db, within, item };
}

test("las candidatas salen de registros reales, sin modelo, y dicen cuál las justifica", { timeout: 60000 }, async (t) => {
  const { db, within } = await company(t);
  const cards = await within(() => currentCards(db, ana, now));
  assert.deepEqual(cards.map((c) => [c.kind, c.lead, c.title]), [
    ["aprobar", "Falta un dato tuyo", "Informe"], ["terminado", "Trabajo terminado", "Calendario"],
    ["sprint", "Lo siguiente de Marcos", "Recuperar empresas"], ["sprint", "Lo siguiente de Ana", "Escribir la propuesta"],
    ["entrega", "Marcos cuenta con Ana", "la propuesta"], ["cliente", "Cliente sin movimiento", "Cliente l1"]]);
  assert.deepEqual(cards.map((c) => c.detail), ["¿Desde cuándo?", cards[1]!.detail, "Hoy a las 09:00", "Hoy a las 10:00", "Para «Recuperar empresas», hoy a las 09:00", "Desde hace 30 días"]);
  assert.ok(cards.every((c) => c.source.id && c.source.kind && c.version));
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
});

test("solo se escribe si algo cambia, y cada persona ve las suyas", { timeout: 60000 }, async (t) => {
  const { db, within } = await company(t);
  const saved = () => within(() => db.get<{ id: string; at: string }>("ana", WAITING_KIND, "candidatas"));
  await prepareWaitingCards(db, ana, now); const first = await saved();
  await prepareWaitingCards(db, ana, new Date(now.getTime() + 60_000)); assert.deepEqual(await saved(), first);
  await within(() => db.remove("ana", "tasks", "t1")); await prepareWaitingCards(db, ana, now);
  assert.notDeepEqual(await saved(), first);
  assert.equal((await waitingCards(db, ana)).some((c) => c.title === "Informe"), false);
  assert.deepEqual(await waitingCards(db, luis), []);
  assert.deepEqual(await waitingCards(db, ajena), []);
});

test("Slow solo ordena identificadores de la lista; lo demás se ignora", { timeout: 60000 }, async (t) => {
  const { db } = await company(t);
  await prepareWaitingCards(db, ana, now);
  const order = waitingOrder(db), offered = await order.offer(ana), before = await waitingCards(db, ana);
  assert.ok(offered.length > 1 && offered.every((o) => Object.keys(o).join() === "id,about"));
  for (const raw of [undefined, "x", {}, [], ["inventado", 3, { id: offered[0]!.id }]]) { await order.choose(ana, raw); assert.deepEqual(await waitingCards(db, ana), before); }
  await order.choose(ana, [offered[3]!.id, "inventado", offered[1]!.id, offered[3]!.id]);
  const after = await waitingCards(db, ana);
  assert.deepEqual(after.slice(0, 2).map((c) => c.id), [offered[3]!.id, offered[1]!.id]);
  assert.deepEqual([...after].sort((a, b) => a.id.localeCompare(b.id)), [...before].sort((a, b) => a.id.localeCompare(b.id)), "no cambia ni un texto");
});

test("justo antes de enseñarla se comprueba: lo que cambió, ya pasó o no se puede ver no sale", { timeout: 60000 }, async (t) => {
  const { db, within, item } = await company(t);
  await prepareWaitingCards(db, ana, now);
  const sprint = (await waitingCards(db, ana)).find((c) => c.title === "Recuperar empresas")!, check = (who = ana, at = now, may = members) => stillTrue(db, who, may, sprint.id, sprint.version, at);
  assert.deepEqual(await check(), sprint);
  assert.equal(await check(ana, new Date("2026-12-25T09:01:00")), null, "ya ha empezado");
  assert.equal(await check(luis), null); assert.equal(await check(ajena), null);
  assert.equal(await check(ana, now, async () => false), null, "sin permiso");
  await within(() => db.put("ana", AGENDA_KIND, item("M-01-2", "marcos", "11:00", "Recuperar empresas")));
  assert.equal(await check(), null, "la hora ha cambiado");
  await within(() => db.put("ana", AGENDA_KIND, item("M-01-2", "marcos", "09:00", "Recuperar empresas", { done: ["2026-12-25"] })));
  assert.equal(await check(), null, "ya está hecho");
  const client = (await waitingCards(db, ana)).find((c) => c.kind === "aprobar")!;
  const open = await openWaiting(db, ana, members, client.id, client.version);
  assert.equal(open?.envelope.spec.kind, "board"); assert.equal(open?.empty, null);
  assert.equal(await openWaiting(db, ana, members, client.id, "otra"), null);
});

test("el orden viaja en el trabajo que Slow ya hacía y no toca su nota", { timeout: 60000 }, async (t) => {
  const { installCognitionV2, CognitiveProjectionStore, DurableEventSink } = await import("../apps/server/src/engine/cognition/v2/storage.ts");
  const { ContextServingFacade } = await import("../apps/server/src/engine/cognition/v2/context.ts");
  const { SlowCognitionQueue } = await import("../apps/server/src/engine/cognition/v2/slow.ts");
  const { persistentKernel } = await import("./fixtures/cognition-v2/kernel.ts"), { record } = await import("./fixtures/cognition-v2/record.ts");
  const db = await createStore(); t.after(() => db.close());
  await installCognitionV2(db); const store = new CognitiveProjectionStore(db); await store.apply(record(), "1");
  let calls = 0; const chosen: unknown[] = [], seen: unknown[] = [];
  const queue = new SlowCognitionQueue(db, new DurableEventSink(db, db, new Set(["A"])), new ContextServingFacade(store, { authorize: async () => true }),
    { infer: async (input) => { calls++; seen.push(input.waiting); return { title: "Nota", body: "Cuerpo", epistemic: "hypothesis", evidence: input.evidence, waiting: ["b", "a"] }; } });
  const kernel = persistentKernel(db);
  queue.capture = (i, input) => kernel.captureAsyncResult({ tenantId: i.tenantId, owner: i.owner, actorId: i.actorId, role: "system", requestId: input.operationId }, input);
  const list = [{ id: "a", about: "uno" }, { id: "b", about: "dos" }];
  queue.waiting = { offer: async () => list, choose: async (scope, raw) => { chosen.push([scope, raw]); } };
  const identity = { tenantId: "A", actorId: "alice", owner: "alice", policyRevision: "1", purpose: "chat" as const }, evidence = [{ tenantId: "A", kind: "card" as const, id: "card-1", revision: 1 }];
  const run = async (key: string) => { const { id } = await queue.enqueue({ identity, prompt: "Analizar", evidence }, key); await queue.tick("A");
    return (await db.rawQuery<{ state: string; output: object }>("SELECT state,output FROM cognition_v2_slow_jobs WHERE id=$1", [id]))[0]!; };
  const job = await run("uno");
  assert.equal(job.state, "completed"); assert.equal("waiting" in job.output, false);
  assert.deepEqual([calls, seen, chosen], [1, [list], [[{ tenantId: "A", owner: "alice" }, ["b", "a"]]]]);
  queue.waiting = { offer: async () => { throw Error("sin lista"); }, choose: async () => { throw Error("no se guarda"); } };
  assert.equal((await run("dos")).state, "completed", "si falla, la nota sigue adelante");
  assert.equal(calls, 2);
});

test("viaja al abrir la conversación, sin datos de más, y se comprueba con una lectura", { timeout: 60000 }, async (t) => {
  const { db, within } = await company(t);
  await prepareWaitingCards(db, ana);
  const as = (who: typeof ana, may = members) => new Hono().use("*", async (c, next) => { c.set("owner" as never, who.owner as never); c.set("ctx" as never, { tenantId: who.tenantId } as never); await next(); }).route("/", chatViewsRoutes(db, may) as never);
  const get = async (path: string, who = ana, may = members) => { const r = await as(who, may).request(path); return { status: r.status, body: r.ok ? await r.json() as Record<string, any> : {}, cache: r.headers.get("cache-control") }; };
  const opened = await get("/?conversacion=c1"), [first] = opened.body.waiting;
  assert.deepEqual([opened.body.views, Object.keys(first).sort(), opened.cache], [[], ["detail", "id", "lead", "people", "title", "version", "yours"], "no-store"]);
  assert.deepEqual((await get("/?conversacion=c1", luis)).body.waiting, []);
  assert.deepEqual((await get("/?conversacion=c1", ana, async () => false)).body.waiting, []);
  const path = `/espera/${first.id}`;
  assert.deepEqual((await get(`${path}?version=${first.version}`)).body, { vigente: true });
  assert.equal((await get(`${path}/vista?version=${first.version}`)).body.view.envelope.spec.kind, "board");
  for (const [p, who, may] of [[`${path}?version=otra`, ana, members], [path, ana, members], [`${path}?version=${first.version}`, luis, members], [`${path}?version=${first.version}`, ana, async () => false]] as const)
    assert.deepEqual((await get(p, who, may)).body, { vigente: false });
  await within(() => db.remove("ana", "tasks", "t1"));
  assert.deepEqual((await get(`${path}?version=${first.version}`)).body, { vigente: false });
  assert.equal((await get(`${path}/vista?version=${first.version}`)).status >= 400, true);
});
