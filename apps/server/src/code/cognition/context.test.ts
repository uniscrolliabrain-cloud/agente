import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { prepareCodeContext } from "./context.ts";
const now = "2026-12-01T22:00:00Z";
const card = {
  id: "c1", tenantId: "code", owner: "founder", threadId: "s1",
  turnId: "t1", thoughtId: "e1", kind: "summary", title: "Test result",
  body: "Tests ran", confidence: 1, evidence: { thoughtIds: ["e1"] },
  attention: { primary: "tests" }, provenance: { source: "system", createdAt: now },
};
const input = { tenantId: "code", owner: "founder", sessionId: "s1", now };
describe("CODE context adapter", () => {
  it("renders session-local evidence with a bounded V1 context", () => {
    const result = prepareCodeContext({ ...input, cards: [card] });
    assert.deepEqual(result.cardRefs, [{ id: "c1", version: 1 }]);
    assert.match(result.block, /Tests ran/);
  });
  it("excludes cross-session, cross-owner, expired and consumed cards", () => {
    const result = prepareCodeContext({ ...input, cards: [
      { ...card, threadId: "s2" }, { ...card, owner: "other" },
      { ...card, tenantId: "other" }, { ...card, status: "consumed" },
      { ...card, provenance: { ...card.provenance, expiresAt: now } },
    ] });
    assert.equal(result.block, "");
  });
  it("still refuses two different eligible copies of the same revision", () => {
    assert.throws(() => prepareCodeContext({ ...input, cards: [card, { ...card, body: "Different body" }] }),
      /CODE_CONTEXT_REVISION_CONFLICT/);
  });
  it("selects the latest eligible revision without mutating input", () => {
    const cards = [card, { ...card, version: 2, body: "New result" }];
    const result = prepareCodeContext({ ...input, cards });
    assert.deepEqual(result.cardRefs, [{ id: "c1", version: 2 }]);
    assert.match(result.block, /New result/);
    assert.equal(cards[0], card);
  });
  it("limits the number of cards", () => {
    const result = prepareCodeContext({ ...input, cards: Array.from({ length: 10 }, (_, i) => ({ ...card, id: "c" + i })) });
    assert.equal(result.cardRefs.length, 3);
  });
  it("does not resurrect a superseded revision", () => {
    const result = prepareCodeContext({ ...input, cards: [card, { ...card, version: 2, status: "superseded" }] });
    assert.equal(result.block, "");
  });
  it("ranks relevant context using the V1 scorer", () => {
    const result = prepareCodeContext({ ...input, query: "migration", cards: [card, { ...card, id: "c2", title: "migration", body: "migration evidence" }] });
    assert.equal(result.cardRefs[0]?.id, "c2");
  });
});
