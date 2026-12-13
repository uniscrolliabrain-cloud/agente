// A04: Slow solo entrega borradores; el servidor fija empresa, proponente,
// clave y rol, y la propuesta entra por la puerta como agente, no como humano.
import test from "node:test";
import assert from "node:assert/strict";
import { proposeFromSlow } from "../../apps/server/src/engine/authority/slow-proposals.ts";
import type { OperationProposal } from "../../packages/domain/src/operation-proposal.ts";
import type { PolicyContext } from "../../apps/server/src/engine/authz/pdp.ts";

const job = { tenantId: "empresa-a", actorId: "u1", jobId: "job-1", executorRoleId: "rol" };
const draft = {
  target: { kind: "capability", capabilityId: "cap", contractDigest: "d".repeat(64) },
  input: { a: 1 }, rationale: "Conviene leer el estado",
  evidence: [{ tenantId: "empresa-a", kind: "card", id: "card-1", revision: 1 }],
};
function fakeGate() {
  const seen: { proposal: OperationProposal; ctx: PolicyContext }[] = [];
  return { seen, gate: { authorize: async (proposal: OperationProposal, ctx: PolicyContext) => {
    seen.push({ proposal, ctx });
    return { status: "denied" as const, proposalId: proposal.id, reason: "TEST" };
  } } };
}

test("Slow: el servidor completa la autoridad y la clave es estable para el mismo job", async () => {
  const a = fakeGate(), b = fakeGate();
  await proposeFromSlow(a.gate, job, [draft], { authorizedEvidence: draft.evidence as never });
  await proposeFromSlow(b.gate, job, [draft], { authorizedEvidence: draft.evidence as never });
  const { proposal, ctx } = a.seen[0]!;
  assert.deepEqual(proposal.proposer, { kind: "slow", actorId: "u1", jobId: "job-1" });
  assert.equal(proposal.tenantId, "empresa-a");
  assert.equal(proposal.authority, "none");
  assert.equal(proposal.executorRoleId, "rol");
  assert.equal(ctx.actor.kind, "agent", "Slow nunca actua como el humano");
  assert.equal(proposal.idempotencyKey, b.seen[0]!.proposal.idempotencyKey);
});

test("Slow: no puede fijar campos de autoridad, necesita evidencia de su empresa y como mucho tres propuestas", async () => {
  const { gate } = fakeGate();
  await assert.rejects(proposeFromSlow(gate, job, [{ ...draft, tenantId: "empresa-b" }]));
  await assert.rejects(proposeFromSlow(gate, job, [{ ...draft, authority: "granted" }]));
  await assert.rejects(proposeFromSlow(gate, job, [{ ...draft, evidence: [] }]));
  await assert.rejects(proposeFromSlow(gate, job, [{ ...draft, evidence: [{ ...draft.evidence[0], tenantId: "empresa-b" }] }]));
  await assert.rejects(proposeFromSlow(gate, job, [draft, draft, draft, draft]), /SLOW_PROPOSALS_LIMIT/);
});
