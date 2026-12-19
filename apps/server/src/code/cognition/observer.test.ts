import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { observeCodeProgress, type CodeProgress } from "./observer.ts";
const now = "2026-12-01T22:00:00Z";
const base: CodeProgress = { sessionId: "session-1", eventId: "event-1", engine: "pi", kind: "progress", message: "Working", timestamp: now };
describe("CODE V1 observer", () => {
  for (const kind of ["progress", "macroturn_completed"] as const) {
    it("keeps " + kind + " silent", () => assert.equal(observeCodeProgress({ ...base, kind }, now), undefined));
  }
  for (const kind of ["failed", "approval_required"] as const) {
    it("requires intervention for " + kind, () => assert.equal(observeCodeProgress({ ...base, kind }, now)?.level, "intervention"));
  }
  it("reports campaign completion", () => {
    assert.deepEqual(observeCodeProgress({ ...base, kind: "campaign_completed" }, now), {
      id: JSON.stringify(["session-1", "event-1"]), sessionId: "session-1", level: "milestone", message: "Working",
    });
  });
  it("rejects future or malformed events", () => {
    assert.throws(() => observeCodeProgress({ ...base, timestamp: "2026-12-02T00:00:00Z" }, now));
    assert.throws(() => observeCodeProgress({ ...base, engine: "unknown" }, now));
  });
  it("accepts Codex lifecycle events", () => {
    assert.equal(observeCodeProgress({ ...base, engine: "codex", kind: "progress" }, now), undefined);
    assert.equal(observeCodeProgress({ ...base, engine: "codex", kind: "failed" }, now)?.level, "intervention");
  });
  it("uses stable scoped IDs", () => {
    const event = { ...base, kind: "failed" };
    assert.deepEqual(observeCodeProgress(event, now), observeCodeProgress(event, now));
    assert.notEqual(observeCodeProgress({ ...event, sessionId: "session-2" }, now)?.id, observeCodeProgress(event, now)?.id);
  });
});
