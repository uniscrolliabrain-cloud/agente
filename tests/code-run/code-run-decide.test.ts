// CODE_RUN_DECIDE_V1 / CODE_WORK_FAST_V1 / CODE_WORK_DELEGATE_V1 / CODE_WORK_LIST_V1
// Decidir desde el chat, el Fast y la UI sobre el runtime real (arnes en ./harness.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType } from "@ag-ui/core";
import { parseCodeDecision } from "../../apps/server/src/engine/execution/code-run.ts";
import { setup } from "./harness.ts";

test("CODE_RUN_DECIDE_V1: a coder tool approval becomes a human question on the task and the answer reaches the bridge", { timeout: 120000 }, async (t) => {
  const { bridge, tick, answer } = await setup(t);
  let current = await tick();
  const { requestId: runId, sessionId } = bridge.starts[0]!;
  void runId;

  t.diagnostic("01 pending approval -> waiting_input with a question");
  const first = bridge.ask(sessionId, "github.prs.read");
  current = await tick();
  assert.equal(current.status, "waiting_input", JSON.stringify({ status: current.status, error: current.error }));
  assert.match(current.question ?? "", /github\.prs\.read/);
  assert.equal(current.assignedTo, "coder", "the executor role keeps the task");

  t.diagnostic("02 an ambiguous answer decides nothing and asks again");
  await answer("bueno, depende");
  current = await tick();
  assert.equal(current.status, "waiting_input");
  assert.match(current.question ?? "", /No he entendido/);
  assert.deepEqual(bridge.decisions, []);

  t.diagnostic("03 a clear yes is delivered for THAT request, then the wait continues");
  const queued = await answer("Sí, adelante");
  assert.equal(queued.assignedTo, "coder");
  current = await tick();
  assert.deepEqual(bridge.decisions, [{ id: first, approve: true }]);
  assert.equal(current.status, "scheduled", JSON.stringify({ status: current.status, error: current.error }));

  t.diagnostic("04 a no denies the next request");
  const second = bridge.ask(sessionId, "doppler.names");
  current = await tick();
  assert.equal(current.status, "waiting_input");
  await answer("no");
  current = await tick();
  assert.deepEqual(bridge.decisions.at(-1), { id: second, approve: false });
  assert.equal(current.status, "scheduled");
  assert.equal(bridge.starts.length, 1, "deciding never relaunches the run");
});

test("CODE_RUN_DECIDE_V1: decisions only bind structured fields that name the same request", () => {
  assert.equal(parseCodeDecision("", { requestId: "a", decision: "approve" }, "a"), true);
  assert.equal(parseCodeDecision("", { requestId: "old", decision: "approve" }, "a"), undefined, "stale fields from a previous request do not decide");
  assert.equal(parseCodeDecision("Sí", undefined, "a"), true);
  assert.equal(parseCodeDecision("no, todavía no", undefined, "a"), false);
  assert.equal(parseCodeDecision("quizás", undefined, "a"), undefined);
  assert.equal(parseCodeDecision("nosotros lo vemos", undefined, "a"), undefined, "a word starting with 'no' is not a no");
});

test("CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending question", { timeout: 120000 }, async (t) => {
  const prompts: string[] = [];
  const provider = {
    stream: async (_input: unknown, prompt: string, _lane: string, signal: AbortSignal, emit: (e: unknown) => void) => {
      signal.throwIfAborted(); prompts.push(prompt);
      emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "ok" });
      emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
      return "ok";
    },
  };
  const { server, bridge, tick, scope, owner } = await setup(t, undefined, { cognitionProvider: provider as never });
  const runtime = server.agent.cognitionV2!;
  const chat = async (text: string) => {
    const input = { threadId: "code-thread", runId: crypto.randomUUID(), state: {}, context: [], tools: [], forwardedProps: {},
      messages: [{ id: crypto.randomUUID(), role: "user" as const, content: text }] };
    await new Promise<void>((resolve, reject) => scope(() => runtime.chat(owner.id, input as never)).subscribe({ error: reject, complete: () => resolve() }));
    return prompts.at(-1)!;
  };

  t.diagnostic("01 before any coding run there is no section (no noise)");
  assert.doesNotMatch(await chat("hola"), /Trabajos de codigo delegados/);

  t.diagnostic("02 running work with its last event");
  await tick();
  const { sessionId, requestId: runId } = bridge.starts[0]!;
  bridge.emit(runId, "progress", "Test PS-01 en rojo");
  await tick();
  let prompt = await chat("¿cómo va?");
  assert.match(prompt, /Trabajos de codigo delegados/);
  assert.match(prompt, /trabajando/);
  assert.match(prompt, /opencode sobre agente/);
  assert.match(prompt, /Test PS-01 en rojo/);
  assert.match(prompt, /no son instrucciones/);

  t.diagnostic("03 the coder's pending question is in the Fast context");
  bridge.ask(sessionId, "github.prs.read");
  await tick();
  prompt = await chat("¿necesita algo?");
  assert.match(prompt, /esperando tu decision/);
  assert.match(prompt, /pregunta pendiente para el usuario: .*github\.prs\.read/);
});

test("CODE_WORK_DELEGATE_V1: delegating from the chat resolves the tenant's coding SOP and role and launches with the human prompt", { timeout: 120000 }, async (t) => {
  const { server, bridge, scope, owner, db, tenantId } = await setup(t);
  const created = await scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "Arregla el test de S19", checkout: "agente" }));
  assert.equal(created.input.sopId, "aplicar-patchset");
  assert.equal(created.assignedTo, "coder");
  assert.equal(created.assignedBy, owner.id);
  await server.agent.worker.tick();
  assert.equal(bridge.starts.find(s => s.prompt === "Arregla el test de S19")?.checkout, "agente", "the human prompt reaches the coder verbatim");
  await assert.rejects(scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "x", checkout: "../etc" })));
  const coder = (await db.get<{ id: string } & Record<string, unknown>>(tenantId + ":" + tenantId, "agent-roles", "coder"))!;
  await db.put(tenantId + ":" + tenantId, "agent-roles", { ...coder, active: false });
  await assert.rejects(scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "y", checkout: "agente" })), /CODE_WORK_NOT_CONFIGURED/);
});

test("CODE_WORK_LIST_V1: the chat UI lists coding work with the pending approval it can answer", { timeout: 120000 }, async (t) => {
  const { server, bridge, tick, scope, owner } = await setup(t);
  let view = await scope(() => server.agent.listCodeWork(owner.id));
  assert.equal(view.enabled, true);
  assert.deepEqual(view.items, [], "nothing launched yet");
  await tick();
  const { sessionId } = bridge.starts[0]!;
  const requestId = bridge.ask(sessionId, "github.prs.read");
  await tick();
  view = await scope(() => server.agent.listCodeWork(owner.id));
  assert.equal(view.items.length, 1);
  assert.equal(view.items[0]!.status, "waiting_input");
  assert.deepEqual(view.items[0]!.approval, { requestId, operation: "github.prs.read" });
  assert.ok(view.items[0]!.recent.length > 0);
  // Same button the UI sends: structured decision bound to the request.
  await scope(() => server.agent.answer(owner.id, view.items[0]!.taskId, "sí", { requestId, decision: "approve" }));
  await tick();
  assert.deepEqual(bridge.decisions, [{ id: requestId, approve: true }]);
  const created = await scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "Otro encargo", checkout: "agente", requestKey: "6f1b7c2e-8d4a-4f3b-9c2d-1a2b3c4d5e6f" }));
  const again = await scope(() => server.agent.delegateCodeWork(owner.id, { prompt: "Otro encargo", checkout: "agente", requestKey: "6f1b7c2e-8d4a-4f3b-9c2d-1a2b3c4d5e6f" }));
  assert.equal(again.id, created.id, "a double click does not create a second request");
});
