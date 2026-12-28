// KERNEL K1–K3: politica como datos, interprete de procedimientos y puerta,
// con puertos en memoria. La integracion con la app real esta en circuit.test.ts.
import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAuthority, type AuthorityRequest } from "../../apps/server/src/engine/authority/policy.ts";
import { defaultAuthorityRules } from "../../apps/server/src/engine/authority/defaults.ts";
import { resolveTemplate, runProcedure } from "../../apps/server/src/engine/authority/procedure.ts";
import { RuntimeStepFailure } from "../../apps/server/src/engine/execution/outcome.ts";
import { AuthorityGate, type GatePorts, type ResolvedTarget } from "../../apps/server/src/engine/authority/gate.ts";
import { operationProposalSchema, pendingReviewPageSchema, type OperationProposal } from "../../packages/domain/src/operation-proposal.ts";
import type { Actor } from "../../packages/domain/src/actor.ts";

const T = "empresa-a";
const req = (over: Partial<AuthorityRequest["target"]> = {}, proposer: AuthorityRequest["proposer"] = "human"): AuthorityRequest =>
  ({ tenantId: T, proposer, actorId: "u1", roles: ["owner"], target: { kind: "capability", id: "cap", tags: [], risk: "low", effects: ["read"], ...over } });

test("politica: sin reglas deniega; deny gana a review y review a allow", () => {
  assert.equal(evaluateAuthority([], req()).effect, "deny");
  const rule = (id: string, effect: string, target = {}) => ({ schemaVersion: 1, id, tenantId: T, effect, subject: {}, target });
  assert.equal(evaluateAuthority([rule("a", "allow")], req()).effect, "allow");
  assert.equal(evaluateAuthority([rule("a", "allow"), rule("r", "review")], req()).effect, "review");
  assert.deepEqual(evaluateAuthority([rule("a", "allow"), rule("r", "review"), rule("d", "deny")], req()), { effect: "deny", ruleIds: ["d"] });
  assert.equal(evaluateAuthority([{ ...rule("x", "allow"), tenantId: "otra" }], req()).effect, "deny", "regla de otra empresa no cuenta");
  assert.equal(evaluateAuthority([{ broken: true }], req()).effect, "deny", "una regla invalida deniega");
  assert.equal(evaluateAuthority([rule("a", "allow", { maxRisk: "low" })], req({ risk: "high" })).effect, "deny");
  assert.equal(evaluateAuthority([rule("a", "allow", { effects: ["read"] })], req({ effects: ["read", "write"] })).effect, "deny");
});

test("politica por defecto: humano escribe dentro, lo externo y lo de Slow con efecto va a revision; sistema nada", () => {
  const rules = defaultAuthorityRules(T);
  assert.equal(evaluateAuthority(rules, req({ effects: ["write"] })).effect, "allow");
  assert.equal(evaluateAuthority(rules, req({ effects: ["external_write"] })).effect, "review");
  assert.equal(evaluateAuthority(rules, req({ effects: ["read"] }, "slow")).effect, "allow");
  assert.equal(evaluateAuthority(rules, req({ effects: ["read"], risk: "high" }, "slow")).effect, "review");
  assert.equal(evaluateAuthority(rules, req({ effects: ["write"] }, "slow")).effect, "review");
  assert.equal(evaluateAuthority(rules, req({ effects: [] }, "system")).effect, "deny");
});

test("plantillas: solo datos, conservan el tipo cuando citan un valor entero", () => {
  const scope = { input: { n: 3, name: "Ana" }, steps: { a: { total: 7 } } };
  assert.equal(resolveTemplate("{{input.n}}", scope), 3);
  assert.equal(resolveTemplate("Hola {{input.name}}, total {{steps.a.total}}", scope), "Hola Ana, total 7");
  assert.equal(resolveTemplate("{{input.__proto__}}", scope), undefined);
  assert.deepEqual(resolveTemplate({ x: ["{{input.n}}"] }, scope), { x: [3] });
});

test("interprete: pasos en orden, when, opcional que falla, incierto nunca se omite, reanuda desde checkpoint", async () => {
  const procedure = { schemaVersion: 2 as const, id: "p", version: 1, name: "p", steps: [
    { id: "a", capabilityId: "c1", input: { v: "{{input.v}}" }, required: true },
    { id: "b", capabilityId: "c2", input: {}, when: "{{input.skip}}", required: true },
    { id: "c", capabilityId: "c3", input: { from: "{{steps.a.out}}" }, required: false },
  ] };
  const calls: string[] = [];
  const checkpoints: number[] = [];
  const results = await runProcedure(procedure, { v: 1, skip: false }, { start: 0, results: {},
    runStep: async (step, input) => { calls.push(step.id); if (step.id === "c") throw new RuntimeStepFailure("x", "retry_safe"); return { out: input.v }; },
    checkpoint: async (next) => { checkpoints.push(next); } });
  assert.deepEqual(calls, ["a", "c"]);
  assert.deepEqual(checkpoints, [1, 2, 3]);
  assert.deepEqual(results.b, { skipped: true, reason: "when" });
  assert.equal((results.c as { skipped: boolean }).skipped, true);
  // Un fallo sin clasificar no prueba ausencia de efecto: ni siquiera un paso opcional se omite.
  await assert.rejects(runProcedure(procedure, { v: 1, skip: false }, { start: 0, results: {},
    runStep: async (step) => { if (step.id === "c") throw Error("sin clasificar"); return { out: 1 }; }, checkpoint: async () => {} }), /sin clasificar/);
  await assert.rejects(runProcedure(procedure, { v: 1 }, { start: 2, results: { a: { out: 1 }, b: { skipped: true, reason: "when" } },
    runStep: async () => { throw Object.assign(Error("unknown"), { code: "outcome_unknown" }); }, checkpoint: async () => {} }), /unknown/);
});

// --- Puerta con puertos en memoria -------------------------------------------
function memoryPorts(over: Partial<GatePorts> = {}) {
  const rows = new Map<string, Record<string, unknown>>();
  const k = (o: string, kind: string, id: string) => `${o}|${kind}|${id}`;
  const enqueued: string[] = [];
  const released: string[] = [];
  const target: ResolvedTarget = { kind: "capability", id: "cap", digest: "d".repeat(64), tags: [], risk: "low",
    effects: ["write"], requiresApproval: false, operation: "cap" };
  const ports: GatePorts = {
    resolveTarget: async (_t, _o, x) => (x.kind === "capability" && x.capabilityId === "cap" && x.contractDigest === target.digest ? { ...target } : null),
    validateInput: async (_t, _x, input) => !("bad" in input),
    member: async (tenantId, actorId) => (tenantId === T && ["u1", "u2"].includes(actorId) ? { roles: ["owner"], canApprove: actorId === "u2" || actorId === "u1" } : null),
    executorRole: async (_t, roleId) => roleId === "rol",
    rules: async () => [],
    trigger: async () => null,
    store: {
      transaction: async work => work(),
      get: async <V>(o: string, kind: string, id: string) => (rows.get(k(o, kind, id)) as V) ?? null,
      listPaged: async <V>(o: string, kind: string, { limit, cursorId }: { limit: number; cursorId?: string }) => {
        const all = [...rows].filter(([key]) => key.startsWith(`${o}|${kind}|`)).map(([, data]) => ({ data: data as V & { id: string }, updatedAt: "2026-12-11T12:00:00.000000Z" }));
        const from = cursorId ? all.findIndex((row) => row.data.id === cursorId) + 1 : 0;
        return all.slice(from, from + limit);
      },
      insertIfAbsent: async <V extends { id: string }>(o: string, kind: string, v: V) => {
        if (rows.has(k(o, kind, v.id))) return null; rows.set(k(o, kind, v.id), structuredClone(v) as never); return v;
      },
      compareAndSwap: async <V>(o: string, kind: string, id: string, expected: Record<string, unknown>, patch: Record<string, unknown>) => {
        const row = rows.get(k(o, kind, id));
        if (!row || Object.entries(expected).some(([f, v]) => row[f] !== v)) return null;
        const next = { ...row, ...patch }; rows.set(k(o, kind, id), next); return next as V;
      },
    },
    enqueue: async ({ key }) => { enqueued.push(key); return { taskId: `task-${key.slice(0, 8)}` }; },
    release: async (_o, taskId) => { released.push(taskId); },
    audit: async () => {},
    now: () => new Date("2026-12-11T12:00:00Z"),
    ...over,
  };
  return { ports, rows, enqueued, released, target };
}
const human: Actor = { kind: "human", id: "u1", tenantId: T, userId: "u1", roles: ["owner"], profile: { name: "u1", language: "es" }, active: true } as Actor;
const ctx = { tenantId: T, actor: human };
const proposal = (over: Partial<OperationProposal> = {}): OperationProposal => operationProposalSchema.parse({
  schemaVersion: 2, id: "p1", tenantId: T, proposer: { kind: "human", actorId: "u1", surface: "tareas" },
  target: { kind: "capability", capabilityId: "cap", contractDigest: "d".repeat(64) }, input: { a: 1 },
  rationale: "porque", evidence: [], idempotencyKey: "clave-0001", createdAt: "2026-12-11T12:00:00Z",
  authority: "none", executorRoleId: "rol", ...over });

test("puerta: acepta y encola una vez; la misma clave repite la decision; otra entrada con la misma clave es 409", async () => {
  const m = memoryPorts();
  const gate = new AuthorityGate(m.ports);
  const first = await gate.authorize(proposal(), ctx);
  assert.equal(first.status, "accepted");
  assert.deepEqual(await gate.authorize(proposal({ createdAt: "2026-12-11T13:00:00Z" }), ctx), first);
  assert.equal(m.enqueued.length, 1);
  await assert.rejects(gate.authorize(proposal({ input: { a: 2 } }), ctx), /OPERATION_IDEMPOTENCY_CONFLICT/);
});

test("puerta: deniega otra empresa, proponente suplantado, objetivo no instalado, entrada mala y rol ajeno", async () => {
  const gate = new AuthorityGate(memoryPorts().ports);
  const reason = async (p: OperationProposal, c = ctx) => {
    const d = await gate.authorize(p, c); assert.equal(d.status, "denied"); return (d as { reason: string }).reason;
  };
  assert.equal(await reason(proposal({ idempotencyKey: "k-tenant-01" }), { ...ctx, tenantId: "empresa-b" }), "TENANT_MISMATCH");
  assert.equal(await reason(proposal({ idempotencyKey: "k-proposer1", proposer: { kind: "human", actorId: "u2", surface: "x" } })), "PROPOSER_MISMATCH");
  assert.equal(await reason(proposal({ idempotencyKey: "k-target-01", target: { kind: "capability", capabilityId: "cap", contractDigest: "e".repeat(64) } })), "TARGET_NOT_INSTALLED");
  assert.equal(await reason(proposal({ idempotencyKey: "k-input-001", input: { bad: true } })), "INPUT_INVALID");
  assert.equal(await reason(proposal({ idempotencyKey: "k-role-0001", executorRoleId: "otro" })), "EXECUTOR_ROLE_DENIED");
  assert.equal(await reason(proposal({ idempotencyKey: "k-role-0002", executorRoleId: undefined })), "EXECUTOR_ROLE_REQUIRED");
  const system = proposal({ idempotencyKey: "k-system-01", proposer: { kind: "system", triggerId: "t1", source: { kind: "cron", ref: "x" } } });
  assert.equal(await reason(system), "TRIGGER_UNAVAILABLE");
});

test("puerta: un contrato con aprobacion siempre va a revision; aprobar con el hash exacto encola retenido, liga y suelta una vez", async () => {
  const m = memoryPorts();
  m.ports.resolveTarget = async () => ({ ...m.target, requiresApproval: true });
  const gate = new AuthorityGate(m.ports);
  const pending = await gate.authorize(proposal(), ctx);
  assert.equal(pending.status, "pending_approval");
  assert.equal(m.enqueued.length, 0, "nada se encola antes de aprobar");
  const { reviewId, revision } = pending as { reviewId: string; revision: string };
  await assert.rejects(gate.decide(reviewId, "0".repeat(64), "approve", ctx), /REVIEW_REVISION_MISMATCH/);
  await assert.rejects(gate.decide(reviewId, revision, "approve", { ...ctx, tenantId: "empresa-b" }), /Review not found/);
  const approved = await gate.decide(reviewId, revision, "approve", ctx);
  assert.equal(approved.status, "accepted");
  assert.deepEqual(m.released, [(approved as { taskId: string }).taskId]);
  const review = [...m.rows.values()].find((r) => r.id === reviewId)!;
  assert.equal(review.status, "executing");
  assert.equal(review.taskId, (approved as { taskId: string }).taskId);
  assert.deepEqual(await gate.decide(reviewId, revision, "approve", ctx), approved, "aprobar dos veces no encola otra vez");
  assert.equal(m.enqueued.length, 1);
});

for (const interruptedAt of ["acceptance", "release"] as const) {
  test("puerta: recupera la aprobación interrumpida en " + interruptedAt, async () => {
    const m = memoryPorts();
    m.ports.resolveTarget = async () => ({ ...m.target, requiresApproval: true });
    const cas = m.ports.store.compareAndSwap;
    const release = m.ports.release;
    let interrupted = false;
    m.ports.store.compareAndSwap = async (owner, kind, id, expected, patch) => {
      if (!interrupted && interruptedAt === "acceptance" && kind === "operation-decisions" && patch.status === "accepted") {
        interrupted = true;
        throw Error("interrupted");
      }
      return cas(owner, kind, id, expected, patch);
    };
    m.ports.release = async (...args) => {
      if (!interrupted && interruptedAt === "release") {
        interrupted = true;
        throw Error("interrupted");
      }
      return release(...args);
    };
    const gate = new AuthorityGate(m.ports);
    const pending = await gate.authorize(proposal(), ctx);
    assert.equal(pending.status, "pending_approval");
    await assert.rejects(gate.decide(pending.reviewId, pending.revision, "approve", ctx), /interrupted/);
    const accepted = await gate.decide(pending.reviewId, pending.revision, "approve", ctx);
    assert.equal(accepted.status, "accepted");
    assert.deepEqual(m.released, [accepted.taskId]);
    assert.deepEqual(await gate.decide(pending.reviewId, pending.revision, "approve", ctx), accepted);
    assert.equal(m.enqueued.length, 1);
    assert.equal(m.released.length, 1);
  });
}

test("puerta: si el objetivo cambia entre revision y aprobacion, se deniega y no se ejecuta", async () => {
  const m = memoryPorts();
  let digest = "d".repeat(64);
  m.ports.resolveTarget = async () => ({ ...m.target, digest, requiresApproval: true });
  const gate = new AuthorityGate(m.ports);
  const pending = await gate.authorize(proposal(), ctx) as { reviewId: string; revision: string };
  digest = "f".repeat(64);
  const result = await gate.decide(pending.reviewId, pending.revision, "approve", ctx);
  assert.deepEqual([result.status, (result as { reason: string }).reason], ["denied", "TARGET_CHANGED"]);
  assert.equal(m.enqueued.length, 0);
});

test("puerta: rechazar cierra la revision y la decision", async () => {
  const m = memoryPorts();
  m.ports.resolveTarget = async () => ({ ...m.target, requiresApproval: true });
  const gate = new AuthorityGate(m.ports);
  const pending = await gate.authorize(proposal(), ctx) as { reviewId: string; revision: string };
  const result = await gate.decide(pending.reviewId, pending.revision, "reject", ctx);
  assert.deepEqual([result.status, (result as { reason: string }).reason], ["denied", "REVIEW_REJECTED"]);
});

test("C4: proponente de sistema y rol ejecutor exigen schemaVersion 2", () => {
  assert.throws(() => proposal({ schemaVersion: 1 }));
  assert.doesNotThrow(() => proposal({ schemaVersion: 1, executorRoleId: undefined }));
});

for (const change of ["target", "role", "input", "policy"] as const) {
  test("puerta: no libera tarea retenida tras revocación durante vinculación: " + change, async () => {
    const m = memoryPorts();
    let revoked = false;
    m.ports.resolveTarget = async () => ({ ...m.target, requiresApproval: true,
      digest: revoked && change === "target" ? "f".repeat(64) : m.target.digest });
    m.ports.executorRole = async () => !(revoked && change === "role");
    m.ports.validateInput = async () => !(revoked && change === "input");
    m.ports.rules = async () => revoked && change === "policy" ?
      [{ schemaVersion: 1, id: "revoked", tenantId: T, effect: "deny", subject: {}, target: {} }] : [];
    const enqueue = m.ports.enqueue;
    m.ports.enqueue = async request => {
      assert.equal(request.held, true);
      const task = await enqueue(request);
      revoked = true;
      return task;
    };
    const gate = new AuthorityGate(m.ports);
    const pending = await gate.authorize(proposal(), ctx);
    assert.equal(pending.status, "pending_approval");
    const reasons = { target: "TARGET_CHANGED", role: "EXECUTOR_ROLE_DENIED", input: "INPUT_INVALID", policy: "POLICY_DENIED" };
    await assert.rejects(gate.decide(pending.reviewId, pending.revision, "approve", ctx), new RegExp(reasons[change]));
    assert.equal(m.enqueued.length, 1);
    assert.equal(m.released.length, 0);
    assert.deepEqual(await gate.authorize(proposal(), ctx), pending);
    await assert.rejects(gate.decide(pending.reviewId, pending.revision, "approve", ctx), new RegExp(reasons[change]));
    assert.equal(m.released.length, 0);
    revoked = false;
    const accepted = await gate.decide(pending.reviewId, pending.revision, "approve", ctx);
    assert.equal(accepted.status, "accepted");
    assert.equal(m.enqueued.length, 1);
    assert.equal(m.released.length, 1);
  });
}

for (const field of ["capabilityId", "kind"] as const) {
  test("puerta: deniega revisión con destino alterado: " + field, async () => {
    const m = memoryPorts();
    m.ports.resolveTarget = async () => ({ ...m.target, requiresApproval: true });
    const gate = new AuthorityGate(m.ports);
    const pending = await gate.authorize(proposal(), ctx);
    assert.equal(pending.status, "pending_approval");
    const row = [...m.rows.values()].find(r => r.id === pending.reviewId)!;
    row[field] = "altered";
    const result = await gate.decide(pending.reviewId, pending.revision, "approve", ctx);
    assert.deepEqual(result, { status: "denied", proposalId: "p1", reason: "APPROVAL_BINDING_CHANGED" });
    assert.equal(m.enqueued.length, 0);
    assert.equal(m.released.length, 0);
  });
}

test("puerta: bandeja de revisiones: solo pendientes vigentes, solo aprobadores, sin la entrada y con cursor", async () => {
  const m = memoryPorts();
  let now = new Date("2026-12-11T12:00:00Z");
  m.ports.now = () => now;
  m.ports.resolveTarget = async () => ({ ...m.target, requiresApproval: true });
  const gate = new AuthorityGate(m.ports);
  const ids: string[] = [];
  for (const n of [1, 2, 3]) {
    const d = await gate.authorize(proposal({ id: `p${n}`, idempotencyKey: `bandeja-000${n}`, input: { secreto: "no-mostrar" } }), ctx);
    assert.equal(d.status, "pending_approval");
    ids.push(d.reviewId);
    if (n === 2) await gate.decide(d.reviewId, d.revision, "reject", ctx);
  }
  const first = pendingReviewPageSchema.parse(await gate.pendingReviews(ctx, 2));
  assert.deepEqual(first.items.map((r) => r.id), [ids[0]], "la rechazada no aparece");
  assert.equal(first.nextCursor?.id, ids[1], "el cursor avanza por las filas leidas, no por las visibles");
  const second = await gate.pendingReviews(ctx, 2, first.nextCursor!);
  assert.deepEqual(second.items.map((r) => r.id), [ids[2]]);
  assert.equal(second.nextCursor, null);
  assert.equal(JSON.stringify([first, second]).includes("no-mostrar"), false);
  const abierta = await gate.reviewStatus(ids[0]!, ctx);
  assert.deepEqual(abierta.review, { ...first.items[0], content: { ...first.items[0]!.content, payloadAvailable: true } });
  assert.deepEqual(abierta.payload?.input, { secreto: "no-mostrar" }, "al abrirla, quien aprueba ve lo que se hará");
  const cerrada = await gate.reviewStatus(ids[1]!, ctx);
  assert.deepEqual([cerrada.review, cerrada.payload], [null, null], "decidida, ya no se enseña");
  // Si lo guardado no es lo que se ejecutaría, no hay contenido que aprobar.
  const tocada = [...m.rows.values()].find((row) => row.id === ids[2] && "hash" in row)!, antes = tocada.data; tocada.data = { secreto: "otra cosa" };
  const rara = await gate.reviewStatus(ids[2]!, ctx); assert.deepEqual([rara.payload, rara.review?.content.payloadAvailable], [null, false]); tocada.data = antes;
  // Un registro incoherente se omite; nunca se muestra como aprobable.
  const review = [...m.rows.values()].find((row) => row.id === ids[2] && "hash" in row)!;
  const hash = review.hash; review.hash = "0".repeat(64);
  assert.deepEqual((await gate.pendingReviews(ctx, 25)).items.map((r) => r.id), [ids[0]]);
  review.hash = hash;
  now = new Date("2026-12-12T12:00:00Z");
  assert.deepEqual((await gate.pendingReviews(ctx, 25)).items, [], "las caducadas no aparecen");
  m.ports.member = async () => ({ roles: ["member"], canApprove: false });
  await assert.rejects(gate.pendingReviews(ctx, 25), /REVIEW_APPROVER_DENIED/);
});
