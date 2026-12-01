import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { assessCodeFocus } from "./focus.ts";
const base = {
  sessionId: "session-1", goal: "repair tests", timestamp: "2026-12-01T22:00:00Z",
  targets: [{ ref: "tests/code.test.ts", weight: 1 }],
};
describe("CODE attention adapter", () => {
  it("uses V1 overlap for matching evidence", () => {
    const result = assessCodeFocus({ ...base, observed: base.targets });
    assert.equal(result.overlap, 1);
    assert.equal(result.status, "aligned");
  });
  it("flags distinct observed resources for review only", () => {
    const result = assessCodeFocus({ ...base, observed: [{ ref: "docs/unrelated.md", weight: 1 }] });
    assert.equal(result.overlap, 0);
    assert.equal(result.status, "review_focus");
  });
  it("does not mistake absence of telemetry for deviation", () => {
    assert.equal(assessCodeFocus({ ...base, observed: [] }).status, "insufficient_evidence");
  });
  it("rejects duplicate or invalid weights", () => {
    assert.throws(() => assessCodeFocus({ ...base, observed: [...base.targets, ...base.targets] }));
    assert.throws(() => assessCodeFocus({ ...base, observed: [{ ref: "x", weight: 2 }] }));
  });
});
