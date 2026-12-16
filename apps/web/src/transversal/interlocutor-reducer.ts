import type { InterlocutorPresentation, InterlocutorRef } from "../../../../packages/domain/src/transversal";
export interface InterlocutorState {
  threadId: string; current: InterlocutorRef; pending: InterlocutorRef | null;
  phase: InterlocutorPresentation["phase"] | null; revision: number; line: string;
  presentation: InterlocutorPresentation | null;
  settledProposalIds: readonly string[];
}
export function initialInterlocutorState(threadId: string, current: InterlocutorRef = {kind:"default"}, revision = 0): InterlocutorState {
  return {threadId,current,pending:null,phase:null,revision,line:"",presentation:null,settledProposalIds:[]};
}
export function reduce(state: InterlocutorState, p: InterlocutorPresentation): InterlocutorState {
  if (p.threadId !== state.threadId || (p.revision !== null && p.revision < state.revision)) return state;
  if (p.proposalId && state.settledProposalIds.includes(p.proposalId)) return state;
  const confirmed = p.phase === "connected" || p.phase === "returned";
  if (confirmed && (!p.to || p.revision === null || p.revision <= state.revision)) return state;
  if (!confirmed && p.revision !== null) return state;
  if (JSON.stringify(state.presentation) === JSON.stringify(p)) return state;
  const terminal = confirmed || p.phase === "denied";
  return {
    ...state,
    current: confirmed && p.to ? p.to : state.current,
    revision: confirmed && p.revision !== null ? p.revision : state.revision,
    pending: p.phase === "connecting" || p.phase === "resolving" ? p.to : null,
    phase:p.phase,line:p.line,presentation:p,
    settledProposalIds: terminal && p.proposalId ? [...state.settledProposalIds,p.proposalId] : state.settledProposalIds,
  };
}
