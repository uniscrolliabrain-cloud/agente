// CODE_WORK_UI_V1 - logica pura de la vista de trabajos de codigo del chat.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isActive, needsDecision, ordered, pollInterval, statusLabel, tone, type CodeWorkLike } from "../apps/web/src/components/code-work/model.ts";

type CodeWorkItem = CodeWorkLike & { taskId: string; title: string; recent: string[] };

const item = (over: Partial<CodeWorkItem>): CodeWorkItem => ({ taskId: "t", title: "x", status: "scheduled", updatedAt: "2026-12-08T10:00:00Z", recent: [], ...over });

test("a pending approval is what the user sees first and polls fastest", () => {
  const asking = item({ taskId: "a", status: "waiting_input", approval: { requestId: "r", operation: "github.prs.read" } });
  const running = item({ taskId: "b", status: "scheduled", updatedAt: "2026-12-08T11:00:00Z" });
  const done = item({ taskId: "c", status: "succeeded", updatedAt: "2026-12-08T12:00:00Z" });
  assert.deepEqual(ordered([done, running, asking]).map(i => i.taskId), ["a", "b", "c"]);
  assert.equal(pollInterval([asking, running]), 5000);
  assert.equal(pollInterval([running, done]), 10000);
  assert.equal(pollInterval([done]), 60000);
  assert.equal(tone(asking), "attention");
  assert.equal(tone(item({ status: "failed" })), "error");
});

test("waiting without a bound approval is not a decision the UI can answer", () => {
  assert.equal(needsDecision(item({ status: "waiting_input" })), false);
  assert.equal(isActive(item({ status: "waiting_input" })), true);
});

test("finished is never shown as accepted", () => {
  assert.match(statusLabel("succeeded"), /sin revisar/);
  assert.equal(statusLabel("scheduled"), "Trabajando");
});
