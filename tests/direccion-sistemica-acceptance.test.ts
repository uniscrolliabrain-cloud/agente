import assert from "node:assert/strict";
import { test } from "node:test";

// Acceptance fixture identifiers only: no membership, authorization or
// evidence is fabricated. MT02 binds these to real server producers.
export const acceptanceFixture = {
  actorId: "synthetic-owner",
  companies: ["synthetic-company-a", "synthetic-company-b"],
  threadId: "same-thread",
  resourceId: "same-customer-method",
  initialRevision: "r1",
  correctedRevision: "r2",
  exercise: "Relaciones / Clientes",
  workspace: "Proyectos",
} as const;

test("Dirección sistémica: fixture requires distinct companies and identical logical resource IDs", () => {
  const [a,b] = acceptanceFixture.companies;
  assert.notEqual(String(a), String(b));
  const targets = [a,b].map(tenantId => ({
    tenantId, actorId: acceptanceFixture.actorId,
    threadId: acceptanceFixture.threadId, resourceId: acceptanceFixture.resourceId,
  }));
  assert.equal(targets[0].actorId, targets[1].actorId);
  assert.equal(targets[0].threadId, targets[1].threadId);
  assert.equal(targets[0].resourceId, targets[1].resourceId);
});

test.todo("real authenticated Cuaderno revision r1 -> LAIA receipt with resolved source");
test.todo("navigate during stream: original turn remains fixed; next turn uses workspace in same authorized thread");
test.todo("human correction confirms exact revision r2; subsequent consultation never recovers revoked r1");
test.todo("inspect compiled operation using kernel and runtime preparation: zero tasks/reviews/claims/effect receipts/connectors");
test.todo("manual workspace result has authenticated author, revision and manual provenance");
test.todo("second company same actor/thread/resource IDs: no foreign context, cache or sources");
test.todo("mutating caller input after runtime.chat invocation cannot change the admitted turn");
