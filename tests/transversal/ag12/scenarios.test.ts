import { test } from "node:test";
import assert from "node:assert/strict";
import { turnOrchestrationSchema, INTERLOCUTOR_EVENT_NAME } from "../../../packages/domain/src/transversal.ts";
import type { TransversalOrchestrator } from "../../../apps/server/src/engine/transversal/ports.ts";

export type Identity = Parameters<TransversalOrchestrator["orchestrateTurn"]>[0];
export type Turn = Parameters<TransversalOrchestrator["orchestrateTurn"]>[1];
export async function assertTurn(orchestrator: TransversalOrchestrator, identity: Identity, turn: Turn) {
  return turnOrchestrationSchema.parse(await orchestrator.orchestrateTurn(identity, turn));
}
export function assertTransfer(result: Awaited<ReturnType<typeof assertTurn>>, personaId: string, previousRevision: number) {
  assert.deepEqual(result.nextInterlocutor, { kind: "persona", personaId });
  assert.equal(result.revision, previousRevision + 1);
  const connecting = result.presentations.findIndex(p => p.phase === "connecting");
  const connected = result.presentations.findIndex(p => p.phase === "connected" || p.phase === "returned");
  assert.ok(connecting >= 0 && connected > connecting);
  assert.equal(result.presentations[connected]?.revision, result.revision);
  assert.ok(result.profileDigest);
  assert.ok(result.continueWithFast);
}
test("AG12: event name remains frozen", () => {
  assert.equal(INTERLOCUTOR_EVENT_NAME, "agntia.interlocutor.v1");
});
test.todo("E01 manual and natural identity resolve to same authorized id; ambiguous, disabled and revoked targets denied");
test.todo("E02 LAIA -> Ana -> LAIA; ordered presentation, receipt, next turn retains persona");
test.todo("E04 LAIA -> Ana -> Marcos -> LAIA; authorized completed bridge segments only; no foreign actor or tenant");
test.todo("E06 offline human message durable; foreign tenant denied; duplicate does not resend");
test.todo("E07 errand to Ana while LAIA remains active; durable origin and no duplicate execution");
test.todo("E09 result survives interlocutor change and reopening; correct recipient; no unconfirmed effect presented as confirmed");
