// CODE_RUN_GOVERNED_V1 - ver harness.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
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

