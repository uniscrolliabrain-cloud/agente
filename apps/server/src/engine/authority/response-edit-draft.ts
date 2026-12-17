import { operationDraftSchema, type OperationDraft } from "./slow-proposals.ts";
import { projectResponseEdit, responseEditProposalSchema, type ResponseEditSnapshot } from "../response-edit-patch.ts";

/** Trusted binding supplied by the existing Slow worker, never by model output.
 * The target must have been resolved from the published tenant capability bundle.
 * This adapter neither publishes a capability nor authorizes or executes it.
 */
export interface ResponseEditDraftBinding {
  snapshot: ResponseEditSnapshot;
  target: { kind: "capability"; capabilityId: "response_edit"; contractDigest: string };
  evidence: OperationDraft["evidence"];
  selection: { start: number; end: number };
}

export function buildResponseEditDraft(binding: ResponseEditDraftBinding, raw: unknown, rationale: string): OperationDraft {
  const proposal = responseEditProposalSchema.parse(raw);
  const { start, end } = binding.selection;
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > binding.snapshot.content.length)
    throw Error("RESPONSE_EDIT_SELECTION_INVALID");
  if (proposal.patches.some(p => p.start < start || p.end > end))
    throw Error("RESPONSE_EDIT_OUTSIDE_SELECTION");
  projectResponseEdit(binding.snapshot, proposal);
  if (binding.target.capabilityId !== "response_edit" || binding.target.kind !== "capability")
    throw Error("RESPONSE_EDIT_TARGET_INVALID");
  return operationDraftSchema.parse({
    target: binding.target,
    input: { proposal, selection: { start, end } },
    rationale,
    evidence: binding.evidence,
  });
}
