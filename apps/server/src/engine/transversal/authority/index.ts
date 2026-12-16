import type { TransferAuthority, TransversalClock } from "../ports.ts";
import { digest } from "../../cognition/v2/storage.ts";
import { transferProposalSchema, transferDecisionSchema } from "../../../../../../packages/domain/src/transversal.ts";
import type { TransferDecision, TransferProposal, InterlocutorCandidate, TransversalErrorCode } from "../../../../../../packages/domain/src/transversal.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";

export function transferProfileDigest(profile: unknown, professionalContext: unknown): string {
  return digest({ profile, professionalContext });
}
/** createdAt changes when an interrupted turn is retried; it is not part of what was decided. */
function proposalDigest({ createdAt: _createdAt, ...stable }: TransferProposal): string { return digest(stable); }
type Target = { status: "missing" | "disabled" | "unauthorized" } | { status: "authorized"; profileDigest: string | null };
export interface AuthorityDependencies {
  clock: TransversalClock;
  current(identity: CognitiveIdentity): Promise<boolean>;
  policy(identity: CognitiveIdentity, proposal: TransferProposal): Promise<boolean>;
  target(identity: CognitiveIdentity, proposal: TransferProposal): Promise<Target>;
  options(identity: CognitiveIdentity, proposal: TransferProposal): Promise<InterlocutorCandidate[]>;
  /** Must atomically bind request digest, decision and audit, scoped to tenant and actor. */
  record(identity: CognitiveIdentity, key: string, requestDigest: string, decision: TransferDecision): Promise<TransferDecision>;
}

export function createTransferAuthority(deps?: AuthorityDependencies): TransferAuthority {
  return {
    async decide(identity, raw) {
      if (!deps) throw Error("TRANSFER_AUTHORITY_UNAVAILABLE");
      const proposal = transferProposalSchema.parse(raw);
      const base = { proposalId: proposal.proposalId, decisionId: deps.clock.id("transfer"), decidedAt: deps.clock.now().toISOString() };
      const deny = (reason: TransversalErrorCode): TransferDecision => ({ ...base, status: "denied", reason });
      const finish = async (decision: TransferDecision) => transferDecisionSchema.parse(await deps.record(identity, proposal.idempotencyKey, proposalDigest(proposal), transferDecisionSchema.parse(decision)));
      // A foreign scope is refused without touching any target, idempotency key or record.
      if (proposal.tenantId !== identity.tenantId) return transferDecisionSchema.parse(deny("TENANT_MISMATCH"));
      if (proposal.actorId !== identity.actorId) return transferDecisionSchema.parse(deny("POLICY_DENIED"));
      let decision: TransferDecision;
      try {
        if (!await deps.current(identity)) decision = deny("IDENTITY_REVOKED");
        else if (!await deps.policy(identity, proposal)) decision = deny("POLICY_DENIED");
        else if (digest(proposal.from) === digest(proposal.to)) decision = deny("SAME_INTERLOCUTOR");
        else {
          const options = await deps.options(identity, proposal);
          if (proposal.intent.confidence < 0.6 || options.length > 1) {
            decision = options.length >= 2 && options.length <= 5
              ? { ...base, status: "clarify", options }
              : deny("TARGET_AMBIGUOUS");
          } else {
            const target = await deps.target(identity, proposal);
            if (target.status !== "authorized") decision = deny(target.status === "missing" ? "TARGET_NOT_FOUND" : target.status === "disabled" ? "TARGET_DISABLED" : "TARGET_NOT_AUTHORIZED");
            else if (!await deps.current(identity)) decision = deny("IDENTITY_REVOKED");
            else if (!await deps.policy(identity, proposal)) decision = deny("POLICY_DENIED");
            else if (proposal.to.kind === "persona" && !target.profileDigest) decision = deny("TARGET_NOT_AUTHORIZED");
            else decision = { ...base, status: "allowed", policyRevision: identity.policyRevision, profileDigest: target.profileDigest };
          }
        }
      } catch {
        decision = deny("POLICY_DENIED");
      }
      return finish(decision);
    },
  };
}
