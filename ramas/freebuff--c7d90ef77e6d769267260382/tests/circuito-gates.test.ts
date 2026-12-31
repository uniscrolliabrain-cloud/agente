// CIRCUITO_GATES_V1 - pruebas focales de la campana corregida (Gates 2-7).
import test from "node:test";
import assert from "node:assert/strict";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { EventBus } from "../apps/server/src/engine/events/bus.ts";
import { Views } from "../apps/server/src/kernel/graph/views.ts";
import { mediaRoutes } from "../apps/server/src/media-routes.ts";
import { AuthorityGate, acceptanceReceiptId, digest, KERNEL_OWNER, type GatePorts, type ResolvedTarget } from "../apps/server/src/engine/authority/gate.ts";
import { OperationExecutor, singleStep } from "../apps/server/src/engine/authority/operations.ts";
import { createGatePorts } from "../apps/server/src/engine/authority/adapters.ts";
import { matchesSlowDraft, operationDraftSchema, proposeFromSlow } from "../apps/server/src/engine/authority/slow-proposals.ts";
import { splitSlowCatalog } from "../apps/server/src/engine/cognition/v2/slow.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { operationProposalSchema, type OperationProposal } from "../packages/domain/src/operation-proposal.ts";
import { deriveEffectReceipt, effectReceiptSchema } from "../packages/domain/src/effect-receipt.ts";
import { procedureSchema } from "../packages/domain/src/kernel-contracts.ts";
import { installCognitionV2, CognitiveProjectionStore, DurableEventSink } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { ContextServingFacade } from "../apps/server/src/engine/cognition/v2/context.ts";
import { FiveMemories } from "../apps/server/src/engine/cognition/v2/memory.ts";
import { SlowCognitionQueue, type SlowInferenceInput } from "../apps/server/src/engine/cognition/v2/slow.ts";
import { cargarProcedimientos } from "../scripts/cargar-procedimientos.ts";
import { agentActor, type Actor } from "../packages/domain/src/actor.ts";
import { persistentKernel } from "./fixtures/cognition-v2/kernel.ts";
import { record } from "./fixtures/cognition-v2/record.ts";

const T = "empresa-a";
const human: Actor = { kind: "human", id: "u1", tenantId: T, userId: "u1", roles: ["owner"], profile: { name: "u1", language: "es" }, active: true } as Actor;
const ctx = { tenantId: T, actor: human };

function memoryPorts(over: Partial<GatePorts> = {}) {
  const rows = new Map<string, Record<string, unknown>>();
  const k = (o: string, kind: string, id: string) => `${o}|${kind}|${id}`;
  const target: ResolvedTarget = { kind: "capability", id: "cap", digest: "d".repeat(64), tags: [], risk: "low",
    effects: ["write"], requiresApproval: false, operation: "cap" };
  const ports: GatePorts = {
    resolveTarget: async (_t, _o, x) => (x.kind === "capability" && x.capabilityId === "cap" && x.contractDigest === target.digest ? { ...target } : null),
    validateInput: async (_t, _x, input) => !("bad" in input),
    member: async (tenantId, actorId) => (tenantId === T && actorId === "u1" ? { roles: ["owner"], canApprove: true } : null),
    executorRole: async (_t, roleId) => roleId === "rol",
    rules: async () => [],
    trigger: async () => null,
    store: {
      transaction: async work => work(),
      get: async <V>(o: string, kind: string, id: string) => (rows.get(k(o, kind, id)) as V) ?? null,
      listPaged: async <V>(o: string, kind: string, { limit }: { limit: number }) =>
        [...rows].filter(([key]) => key.startsWith(`${o}|${kind}|`)).slice(0, limit).map(([, data]) => ({ data: data as V & { id: string }, updatedAt: "2026-12-11T12:00:00.000000Z" })),
      insertIfAbsent: async <V extends { id: string }>(o: string, kind: string, v: V) => {
        if (rows.has(k(o, kind, v.id))) return null;
        rows.set(k(o, kind, v.id), structuredClone(v) as never);
        return v;
      },
      compareAndSwap: async <V>(o: string, kind: string, id: string, expected: Record<string, unknown>, patch: Record<string, unknown>) => {
        const row = rows.get(k(o, kind, id));
        if (!row || Object.entries(expected).some(([f, v]) => row[f] !== v)) return null;
        const next = { ...row, ...patch };
        rows.set(k(o, kind, id), next);
        return next as V;
      },
    },
    enqueue: async ({ key }) => ({ taskId: `task-${key.slice(0, 8)}` }),
    release: async () => {},
    audit: async () => {},
    now: () => new Date("2026-12-11T12:00:00Z"),
    ...over,
  };
  return { ports, rows };
}
const proposal = (over: Partial<OperationProposal> = {}): OperationProposal => operationProposalSchema.parse({
  schemaVersion: 2, id: "p1", tenantId: T, proposer: { kind: "human", actorId: "u1", surface: "tareas" },
  target: { kind: "capability", capabilityId: "cap", contractDigest: "d".repeat(64) }, input: { a: 1 },
  rationale: "porque", evidence: [], idempotencyKey: "clave-0001", createdAt: "2026-12-11T12:00:00Z",
  authority: "none", executorRoleId: "rol", ...over,
});

test("Gate 2: la vista kernel usa la empresa del contexto y no resuelve el owner", async () => {
  const kernel = { deps: { store: { thoughtsOf: async () => [] }, tenants: { resolve: async () => { throw Error("UNEXPECTED_OWNER_RESOLVE"); } } } } as never;
  const views = new Views({ kernel });
  const visible = await views.readView({ tenantId: "empresa-a", owner: "alice", role: "user", requestId: "r", correlationId: "c" } as never,
    "tenant.turns");
  assert.equal(visible.metadata.tenantId, "empresa-a");
  const computed = await views.computeView({ tenantId: "empresa-a", owner: "alice", role: "user", requestId: "r", correlationId: "c" } as never,
    "graph.entities");
  assert.equal(computed.data.tenantId, "empresa-a");
});

test("Gate 2: EventBus con resolvedor estricto no atribuye el evento al owner", async () => {
  const db = await createStore();
  try {
    const bus = new EventBus(db, undefined, undefined, { tenantForOwner: async () => { throw Error("NO_MEMBERSHIP"); } });
    const result = await bus.emit("alice", "system.error", { kind: "system", id: "x" }, { message: "x" });
    assert.equal(result.persisted, false);
    assert.match(result.error ?? "", /NO_MEMBERSHIP/);
    assert.deepEqual(await bus.list("alice"), []);
  } finally { await db.close(); }
});

test("Gate 2: la mediateca sin empresa en el contexto no usa un tenant por defecto", async () => {
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use("*", (c, next) => { c.set("owner", "ana"); return next(); });
  let touched = false;
  app.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 422));
  app.route("/api/mediateca", mediaRoutes({} as never, { import: async () => { touched = true; throw Error("UNEXPECTED_IMPORT"); } } as never));
  const form = new FormData();
  form.append("file", new File([new Uint8Array(8)], "foto.png"));
  const response = await app.request("/api/mediateca", { method: "POST", body: form });
  assert.equal(response.status, 403);
  assert.equal(touched, false);
});

test("Gate 3: Slow conserva la causa de la conversacion en la propuesta y la liga al job", async () => {
  const seen: OperationProposal[] = [];
  const gate = { authorize: async (p: OperationProposal) => { seen.push(p); return { status: "denied" as const, proposalId: p.id, reason: "TEST" }; } };
  const draft = operationDraftSchema.parse({ target: { kind: "capability", capabilityId: "cap", contractDigest: "d".repeat(64) }, input: { a: 1 },
    rationale: "Conviene", evidence: [{ tenantId: T, kind: "card", id: "card-1", revision: 1 }] });
  const origin = { threadId: "hilo-1", runId: "run-1", inputEventId: "evt-1" };
  const job = { tenantId: T, actorId: "u1", jobId: "job-1", executorRoleId: "rol", origin };
  await proposeFromSlow(gate, job, [draft], { authorizedEvidence: draft.evidence as never });
  const p = seen[0]!;
  assert.deepEqual(p.cause, { conversationId: "hilo-1", threadId: "hilo-1", runId: "run-1", inputEventId: "evt-1" });
  assert.equal(matchesSlowDraft(p, [draft], origin), true);
  assert.equal(matchesSlowDraft(p, [draft], { ...origin, inputEventId: "otro" }), false, "una causa ajena no verifica");
});

test("Gate 4: el catalogo Slow separa capacidades y SOP, y la puerta incluye el SOP con version", async () => {
  const { ports } = memoryPorts({
    slowTargets: async () => [
      { kind: "capability", id: "cap", digest: "d".repeat(64), tags: [], risk: "low", effects: ["read"], requiresApproval: false, operation: "cap" },
      { kind: "sop", id: "cierre", digest: "e".repeat(64), tags: [], risk: "low", effects: ["read"], requiresApproval: false,
        operation: "procedure:cierre", version: 2, name: "Cierre mensual" },
    ],
  });
  const gate = new AuthorityGate(ports);
  const catalog = await gate.slowCatalog(T, "u1", "rol");
  assert.equal(catalog.length, 2);
  const sop = catalog.find((x) => x.kind === "sop");
  assert.deepEqual({ id: sop?.id, version: sop?.version, name: sop?.name }, { id: "cierre", version: 2, name: "Cierre mensual" });
  const split = await splitSlowCatalog([
    { kind: "capability", id: "response_edit", contractDigest: "a".repeat(64) },
    { kind: "capability", id: "cap", contractDigest: "d".repeat(64) },
    { kind: "sop", id: "cierre", version: 2, contractDigest: "e".repeat(64), name: "Cierre mensual" },
  ] as never, false);
  assert.deepEqual(split.capabilities.map((c) => c.id), ["cap"]);
  assert.deepEqual(split.sops.map((s) => [s.id, s.version]), [["cierre", 2]]);
});

test("Gate 4: la cola Slow entrega SOP al modelo y la puerta exige procedimiento gobernado", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const store = new CognitiveProjectionStore(db);
    await store.apply(record(), "1");
    const context = new ContextServingFacade(store, { authorize: async () => true });
    const sink = new DurableEventSink(db, db, new Set(["A"]));
    let seen: SlowInferenceInput | undefined;
    const input = { identity: { tenantId: "A", actorId: "alice", owner: "alice", policyRevision: "1", purpose: "chat" as const },
      prompt: "Prepara el cierre", origin: { threadId: "hilo", runId: "run", inputEventId: "evt" },
      evidence: [{ tenantId: "A", kind: "card" as const, id: "card-1", revision: 1 }] };
    const queue = new SlowCognitionQueue(db, sink, context, { infer: async (i) => {
      seen = i; return { title: "Cierre", body: "Hipotesis", epistemic: "hypothesis", evidence: i.evidence };
    } });
    queue.capture = (identity, i) => persistentKernel(db).captureAsyncResult({ tenantId: identity.tenantId, owner: identity.owner,
      actorId: identity.actorId, role: "system", requestId: i.operationId }, i);
    queue.verifyOrigin = async () => true;
    queue.operationCatalog = async () => [
      { kind: "capability", id: "save_artifact", contractDigest: "a".repeat(64) },
      { kind: "sop", id: "cierre", version: 2, contractDigest: "b".repeat(64), name: "Cierre mensual" },
      { kind: "capability", id: "response_edit", contractDigest: "c".repeat(64) },
    ];
    await queue.enqueue(input, "catalogo-sop");
    assert.equal(await queue.tick("A"), true);
    assert.deepEqual(seen?.capabilities, [{ id: "save_artifact", contractDigest: "a".repeat(64) }]);
    assert.deepEqual(seen?.sops, [{ id: "cierre", version: 2, contractDigest: "b".repeat(64), name: "Cierre mensual" }]);

    const baseTarget: ResolvedTarget = { kind: "sop", id: "cierre", digest: "e".repeat(64), tags: [], risk: "low",
      effects: ["read"], requiresApproval: false, operation: "procedure:cierre", version: 2, name: "Cierre mensual" };
    const procedure = procedureSchema.parse({ schemaVersion: 2, id: "cierre", version: 2, name: "Cierre mensual",
      steps: [{ id: "leer", capabilityId: "cap", input: {}, required: true }] });
    const slowAgent = agentActor({ tenantId: T, actorId: "u1", roleId: "rol" });
    const slowCtx = { tenantId: T, actor: slowAgent };
    const draft = { target: { kind: "sop", sopId: "cierre", version: 2 }, input: {},
      rationale: "Cerrar el mes", evidence: [{ tenantId: T, kind: "card" as const, id: "card-1", revision: 1 }] };
    const make = (procedureDef?: typeof procedure) => new AuthorityGate(memoryPorts({
      slowProposalCurrent: async () => true,
      resolveTarget: async () => ({ ...baseTarget, ...(procedureDef ? { procedure: procedureDef } : {}) }),
      validateInput: async () => true,
    }).ports);
    const governed = await make(procedure).authorize(proposal({ schemaVersion: 2, id: "slow:sop", proposer: { kind: "slow", actorId: "u1", jobId: "job-1" },
      target: { kind: "sop", sopId: "cierre", version: 2 }, input: {}, rationale: "Cerrar el mes", evidence: draft.evidence,
      idempotencyKey: "clave-sop-0001", executorRoleId: "rol" }), slowCtx);
    assert.equal(governed.status, "pending_approval", "Slow siempre pasa por revision humana");
    const legacy = await make(undefined).authorize(proposal({ id: "slow:v1", proposer: { kind: "slow", actorId: "u1", jobId: "job-2" },
      target: { kind: "sop", sopId: "viejo", version: 1 }, input: {}, rationale: "Viejo", evidence: draft.evidence,
      idempotencyKey: "clave-sop-0002", executorRoleId: "rol" }), slowCtx);
    assert.equal(legacy.status, "denied");
    if (legacy.status === "denied") assert.equal(legacy.reason, "SLOW_GOVERNED_PROCEDURE_REQUIRED");
  } finally { await db.close(); }
});

test("Gate 4: createGatePorts publica procedimientos v2 del bundle y el script los carga", async () => {
  const db = await createStore();
  try {
    const contract = capabilityContractSchema.parse({ id: "save_artifact", name: "Guardar", kind: "tool", risk: "low",
      idempotency: "idempotent", sideEffects: [{ kind: "write", target: "artifacts", reversible: true }] });
    await db.put(T, "capability-bundles", { id: "active", tenantId: T, version: 1, capabilityIds: ["save_artifact"] });
    const procedure = procedureSchema.parse({ schemaVersion: 2, id: "resumen", version: 1, name: "Resumen semanal",
      steps: [{ id: "guardar", capabilityId: "save_artifact", input: { title: "{{input.titulo}}" }, required: true }] });
    const say = (_line: string) => {};
    assert.equal((await cargarProcedimientos(db, T, [procedure], {}, say)).length, 1, "sin --confirmo solo planea");
    assert.equal((await cargarProcedimientos(db, T, [procedure], { confirmo: true, actorId: "op" }, say)).length, 1);
    assert.equal((await cargarProcedimientos(db, T, [procedure], { confirmo: true, actorId: "op" }, say)).length, 0, "idempotente");
    await assert.rejects(cargarProcedimientos(db, T, [{ ...procedure, version: 1, name: "Otro" }], { confirmo: true }, say), /PROCEDURE_VERSION_CONFLICT/);
    const scoped = new TenantScopedStore(db, async () => T);
    const ports = createGatePorts({
      service: { db: scoped, tenantCapabilities: { resolveBundle: async () => ({ capabilities: [contract] }) } } as never,
      tenants: {} as never, users: {} as never,
    });
    const targets = await runInTenantScope({ tenantId: T, actorId: "op" }, () => ports.slowTargets!(T));
    const sop = targets.find((x) => x.kind === "sop");
    assert.equal(sop?.id, "resumen");
    assert.equal(sop?.version, 1);
    assert.equal(sop?.name, "Resumen semanal");
    assert.ok(targets.some((x) => x.kind === "capability" && x.id === "save_artifact"));
  } finally { await db.close(); }
});

test("Gate 5: la aceptacion tiene recibo propio, estable, distinto de la decision, y guarda la causa", async () => {
  const { ports, rows } = memoryPorts();
  const gate = new AuthorityGate(ports);
  const cause = { threadId: "hilo-1", inputEventId: "evt-1" };
  const p = proposal({ cause, idempotencyKey: "clave-recibo-1" });
  const decision = await gate.authorize(p, ctx);
  assert.equal(decision.status, "accepted");
  if (decision.status !== "accepted") return;
  const decisionId = digest([T, p.idempotencyKey]);
  assert.notEqual(decision.receiptId, decisionId);
  assert.equal(decision.receiptId, acceptanceReceiptId(decisionId));
  const record = rows.get(`${KERNEL_OWNER}|operation-decisions|${decisionId}`) as { receiptId?: string; cause?: unknown };
  assert.equal(record.receiptId, decision.receiptId);
  assert.deepEqual(record.cause, cause);
  const replay = await gate.authorize(p, ctx);
  assert.deepEqual(replay, decision, "reintento identico devuelve el mismo recibo");
  await assert.rejects(gate.authorize(proposal({ cause: { threadId: "otro" }, idempotencyKey: "clave-recibo-1" }), ctx), /OPERATION_IDEMPOTENCY_CONFLICT/);
});

test("Gate 5: el recibo de efecto distingue confirmado, fallido, desconocido y borrador", () => {
  const base = { id: "recibo-1", tenantId: T, decisionId: "d1", attemptId: "a1", operation: "enviar", externalEffect: true,
    recordedAt: "2026-12-28T10:00:00Z" };
  const ev = (kind: "provider_identifier" | "terminal_rejection") => ({ kind, source: "proveedor", ref: "id-1",
    observedAt: "2026-12-28T10:00:00Z" });
  assert.equal(deriveEffectReceipt({ ...base, outcome: "timeout" }).status, "unknown");
  assert.equal(deriveEffectReceipt({ ...base, outcome: "success" }).status, "unknown", "sin evidencia positiva no se confirma");
  assert.equal(deriveEffectReceipt({ ...base, outcome: "success", evidence: [ev("provider_identifier")] }).status, "confirmed");
  assert.equal(deriveEffectReceipt({ ...base, outcome: "failed" }).status, "unknown", "fallo sin evidencia terminal es incierto");
  assert.equal(deriveEffectReceipt({ ...base, outcome: "failed", evidence: [ev("terminal_rejection")] }).status, "failed");
  const draft = deriveEffectReceipt({ ...base, externalEffect: false, draftOnly: true, outcome: "draft" });
  assert.equal(draft.status, "not_applicable");
  assert.throws(() => effectReceiptSchema.parse({ ...draft, externalEffect: true }));
  assert.throws(() => effectReceiptSchema.parse({ ...draft, status: "confirmed", externalEffect: true, evidence: [] }));
  assert.throws(() => effectReceiptSchema.parse({ ...draft, status: "failed", externalEffect: true, evidence: [] }));
});

test("Gate 5: el ejecutor de operaciones marca unknown un efecto sin prueba y not_applicable una lectura sin efecto", async () => {
  const contractDigest = "c".repeat(64);
  const makeOp = async (reads: string[]) => {
    let task = { id: "task-1", tenantId: T, assignedBy: "u1", state: { roleId: "rol", operation: {
      decisionId: "d1", procedure: singleStep("cap", 2), digests: { cap: contractDigest }, input: { a: 1 },
      operation: "cap", requiresApproval: false, reads, step: 0, results: {},
    } }, evidence: [], plan: [{ id: "run", title: "cap", status: "pending" }] } as never as { id: string; tenantId: string; assignedBy: string; state: Record<string, unknown>; evidence: unknown[]; plan: unknown[] };
    const runner = {
      readWithResult: async () => ({ value: { ok: true }, contractDigest }),
      runWithResult: async () => ({ tenantId: T, owner: "u1", operationId: "task-1", stepId: "run", capabilityId: "cap",
        claimId: "claim-1", contractDigest, bindingDigest: "b".repeat(64), outcome: "confirmed" as const, value: { externalRef: "proveedor-1" } }),
    };
    const ctx = { signal: new AbortController().signal, guard: async () => {}, guardEffect: async () => {},
      checkpoint: async (patch: { state: Record<string, unknown> }) => { task = { ...task, ...patch }; return task; },
      event: async () => {}, busEvent: async () => {} };
    const op = new OperationExecutor({ runner, store: {
      get: async () => ({ status: "accepted", taskId: "task-1", tenantId: T, owner: "u1", roleId: "rol" }) as never,
      compareAndSwap: async () => null,
    } });
    return await op.execute("u1", task as never, ctx as never);
  };
  const readOnly = await makeOp(["cap"]);
  const readReceipt = (readOnly.state?.operationOutcome as { effectReceipt: { status: string; externalEffect: boolean; reason?: string } }).effectReceipt;
  assert.equal(readReceipt.status, "not_applicable");
  assert.equal(readReceipt.externalEffect, false);
  assert.equal(readReceipt.reason, "read_only_operation");
  const effectful = await makeOp([]);
  const effectReceipt = (effectful.state?.operationOutcome as { effectReceipt: { status: string; externalEffect: boolean; reason?: string } }).effectReceipt;
  assert.equal(effectReceipt.status, "unknown", "el claim local confirmado no prueba el efecto externo");
  assert.equal(effectReceipt.externalEffect, true);
  assert.equal(effectReceipt.reason, "success_without_positive_evidence");
  assert.doesNotThrow(() => effectReceiptSchema.parse(effectReceipt));
});

test("Gate 6: memorias privadas de dos actores con la misma frase no colisionan y la revocacion corta el origen", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const store = new CognitiveProjectionStore(db);
    const context = new ContextServingFacade(store, { authorize: async () => true });
    const sink = new DurableEventSink(db, db, new Set(["A"]));
    const memories = new FiveMemories(context, sink, () => Date.parse("2026-12-28T10:00:00Z"));
    const alice = { tenantId: "A", actorId: "alice", owner: "alice", policyRevision: "1", purpose: "chat" as const };
    const bob = { ...alice, actorId: "bob", owner: "bob" };
    const a = await memories.remember(alice, { text: "El logo es verde", sourceEventId: "evt-1" });
    const b = await memories.remember(bob, { text: "El logo es verde", sourceEventId: "evt-1" });
    assert.notEqual(a.id, b.id);
    const [row] = await db.rawQuery<{ event: { owner: string; payload: { record: { visibility: { scope: string; ownerActorId: string } } } } }>(
      "SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2", ["A", digest(["A", a.id])]);
    assert.equal(row.event.owner, "alice");
    assert.equal(row.event.payload.record.visibility.scope, "private");
    assert.equal(row.event.payload.record.visibility.ownerActorId, "alice");
    await store.revoke("A", "evt-1");
    await assert.rejects(memories.remember(alice, { text: "Otra frase", sourceEventId: "evt-1" }), /MEMORY_SOURCE_REVOKED/);
  } finally { await db.close(); }
});

test("Gate 7: replay paginado del bus recorre todo sin perder eventos", async () => {
  const db = await createStore();
  try {
    const bus = new EventBus(db);
    for (const id of ["s1", "s2", "s3"]) {
      await bus.emit("alice", "system.error", { kind: "system", id }, { message: id }, { tenantId: "empresa-a" });
    }
    const seen: string[] = [];
    let sinceId: string | undefined;
    for (let page = 0; page < 10; page++) {
      const got: string[] = [];
      const n = await bus.replayTenant("empresa-a", { limit: 2, ...(sinceId ? { sinceId } : {}) }, (e) => { got.push(e.id); seen.push(e.id); });
      if (n < 2) break;
      sinceId = got.at(-1);
    }
    assert.equal(seen.length, 3);
    assert.equal(new Set(seen).size, 3);
  } finally { await db.close(); }
});
