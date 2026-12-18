// Briefing round composition: pure orchestration, not a runtime or authorization grant.
// No I/O, model invocation, storage, synthetic human turns or side effects.
export interface BriefingRoundProposal {
  readonly authority: "none";
  readonly participants: readonly string[];
}
export interface BriefingRoundStep {
  readonly personaId: string;
  readonly ordinal: number;
}
export function planBriefingRound(
  proposal: BriefingRoundProposal,
  authorizedPersonaIds: readonly string[],
  maxInterventions = 7,
): readonly BriefingRoundStep[] {
  if (proposal.authority !== "none") throw Error("BRIEFING_PROPOSAL_AUTHORITY");
  if (!Number.isSafeInteger(maxInterventions) || maxInterventions < 1 || maxInterventions > 7)
    throw Error("BRIEFING_ROUND_BUDGET");
  if (!Array.isArray(proposal.participants) || proposal.participants.length > 7)
    throw Error("BRIEFING_ROUND_BUDGET");
  const allowed = new Set(authorizedPersonaIds);
  const seen = new Set<string>();
  const steps: BriefingRoundStep[] = [];
  for (const personaId of proposal.participants) {
    if (typeof personaId !== "string" || !personaId || personaId.length > 200 || !allowed.has(personaId))
      throw Error("BRIEFING_PARTICIPANT_DENIED");
    if (seen.has(personaId)) throw Error("BRIEFING_DUPLICATE_PARTICIPANT");
    seen.add(personaId);
    steps.push({ personaId, ordinal: steps.length + 1 });
  }
  if (steps.length > maxInterventions) throw Error("BRIEFING_ROUND_BUDGET");
  return steps;
}
