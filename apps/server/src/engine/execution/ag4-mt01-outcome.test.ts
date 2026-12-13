import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyAdapterFailure, hasExplicitUncertainty, RuntimeStepFailure, runtimeFailureDisposition } from "./outcome.ts";
import { defaultIsRetryable, retryWithBackoff } from "../retry.ts";
import { HttpCodeBridge } from "./code-run.ts";
import { resetForRequeue } from "../dead-letter.ts";
import type { AgentTask } from "../../../../../packages/domain/src/agent.ts";

test("uncertain effects dominate transient status and custom retry predicates", async () => {
  const err = Object.assign(new Error("network timeout"), { status: 503, outcomeUnknown: true });
  assert.equal(defaultIsRetryable(err), false);
  assert.equal(classifyAdapterFailure(err).retrySafe, false);
  let calls = 0;
  await assert.rejects(retryWithBackoff(async () => { calls++; throw err; }, {
    maxAttempts: 3, baseMs: 1, maxMs: 1, isRetryable: () => true,
  }), err);
  assert.equal(calls, 1);
});

test("reconciliation disposition survives legacy code-based procedure handling", () => {
  const error = new RuntimeStepFailure("receipt unavailable", "reconcile");
  assert.equal(error.code, "outcome_unknown");
  assert.equal(hasExplicitUncertainty(error), true);
  assert.equal(runtimeFailureDisposition(error), "reconcile");
  assert.equal(runtimeFailureDisposition(new RuntimeStepFailure("fenced no effect", "retry_safe")), "retry_safe");
  assert.equal(hasExplicitUncertainty({ code: "outcome_accepted" }), true);
});

const input = {requestId:"07feec93-78ba-5b58-a310-0ef6bec4c003",sessionId:"task-test",prompt:"test",checkout:"test",engine:"opencode" as const};
test("ambiguous bridge 500 is not safe to retry; explicit busy is", async () => {
  const make = (status: number, error: string) => new HttpCodeBridge("https://example.invalid", "test",
    async () => new Response(JSON.stringify({error}), {status}));
  await assert.rejects(make(500, "internal").start(input), error => {
    assert.equal(classifyAdapterFailure(error).retrySafe, false);
    return true;
  });
  await assert.rejects(make(409, "busy").start(input), error => {
    assert.equal(classifyAdapterFailure(error).retrySafe, true);
    return true;
  });
  await assert.rejects(make(409, "code_request_conflict").start(input), error => {
    assert.equal(classifyAdapterFailure(error).retrySafe, false);
    return true;
  });
});

test("DLQ cannot mint new effect identities before reconciliation", () => {
  assert.throws(() => resetForRequeue({state:{reconciliationRequired:true}} as unknown as AgentTask), /TASK_RECONCILIATION_REQUIRED/);
});
