import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { EventType, type RunAgentInput } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";
import { persistentKernel } from "../fixtures/cognition-v2/kernel.ts";
import { selectJournalSkill } from "../../apps/server/src/engine/cognition/v2/longitudinal/selector.ts";

test("A02: completed chat is durable Slow evidence, isolated and idempotent", async (t) => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const memberships = new TenantService(db, testConfig());
    await memberships.addMembership("alice", "A", "member");
    await memberships.addMembership("alice", "B", "member");
    await db.put("system", "users", { id: "alice", data: { active: true } });
    const runtime = new CognitionV2Runtime(db, db, new Set(["A", "B"]), memberships, {
      infer: async (input) => ({title:"Observación",body:"Necesidad de organización",epistemic:"hypothesis",evidence:input.evidence}),
      stream: async (_request, _prompt, _lane, _signal, emit) => {
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "response", delta: "Entendido" });
        return "Entendido";
      },
    });
    const input: RunAgentInput = { threadId: "thread", runId: randomUUID(), state: {}, context: [], tools: [],
      forwardedProps: {}, messages: [{ id: randomUUID(), role: "user", content: "Necesito una estrategia para organizar los pedidos" }] };
    const types: string[] = [];
    let firstTokenMs: number | undefined;
    const start = performance.now();
    await new Promise<void>((resolve, reject) => runInTenantScope({ tenantId: "A", actorId: "alice" },
      () => runtime.chat("alice", input)).subscribe({ next: e => {
        types.push(e.type);
        if (e.type === EventType.TEXT_MESSAGE_CONTENT) firstTokenMs ??= performance.now() - start;
      }, error: reject, complete: resolve }));
    const totalMs = performance.now() - start;
    assert.ok(firstTokenMs !== undefined && firstTokenMs <= totalMs);
    t.diagnostic(JSON.stringify({ fixture: "A02-local", firstTokenMs, totalMs }));
    assert.equal(types.at(-1), EventType.RUN_FINISHED);
    assert.equal((await db.rawQuery("SELECT id FROM cognition_v2_slow_jobs")).length, 0, "Fast does not enqueue synchronously");
    const drain = runtime.observeCompletedTurn;
    assert.equal(typeof drain, "function", "durable observation consumer is mounted");
    assert.equal(await drain.call(runtime, "B", 60), false);
    assert.equal(await drain.call(runtime, "A", 60), true);
    assert.equal(await drain.call(runtime, "A", 60), false);
    const anotherInput = { ...input, runId: randomUUID(), messages: [{ id: randomUUID(), role: "user" as const, content: "Otro pedido" }] };
    await new Promise<void>((resolve, reject) => runInTenantScope({ tenantId: "A", actorId: "alice" },
      () => runtime.chat("alice", anotherInput)).subscribe({ error: reject, complete: resolve }));
    assert.equal(await drain.call(runtime, "A", 1), false, "hourly admission budget is durable");
    assert.equal(await drain.call(runtime, "A", 0), true, "disabled observations are consumed without a job");
    const jobs = await db.rawQuery<{ tenant: string; actor: string; data: { prompt: string; origin: { runId: string }; evidence: { tenantId: string; kind: string }[] } }>("SELECT tenant,actor,data FROM cognition_v2_slow_jobs");
    assert.equal(jobs.length, 1);
    assert.equal(jobs[0].tenant, "A");
    assert.equal(jobs[0].actor, "alice");
    assert.equal(jobs[0].data.origin.runId, input.runId);
    assert.equal(jobs[0].data.evidence[0].kind, "event");
    assert.equal(jobs[0].data.evidence[0].tenantId, "A");
    assert.match(jobs[0].data.prompt, /strategy@1.0.0/);
    assert.equal(await runtime.slow.tick("A", AbortSignal.abort()), false);
    const [pending] = await db.rawQuery<{ state: string; attempts: number }>(
      "SELECT state,attempts FROM cognition_v2_slow_jobs WHERE tenant='A'");
    assert.equal(pending.state, "queued");
    assert.equal(Number(pending.attempts), 0);
    const kernel = persistentKernel(db);
    runtime.slow.capture = (identity, input) => kernel.captureAsyncResult({ tenantId:identity.tenantId, owner:identity.owner, actorId:identity.actorId, role:"system", requestId:input.operationId }, input);
    assert.equal(await runtime.slow.tick("A"), true);
    await runtime.projector.tick("A");
    const [job] = await db.rawQuery<{id:string;state:string}>("SELECT id,state FROM cognition_v2_slow_jobs WHERE tenant='A'");
    assert.equal(job.state,"completed");
    const identity = await runtime.identity("A","alice","alice","chat");
    const card = await runtime.context.resolve(identity,`slow:${job.id}`);
    assert.equal(card?.epistemic,"hypothesis");
    assert.equal(card?.ontology?.review,"proposed");
    assert.equal(await runtime.context.resolve(await runtime.identity("B","alice","alice","chat"),`slow:${job.id}`),null);
  } finally { await db.close(); }
});

test("journal skill routing is bounded, conservative and gives correction precedence", () => {
  const examples = [["primeros principios","first_principles"],["perspectivas","perspectives"],["patrón recurrente","abstraction"],["ejemplo concreto","concretization"],["contradicción","contradiction"],["desviación","drift"],["causa","causal"],["qué pasaría si","counterfactual"],["síntesis","synthesis"],["estrategia","strategy"],["revisión","meta_review"],["corrige contradicción","feedback"],["seis marcos","six_frame"]];
  for(const [text,skill] of examples) assert.equal(selectJournalSkill(text)?.id,skill,text);
  assert.equal(selectJournalSkill("Hola")?.id,undefined);
});
