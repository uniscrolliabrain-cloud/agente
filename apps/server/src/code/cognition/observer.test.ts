import { describe, expect, it } from "vitest";
import { observeCodeProgress, type CodeProgress } from "./observer.ts";

const now = "2026-12-01T22:00:00Z";
const base: CodeProgress = {
  sessionId: "session-1", eventId: "event-1", engine: "pi",
  kind: "progress", message: "Working", timestamp: now,
};
describe("CODE V1 observer", () => {
  it.each(["progress", "macroturn_completed"] as const)("keeps %s silent", kind => {
    expect(observeCodeProgress({ ...base, kind }, now)).toBeUndefined();
  });
  it.each(["failed", "approval_required"] as const)("requires intervention for %s", kind => {
    expect(observeCodeProgress({ ...base, kind }, now)?.level).toBe("intervention");
  });
  it("reports campaign completion", () => {
    expect(observeCodeProgress({ ...base, kind: "campaign_completed" }, now)).toEqual({
      id: JSON.stringify(["session-1", "event-1"]), sessionId: "session-1",
      level: "milestone", message: "Working",
    });
  });
  it("rejects future or malformed events", () => {
    expect(() => observeCodeProgress({ ...base, timestamp: "2026-12-02T00:00:00Z" }, now)).toThrow();
    expect(() => observeCodeProgress({ ...base, engine: "unknown" }, now)).toThrow();
  });
  it("uses stable scoped IDs without claiming delivery deduplication", () => {
    const event = { ...base, kind: "failed" };
    expect(observeCodeProgress(event, now)).toEqual(observeCodeProgress(event, now));
    expect(observeCodeProgress({ ...event, sessionId: "session-2" }, now)?.id)
      .not.toBe(observeCodeProgress(event, now)?.id);
  });
});
