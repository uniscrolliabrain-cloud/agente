// SOP_NUEVOS_PASOS_V1 (N2) - `calculate` y `capability`.
// - `calculate` hace toda la aritmética sin modelo; datos vacíos, moneda mixta
//   e importes no enteros fallan en claro.
// - `capability` pasa por el CapabilityRunner existente: capacidad ausente,
//   denegada o que exige aprobación se rechaza antes de despachar y un paso
//   opcional se salta; un resultado incierto conserva `reconcile`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { runCalculate } from "../../apps/server/src/engine/execution/sop-calculate.ts";
import { SOPExecutor } from "../../apps/server/src/engine/sop-executor.ts";
import { RuntimeStepFailure, confirmed } from "../../apps/server/src/engine/execution/outcome.ts";
import { CapabilityRunner } from "../../apps/server/src/engine/execution/capability-runner.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { sopSchema } from "../../packages/domain/src/sop.ts";
import { modelFixture } from "../helpers/model.ts";
import { arrancar } from "./harness.ts";

test("calculate: suma en céntimos con moneda y datos vacíos", () => {
  const rows = [
    { id: "f1", amount: 1000, currency: "EUR" },
    { id: "f2", amount: 2500, currency: "EUR" },
  ];
  const total = runCalculate({ op: "sum", rows: JSON.stringify({ rows }), field: "amount", money: true });
  assert.deepEqual(total, { op: "sum", count: 2, missing: 0, complete: true, total: 3500, currency: "EUR", unit: "cents" });
  const empty = runCalculate({ op: "sum", rows: "[]", field: "amount", money: true, currency: "EUR" });
  assert.deepEqual(empty, { op: "sum", count: 0, missing: 0, complete: true, total: 0, currency: "EUR", unit: "cents" });
  assert.deepEqual(runCalculate({ op: "count", rows: [] }), { op: "count", count: 0 });
});

test("calculate: count, subtract, percent, group, sort y aggregate sin modelo", () => {
  const rows = [
    { status: "pendiente", amount: 1200 },
    { status: "pendiente", amount: 800 },
    { status: "cobrada", amount: 3000 },
  ];
  assert.deepEqual(runCalculate({ op: "count", rows }), { op: "count", count: 3 });
  assert.deepEqual(runCalculate({ op: "subtract", left: "3000", right: 100, money: true, currency: "EUR" }), {
    op: "subtract", left: 3000, right: 100, value: 2900, currency: "EUR", unit: "cents",
  });
  assert.deepEqual(runCalculate({ op: "percent", part: 2000, total: 5000 }), {
    op: "percent", part: 2000, total: 5000, value: 40,
  });
  assert.deepEqual(runCalculate({ op: "group", rows, by: "status", aggregate: "sum", field: "amount" }), {
    op: "group", by: "status", aggregate: "sum",
    groups: [
      { key: "cobrada", count: 1, total: 3000 },
      { key: "pendiente", count: 2, total: 2000 },
    ],
    missing: 0, complete: true,
  });
  const sorted = runCalculate({ op: "sort", rows, by: "amount", direction: "desc", limit: 2 });
  assert.deepEqual((sorted.rows as Array<{ amount: number }>).map((row) => row.amount), [3000, 1200]);
  assert.deepEqual(runCalculate({ op: "aggregate", rows, field: "amount", money: true, currency: "EUR" }), {
    op: "aggregate", count: 3, missing: 0, complete: true, total: 5000, min: 800, max: 3000, average: 1667, currency: "EUR", unit: "cents",
  });
  // Un importe ausente no se convierte en cero: se cuenta y complete queda en false.
  assert.deepEqual(
    runCalculate({ op: "sum", rows: [{ id: "f1" }, { id: "f2" }], field: "amount", money: true }),
    { op: "sum", count: 0, missing: 2, complete: false, total: 0 },
  );
  assert.deepEqual(
    runCalculate({ op: "sum", rows: [{ amount: 1000, currency: "EUR" }, { id: "f2" }], field: "amount", money: true }),
    { op: "sum", count: 1, missing: 1, complete: false, total: 1000, currency: "EUR", unit: "cents" },
  );
});

test("calculate: moneda distinta, importe no entero, moneda ausente y cero fallan en claro", () => {
  assert.throws(
    () => runCalculate({ op: "sum", rows: [{ amount: 100, currency: "EUR" }, { amount: 100, currency: "USD" }], field: "amount", money: true }),
    /CALCULATE_CURRENCY_MISMATCH/,
  );
  assert.throws(
    () => runCalculate({ op: "sum", rows: [{ amount: 10.5 }], field: "amount", money: true, currency: "EUR" }),
    /CALCULATE_MONEY_NOT_INTEGER/,
  );
  assert.throws(
    () => runCalculate({ op: "sum", rows: [{ amount: 100 }], field: "amount", money: true }),
    /CALCULATE_CURRENCY_REQUIRED/,
  );
  assert.throws(() => runCalculate({ op: "percent", part: 10, total: 0 }), /CALCULATE_ZERO_TOTAL/);
  // Porcentaje de un importe (IVA, señal): céntimos enteros y moneda.
  assert.deepEqual(runCalculate({ op: "percent", of: 100000, rate: 21, money: true, currency: "EUR" }), {
    op: "percent", of: 100000, rate: 21, total: 21000, currency: "EUR", unit: "cents",
  });
  assert.deepEqual(runCalculate({ op: "percent", of: 999, rate: 50, money: true, currency: "EUR" }), {
    op: "percent", of: 999, rate: 50, total: 500, rounding: "cents", currency: "EUR", unit: "cents",
  });
  // Sumar valores sueltos y filtrar filas con where.
  assert.deepEqual(runCalculate({ op: "sum", values: ["1000", 2500], money: true, currency: "EUR" }), {
    op: "sum", count: 2, missing: 0, complete: true, total: 3500, currency: "EUR", unit: "cents",
  });
  assert.deepEqual(
    runCalculate({ op: "count", rows: [{ type: "lead", status: "new" }, { type: "invoice", status: "new" }], where: { type: "lead" } }),
    { op: "count", count: 1 },
  );
  assert.throws(() => runCalculate({ op: "desconocida" }), /CALCULATE_OP_UNKNOWN/);
  assert.throws(() => runCalculate({ op: "sum", rows: "no-es-json", field: "amount" }), /CALCULATE_INVALID/);
});

type RunnerCall = { ctx: unknown; step: unknown; options: { expectedContractDigest?: string } };
type FakeRunner = {
  runWithResult: (ctx: unknown, step: unknown, opts: RunnerCall["options"]) => Promise<unknown>;
  readWithResult: (ctx: unknown, step: unknown, opts: RunnerCall["options"]) => Promise<unknown>;
};
function capabilityExecutor(options: { contract?: unknown; runner?: Partial<FakeRunner> | null }) {
  const calls: RunnerCall[] = [];
  const reads: RunnerCall[] = [];
  const service = {
    capabilities: { get: async (id: string) => (id === "cap.demo" ? options.contract : undefined) },
  };
  const runner = options.runner === null ? null : {
    runWithResult: async (ctx: unknown, step: unknown, opts: RunnerCall["options"]) => {
      calls.push({ ctx, step, options: opts });
      if (!options.runner?.runWithResult) throw Error("runWithResult no debe llamarse");
      return options.runner.runWithResult(ctx, step, opts);
    },
    readWithResult: async (ctx: unknown, step: unknown, opts: RunnerCall["options"]) => {
      reads.push({ ctx, step, options: opts });
      if (!options.runner?.readWithResult) throw Error("readWithResult no debe llamarse");
      return options.runner.readWithResult(ctx, step, opts);
    },
  };
  const executor = new SOPExecutor(service as never, undefined, undefined, undefined, "legacy", (runner ?? undefined) as never);
  const call = (
    executor as unknown as {
      runCapabilityStep: (owner: string, step: unknown, task: unknown, ctx: unknown, results: Record<string, unknown>) => Promise<unknown>;
    }
  ).runCapabilityStep.bind(executor);
  return { call, calls, reads };
}

const contract = {
  id: "cap.demo", version: "1.0.0", name: "cap.demo", kind: "tool", inputs: {}, outputs: {},
  preconditions: [], sideEffects: [], permissions: [], risk: "low", cost: {}, idempotency: "idempotent",
  retryable: false, compensatable: false, requiresApproval: false, tags: [],
};
const effectContract = {
  ...contract, sideEffects: [{ kind: "write", target: "fixtures", reversible: true }], idempotency: "at-most-once",
};
const step = { id: "cap", title: "Capacidad", tool: "capability", params: { capabilityId: "cap.demo", input: { a: 1 } }, required: true, prompt: "" };
const task = { id: "t1", tenantId: "ten-1", input: {}, state: { roleId: "role-1" }, prompt: "p", assignedBy: "owner-1" } as never;
const ctx = { signal: new AbortController().signal, checkpoint: async () => {}, guard: async () => {} } as never;

test("capability: capacidad ausente, sin rol o runner ausente se rechazan antes de despachar", async () => {
  const missing = capabilityExecutor({ contract: undefined, runner: { runWithResult: async () => { throw Error("no debe llamarse"); } } });
  await assert.rejects(
    missing.call("o", step, task, ctx, {}),
    (error: unknown) => error instanceof RuntimeStepFailure && error.disposition === "retry_safe" && /CAPABILITY_NOT_INSTALLED/.test(error.message),
  );
  assert.equal(missing.calls.length, 0);
  assert.equal(missing.reads.length, 0);

  const noRole = capabilityExecutor({ contract, runner: { runWithResult: async () => { throw Error("no debe llamarse"); } } });
  await assert.rejects(
    noRole.call("o", step, { ...(task as object), state: {} }, ctx, {}),
    (error: unknown) => error instanceof RuntimeStepFailure && error.disposition === "retry_safe" && /CAPABILITY_ROLE_REQUIRED/.test(error.message),
  );
  const noRunner = capabilityExecutor({ contract, runner: null });
  await assert.rejects(
    noRunner.call("o", step, task, ctx, {}),
    /CAPABILITY_RUNNER_REQUIRED/,
  );
});

test("capability: una lectura pura va por readWithResult; un efecto o una aprobación, por runWithResult", async () => {
  const read = capabilityExecutor({ contract, runner: { readWithResult: async () => ({ value: { hallazgos: 1 }, contractDigest: "d" }) } });
  assert.deepEqual(await read.call("o", step, task, ctx, {}), { capabilityId: "cap.demo", value: { hallazgos: 1 } });
  assert.equal(read.reads.length, 1);
  assert.equal(read.calls.length, 0);
  assert.ok(read.reads[0]!.options.expectedContractDigest);

  const approved = capabilityExecutor({
    contract: { ...contract, requiresApproval: true },
    runner: { runWithResult: async () => ({ value: { ok: true }, claimId: "claim-1" }) },
  });
  assert.deepEqual(await approved.call("o", step, task, ctx, {}), { capabilityId: "cap.demo", value: { ok: true }, claimId: "claim-1" });
  assert.equal(approved.calls.length, 1);
  assert.equal(approved.reads.length, 0);

  const effect = capabilityExecutor({ contract: effectContract, runner: { runWithResult: async () => ({ value: { ok: true }, claimId: "claim-2" }) } });
  assert.deepEqual(await effect.call("o", step, task, ctx, {}), { capabilityId: "cap.demo", value: { ok: true }, claimId: "claim-2" });
  assert.equal(effect.calls.length, 1);
  assert.equal(effect.reads.length, 0);
});

test("capability: no se decide por el texto; solo una declaración positiva permite retry_safe", async () => {
  // El mismo texto de denegación no basta: sin declaración positiva queda reconcile.
  for (const message of ["authz denied: cap.demo", "requires approval: cap.demo", "CAPABILITY_LO_QUE_SEA"]) {
    const unsafe = capabilityExecutor({ contract: effectContract, runner: { runWithResult: async () => { throw Error(message); } } });
    await assert.rejects(
      unsafe.call("o", step, task, ctx, {}),
      (error: unknown) => error instanceof RuntimeStepFailure && error.disposition === "reconcile" && error.message === message,
    );
  }
  // El runner declara el rechazo previo al despacho con `outcome`.
  for (const message of ["authz denied: cap.demo", "requires approval: cap.demo"]) {
    const denied = capabilityExecutor({
      contract: effectContract,
      runner: { runWithResult: async () => { throw Object.assign(Error(message), { outcome: "rejected_before_dispatch" }); } },
    });
    await assert.rejects(
      denied.call("o", step, task, ctx, {}),
      (error: unknown) => error instanceof RuntimeStepFailure && error.disposition === "retry_safe" && error.message === message,
    );
    assert.equal(denied.calls.length, 1);
  }
  // Un fallo posterior al despacho conserva reconcile aunque el mensaje empiece por CAPABILITY_.
  for (const message of ["OUTCOME_UNKNOWN", "CAPABILITY_RESULT_RECONCILE"]) {
    const uncertain = capabilityExecutor({
      contract: effectContract,
      runner: { runWithResult: async () => { throw new RuntimeStepFailure(message, "reconcile"); } },
    });
    await assert.rejects(
      uncertain.call("o", step, task, ctx, {}),
      (error: unknown) => error instanceof RuntimeStepFailure && error.disposition === "reconcile" && error.message === message,
    );
    assert.equal(uncertain.calls.length, 1);
  }
  const ok = capabilityExecutor({ contract: effectContract, runner: { runWithResult: async () => ({ value: { ok: true }, claimId: "claim-1" }) } });
  assert.deepEqual(await ok.call("o", step, task, ctx, {}), { capabilityId: "cap.demo", value: { ok: true }, claimId: "claim-1" });
  assert.ok(ok.calls[0]!.options.expectedContractDigest);
});

test("capability: capabilityId con {{...}} se rechaza antes de despachar", async () => {
  const executor = capabilityExecutor({ contract, runner: { readWithResult: async () => ({ value: {}, contractDigest: "d" }) } });
  const templateStep = { ...step, params: { capabilityId: "{{input.cap}}", input: {} } };
  await assert.rejects(executor.call("o", templateStep, task, ctx, {}), /texto fijo de la receta/);
  assert.equal(executor.reads.length, 0);
  assert.equal(executor.calls.length, 0);
});

type SopCall = (owner: string, step: unknown, task: unknown, ctx: unknown, results: Record<string, unknown>) => Promise<unknown>;
function realCapabilityExecutor(runner: CapabilityRunner, contracts: Record<string, unknown>) {
  const service = { capabilities: { get: async (id: string) => contracts[id] } };
  const executor = new SOPExecutor(service as never, undefined, undefined, undefined, "legacy", runner);
  const call = (
    executor as unknown as { runCapabilityStep: SopCall }
  ).runCapabilityStep.bind(executor) as SopCall;
  const stepFor = (capabilityId: string) => ({ id: "cap", title: "Capacidad", tool: "capability", params: { capabilityId, input: {} }, required: true, prompt: "" });
  const taskFor = (id: string, tenantId: string) => ({ id, tenantId, input: {}, state: { roleId: "role-1" }, prompt: "p", assignedBy: "owner-1" });
  const realCtx = { signal: new AbortController().signal, checkpoint: async () => {}, guard: async () => {}, guardEffect: async () => {} };
  return { call, stepFor, taskFor, realCtx };
}

const realContracts = {
  "cap.read": capabilityContractSchema.parse({ id: "cap.read", name: "Leer", kind: "tool", sideEffects: [{ kind: "read", target: "fixtures", reversible: true }], idempotency: "idempotent", requiresApproval: false }),
  "cap.calc": capabilityContractSchema.parse({ id: "cap.calc", name: "Calcular", kind: "tool", sideEffects: [], idempotency: "idempotent", requiresApproval: false }),
  "cap.effect": capabilityContractSchema.parse({ id: "cap.effect", name: "Escribir", kind: "tool", sideEffects: [{ kind: "write", target: "fixtures", reversible: true }], idempotency: "at-most-once", requiresApproval: false }),
  "cap.approve": capabilityContractSchema.parse({ id: "cap.approve", name: "Aprobar", kind: "tool", sideEffects: [{ kind: "read", target: "fixtures", reversible: true }], idempotency: "idempotent", requiresApproval: true }),
};

async function realRunner(t: { after: (fn: () => Promise<void> | void) => void }, execute: (id: string) => Promise<unknown>) {
  const db = await createStore();
  t.after(() => db.close());
  const registry = new CapabilityRegistry();
  for (const contract of Object.values(realContracts)) registry.register(contract);
  const calls: Record<string, number> = {};
  const executors = new Map(Object.keys(realContracts).map((id) => [id, {
    run: async () => { calls[id] = (calls[id] ?? 0) + 1; return execute(id); },
  }]));
  const pdp = { canExecuteTool: async () => ({ allowed: true }), canExecuteAction: async () => ({ allowed: true }) };
  const runner = new CapabilityRunner(registry, executors as never, pdp, async () => ({ id: "role-1", name: "Rol", active: true }) as never, db, "governed_v2");
  return { db, runner, calls };
}

test("capability con CapabilityRunner real: lectura y cálculo sin efectos por readWithResult; efecto y aprobación por runWithResult", async (t) => {
  const { db, runner, calls } = await realRunner(t, async (id) => confirmed(id === "cap.effect" ? { saved: true } : { ok: id }));
  const { call, stepFor, taskFor, realCtx } = realCapabilityExecutor(runner, realContracts);
  const tenant = "ten-real-cap";

  // Lectura pura: sin claim ni recibo de efecto.
  assert.deepEqual(await call("owner-1", stepFor("cap.read"), taskFor("t-read", tenant), realCtx, {}), { capabilityId: "cap.read", value: { ok: "cap.read" } });
  // Cálculo sin efectos: también es lectura pura para el runner.
  assert.deepEqual(await call("owner-1", stepFor("cap.calc"), taskFor("t-calc", tenant), realCtx, {}), { capabilityId: "cap.calc", value: { ok: "cap.calc" } });
  assert.deepEqual(calls, { "cap.read": 1, "cap.calc": 1 });
  assert.equal((await db.list(tenant, "idempotency-claims")).length, 0);

  // Efecto: claim durable y recibo.
  const effect = await call("owner-1", stepFor("cap.effect"), taskFor("t-effect", tenant), realCtx, {}) as { capabilityId: string; value: unknown; claimId?: string };
  assert.equal(effect.capabilityId, "cap.effect");
  assert.deepEqual(effect.value, { saved: true });
  assert.ok(effect.claimId);
  const claims = await db.list<{ status: string; capabilityId: string }>(tenant, "idempotency-claims");
  assert.equal(claims.length, 1);
  assert.equal(claims[0]!.capabilityId, "cap.effect");
  assert.equal(claims[0]!.status, "done");

  // Con aprobación obligatoria: sin aprobación vinculada no se llama al adaptador.
  const dispatched = Object.values(calls as Record<string, number>).reduce((a, b) => a + b, 0);
  await assert.rejects(
    call("owner-1", stepFor("cap.approve"), taskFor("t-approve", tenant), realCtx, {}),
    (error: unknown) => error instanceof RuntimeStepFailure && error.disposition === "retry_safe" && /requires approval: cap\.approve/.test(error.message),
  );
  assert.equal(Object.values(calls as Record<string, number>).reduce((a, b) => a + b, 0), dispatched);
  assert.equal((await db.list(tenant, "idempotency-claims")).length, 1);
});

test("capability con CapabilityRunner real: un adaptador que hace el efecto y falla con CAPABILITY_ conserva reconcile y no se repite", async (t) => {
  const { db, runner, calls } = await realRunner(t, async () => { throw Error("CAPABILITY_FALLO_DESPUES_DEL_EFECTO"); });
  const { call, stepFor, taskFor, realCtx } = realCapabilityExecutor(runner, realContracts);
  const tenant = "ten-real-boom";
  const invoke = () => call("owner-1", stepFor("cap.effect"), taskFor("t-boom", tenant), realCtx, {});
  await assert.rejects(invoke(), (error: unknown) =>
    error instanceof RuntimeStepFailure && error.disposition === "reconcile" && /^CAPABILITY_FALLO_DESPUES_DEL_EFECTO/.test(error.message));
  assert.equal(calls["cap.effect"], 1);
  // El segundo intento no vuelve a llamar al adaptador y sigue en reconcile (no se salta).
  await assert.rejects(invoke(), (error: unknown) => error instanceof RuntimeStepFailure && error.disposition === "reconcile");
  assert.equal(calls["cap.effect"], 1);
  const claims = await db.list<{ status: string }>(tenant, "idempotency-claims");
  assert.equal(claims.length, 1);
  assert.equal(claims[0]!.status, "outcome_unknown");
});

test("ejecución real: sin la capacidad hija la receta sigue; sin dato obligatorio falla con FALTA_DATO", async (t) => {
  await modelFixture(t, () => ({ chunks: ["borrador"] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  const sop = sopSchema.parse({
    id: "n2-cap-falta", name: "Prueba de paso opcional", trigger: { type: "api", value: "" },
    inputs: [{ name: "lead", description: "nombre del negocio", required: true }],
    allowedTools: ["capability", "llm_generate", "save_artifact"],
    steps: [
      { id: "cap", title: "Auditoría hija opcional", tool: "capability", required: false,
        params: { capabilityId: "webstudio.audit.html", input: { html: "<html></html>" } } },
      { id: "texto", title: "Redactar", tool: "llm_generate", params: { instruction: "Redacta para {{input.lead}}. Mejora: {{cap}}" } },
      { id: "guardar", title: "Guardar", tool: "save_artifact", params: { title: "Prueba N2", summary: "resumen", data: { texto: "{{texto}}" } } },
    ],
  });
  await h.json("a", "/api/sops", { method: "POST", body: sop });
  const faltante = await h.json<{ id: string }>("a", "/api/sops/n2-cap-falta/run", {
    method: "POST", body: { input: {}, idempotencyKey: "n2-falta" },
  });
  await h.server.agent.worker.tick();
  const failed = await h.json<{ task: { status: string; error?: string } }>("a", `/api/agent/tasks/${faltante.id}`);
  assert.equal(failed.task.status, "failed");
  assert.match(String(failed.task.error), /FALTA_DATO: .*lead \(nombre del negocio\)/);

  const task = await h.json<{ id: string }>("a", "/api/sops/n2-cap-falta/run", {
    method: "POST", body: { input: { lead: "Panadería Ejemplo" }, idempotencyKey: "n2-ok" },
  });
  let detail = await h.json<{ task: { status: string; error?: string; state: { sopOutcome?: { kind: string; skippedStepIds: string[] } } } }>(
    "a", `/api/agent/tasks/${task.id}`,
  );
  for (let i = 0; i < 6 && !["succeeded", "failed"].includes(detail.task.status); i++) {
    await h.server.agent.worker.tick();
    detail = await h.json("a", `/api/agent/tasks/${task.id}`);
  }
  assert.equal(detail.task.status, "succeeded", detail.task.error ?? "");
  assert.equal(detail.task.state.sopOutcome?.kind, "partial");
  assert.deepEqual(detail.task.state.sopOutcome?.skippedStepIds, ["cap"]);
});
