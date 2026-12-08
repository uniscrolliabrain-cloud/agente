// CODE_RUN_GOVERNED_V1 - ver harness.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./harness.ts";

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
