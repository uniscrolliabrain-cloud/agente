import type { InterlocutorCandidate, InterlocutorPresentation } from "../../../../packages/domain/src/transversal";
export function InterlocutorTransition({presentation,onClarify}: {presentation: InterlocutorPresentation | null; onClarify?: (candidate: InterlocutorCandidate) => void}) {
  if (!presentation) return null;
  return <div aria-live="polite" role="status">{presentation.line}</div>;
}
