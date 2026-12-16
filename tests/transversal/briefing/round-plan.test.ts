import test from "node:test";
import assert from "node:assert/strict";
import { planBriefingRound } from "../../../apps/server/src/engine/transversal/briefing/round-plan.ts";

const allowed = ["laia", "marcos", "antonio"];
const proposal = (participants: string[]) => ({ authority: "none" as const, participants });

test("preserves the proposed order without mutating input", () => {
  const input = proposal(["marcos", "laia"]);
  assert.deepEqual(planBriefingRound(input, allowed), [
    {personaId:"marcos",ordinal:1},{personaId:"laia",ordinal:2},
  ]);
  assert.deepEqual(input.participants, ["marcos", "laia"]);
});
test("empty round returns control to the human", () => {
  assert.deepEqual(planBriefingRound(proposal([]), allowed), []);
});
test("rejects unavailable identities rather than silently dropping them", () => {
  assert.throws(() => planBriefingRound(proposal(["laia","other"]), allowed), /BRIEFING_PARTICIPANT_DENIED/);
});
test("rejects duplicate participants", () => {
  assert.throws(() => planBriefingRound(proposal(["laia","laia"]), allowed), /BRIEFING_DUPLICATE_PARTICIPANT/);
});
test("rejects over-budget rounds", () => {
  assert.throws(() => planBriefingRound(proposal(["laia","marcos"]), allowed, 1), /BRIEFING_ROUND_BUDGET/);
  assert.throws(() => planBriefingRound(proposal([]), allowed, 8), /BRIEFING_ROUND_BUDGET/);
});
test("rejects authority asserted by the proposal", () => {
  assert.throws(() => planBriefingRound({authority:"granted" as "none",participants:["laia"]}, allowed), /BRIEFING_PROPOSAL_AUTHORITY/);
});
