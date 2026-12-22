// Encargos con almacén real (PGlite). Solo se simulan Slow y la identidad.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../../apps/server/src/db.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import type { HumanMessage, TransversalDelivery } from "../../../packages/domain/src/transversal.ts";
import { ErrandStorage, TransversalErrandService, ensureSchema, type ErrandDependencies } from "../../../apps/server/src/engine/transversal/errands/index.ts";

const identity: CognitiveIdentity = { tenantId: "company-a", actorId: "founder", owner: "founder", policyRevision: "p1", purpose: "chat" };
const ana = { kind: "persona" as const, personaId: "ana" }, juan = { kind: "human" as const, actorId: "juan" };
const input = { threadId: "thread-1", originRunId: "run-1", from: { kind: "persona" as const, personaId: "laia" }, assignee: ana, instruction: "Prepara la campaña", bridge: null };
const candidate = (ref: typeof ana | typeof juan) => ({ ref, display: { displayName: "X", role: "", initials: "X", avatarUrl: null }, matchedBy: "id" as const, score: 1 });

async function fixture(work: (f: { service: TransversalErrandService; deps: ErrandDependencies; delivered: TransversalDelivery[]; queued: string[]; sent: string[]; at: (ms: number) => void }) => Promise<void>) {
  const db = await createStore(); let now = Date.parse("2026-12-16T12:00:00Z");
  const delivered: TransversalDelivery[] = [], queued: string[] = [], sent: string[] = [];
  try {
    await ensureSchema(db);
    const deps: ErrandDependencies = {
      storage: new ErrandStorage(db), clock: { now: () => new Date(now++), id: p => p },
      directory: { list: async () => [candidate(ana), candidate(juan)] },
      humans: { send: async (who, m) => { if (!sent.includes(m.idempotencyKey)) sent.push(m.idempotencyKey);
        return { messageId: "m1", idempotencyKey: m.idempotencyKey, tenantId: who.tenantId, conversationId: "c", fromActorId: who.actorId, toActorId: m.toActorId, text: m.text, draftedBy: null, createdAt: new Date(now).toISOString(), deliveredAt: null, readAt: null } satisfies HumanMessage; } },
      deliveries: { record: async (_i, d) => { if (!delivered.some(x => x.deliveryId === d.deliveryId)) delivered.push(d); return d; } },
      events: { emit: async () => {} }, slow: { enqueue: async (_job, key) => { if (!queued.includes(key)) queued.push(key); return { id: key, state: "queued" }; } },
      identityFor: async () => identity, asHuman: (_i, fn) => fn(),
      origin: async () => ({ state: "completed", origin: { threadId: "thread-1", runId: "run-1", inputEventId: "human:1" } }),
      brief: async () => ({ prompt: "p", evidence: [{ tenantId: "company-a", kind: "event", id: "human:1", revision: 1 }] }),
      job: async (_i, id) => ({ id, state: "completed", result: { title: "Campaña", body: "Texto de la campaña", proposals: 0 } }),
    };
    await work({ service: new TransversalErrandService(deps), deps, delivered, queued, sent, at: ms => { now = ms; } });
  } finally { await db.close(); }
}

test("un encargo a Ana nace registrado, no hecho, y conserva quién lo pidió", () => fixture(async ({ service }) => {
  const errand = await service.propose(identity, input);
  assert.equal(errand.state, "proposed"); assert.equal(errand.requestedBy, "founder");
  assert.deepEqual(errand.deliverTo, { actorId: "founder", threadId: "thread-1" });
  assert.deepEqual(await service.read(identity, errand.errandId), errand);
}));
test("pedirlo dos veces en el mismo turno es un solo encargo", () => fixture(async ({ service }) => {
  assert.equal((await service.propose(identity, input)).errandId, (await service.propose(identity, input)).errandId);
  assert.equal((await service.listForThread(identity, "thread-1")).length, 1);
}));
test("otra empresa u otra persona no lo ven", () => fixture(async ({ service }) => {
  const errand = await service.propose(identity, input);
  for (const other of [{ ...identity, tenantId: "company-b" }, { ...identity, actorId: "eva", owner: "eva" }]) {
    assert.equal(await service.read(other, errand.errandId), null);
    assert.deepEqual(await service.listForThread(other, "thread-1"), []);
  }
}));
test("avanza hasta terminar, entrega una sola vez y cada paso se puede repetir", () => fixture(async ({ service, delivered, queued }) => {
  const errand = await service.propose(identity, input);
  await service.advance("company-a"); assert.equal((await service.read(identity, errand.errandId))?.state, "accepted"); assert.equal(queued.length, 1);
  await service.advance("company-a"); await service.advance("company-a");
  const done = await service.read(identity, errand.errandId);
  assert.equal(done?.state, "completed"); assert.ok(done?.receiptId);
  assert.equal(delivered.length, 1); assert.match(delivered[0]!.summary, /Texto de la campaña/);
  assert.equal(delivered[0]!.effectState, "not_applicable", "un texto redactado no es un efecto confirmado");
}));
test("no empieza hasta que el turno que lo pidió tiene recibo", () => fixture(async ({ service, deps, queued }) => {
  deps.origin = async () => ({ state: "pending" });
  const errand = await service.propose(identity, input);
  await service.advance("company-a");
  assert.equal((await service.read(identity, errand.errandId))?.state, "proposed"); assert.equal(queued.length, 0);
}));
test("un turno fallido o abandonado cierra el encargo y lo dice", () => fixture(async ({ service, deps, delivered, at }) => {
  deps.origin = async () => ({ state: "pending" });
  const errand = await service.propose(identity, input);
  at(Date.parse("2026-12-16T13:00:00Z")); await service.advance("company-a");
  assert.equal((await service.read(identity, errand.errandId))?.state, "failed"); assert.equal(delivered[0]?.effectState, "failed");
}));
test("un reinicio justo después de encolar no pierde el encargo aunque haya conocimiento más nuevo", () => fixture(async ({ service, deps, delivered }) => {
  const errand = await service.propose(identity, input);
  deps.slow = { enqueue: async () => { throw Error("IDEMPOTENCY_CONFLICT"); } };
  await service.advance("company-a"); assert.equal((await service.read(identity, errand.errandId))?.state, "accepted");
  await service.advance("company-a"); assert.equal((await service.read(identity, errand.errandId))?.state, "completed"); assert.equal(delivered.length, 1);
}));
test("un profesional revocado antes de empezar no trabaja", () => fixture(async ({ service, deps, queued, delivered }) => {
  const errand = await service.propose(identity, input); deps.brief = async () => null;
  await service.advance("company-a");
  assert.equal((await service.read(identity, errand.errandId))?.state, "denied"); assert.equal(queued.length, 0); assert.equal(delivered.length, 1);
}));
test("quien pierde el acceso a la empresa deja de mover y recibir encargos", () => fixture(async ({ service, deps, delivered, queued }) => {
  await service.propose(identity, input); deps.identityFor = async () => null;
  assert.equal(await service.advance("company-a"), 0); assert.equal(queued.length + delivered.length, 0);
}));
test("un destinatario fuera del directorio se deniega", () => fixture(async ({ service }) => {
  assert.equal((await service.propose(identity, { ...input, assignee: { kind: "persona", personaId: "ajena" } })).state, "denied");
}));
test("un recado a una persona real se envía una vez y no se da por hecho", () => fixture(async ({ service, sent, delivered }) => {
  const errand = await service.propose(identity, { ...input, assignee: juan });
  assert.equal(errand.state, "accepted"); await service.propose(identity, { ...input, assignee: juan }); await service.advance("company-a");
  assert.equal(sent.length, 1); assert.equal(delivered.length, 0);
  assert.equal((await service.read(identity, errand.errandId))?.state, "accepted");
}));
test("una caída entre la entrega y el cierre no duplica ni pierde el resultado", () => fixture(async ({ service, deps, delivered }) => {
  const errand = await service.propose(identity, input); await service.advance("company-a");
  const save = deps.storage.compareAndSet.bind(deps.storage);
  deps.storage.compareAndSet = async () => { throw Error("caída"); };
  await assert.rejects(service.advance("company-a"), /TRANSVERSAL_ERRANDS_INCOMPLETE/);
  deps.storage.compareAndSet = save; await service.advance("company-a");
  assert.equal(delivered.length, 1); assert.equal((await service.read(identity, errand.errandId))?.state, "completed");
}));
test("sin resultado verificable no hay «terminado»", () => fixture(async ({ service, deps, delivered }) => {
  const errand = await service.propose(identity, input); await service.advance("company-a");
  deps.job = async (_i, id) => ({ id, state: "completed", result: null }); await service.advance("company-a");
  assert.equal((await service.read(identity, errand.errandId))?.state, "accepted"); assert.equal(delivered.length, 0);
}));
