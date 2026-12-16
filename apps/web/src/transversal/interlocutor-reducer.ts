import type { InterlocutorPresentation, InterlocutorRef } from "../../../../packages/domain/src/transversal.ts";
export interface InterlocutorState {
  threadId: string; current: InterlocutorRef; pending: InterlocutorRef | null;
  phase: InterlocutorPresentation["phase"] | null; revision: number; line: string;
  presentation: InterlocutorPresentation | null;
  settledProposalIds: readonly string[];
}
export function initialInterlocutorState(threadId: string, current: InterlocutorRef = {kind:"default"}, revision = 0): InterlocutorState {
  return {threadId,current,pending:null,phase:null,revision,line:"",presentation:null,settledProposalIds:[]};
}
function sameRef(a: InterlocutorRef, b: InterlocutorRef): boolean {
  return a.kind === "default" ? b.kind === "default" :
    a.kind === "persona" ? b.kind === "persona" && a.personaId === b.personaId :
    b.kind === "human" && a.actorId === b.actorId;
}
export function reduce(state: InterlocutorState, p: InterlocutorPresentation): InterlocutorState {
  if (p.threadId !== state.threadId || (p.revision !== null && p.revision < state.revision)) return state;
  if (p.proposalId && state.settledProposalIds.includes(p.proposalId)) return state;
  const confirmed = p.phase === "connected" || p.phase === "returned";
  if (confirmed && (!p.proposalId || !p.to || p.revision === null || p.revision <= state.revision)) return state;
  if (!confirmed && p.revision !== null) return state;
  if (p.phase === "connecting" && (!p.proposalId || !p.to)) return state;
  const active = state.phase === "connecting" || state.phase === "resolving";
  const activeId = active ? state.presentation?.proposalId : null;
  if (activeId && p.proposalId === activeId) {
    if (state.phase === "connecting" && p.phase === "resolving") return state;
    if (confirmed && state.pending && p.to && !sameRef(state.pending,p.to)) return state;
  }
  // An unrelated transient event cannot overwrite an active proposal.
  // A strictly newer durable confirmation may recover a missed stream event.
  if (activeId && p.proposalId !== activeId && !confirmed) return state;
  if (JSON.stringify(state.presentation) === JSON.stringify(p)) return state;
  const terminal = confirmed || p.phase === "denied";
  const retired = [...state.settledProposalIds];
  if (terminal && p.proposalId) retired.push(p.proposalId);
  if (confirmed && activeId && activeId !== p.proposalId) retired.push(activeId);
  return {
    ...state,
    current: confirmed && p.to ? p.to : state.current,
    revision: confirmed && p.revision !== null ? p.revision : state.revision,
    pending: p.phase === "connecting" || p.phase === "resolving" ? p.to : null,
    phase:p.phase,line:p.line,presentation:p,
    settledProposalIds: retired.slice(-256),
  };
}

/** End a correlated stream without treating a pending transition as a receipt.
 * A fresh authenticated snapshot is required before another turn on interruption. */
export function endInterlocutorRun(state: InterlocutorState): InterlocutorState {
  if (state.phase !== "connecting" && state.phase !== "resolving") return state;
  const id = state.presentation?.proposalId;
  return {...state,pending:null,phase:null,line:"",presentation:null,
    settledProposalIds:id ? [...state.settledProposalIds,id].slice(-256) : state.settledProposalIds};
}
/** Reconcile only an authenticated, already scope-checked server snapshot. */
export function reconcileInterlocutor(state: InterlocutorState, snapshot: {threadId:string;current:InterlocutorRef;revision:number}): InterlocutorState {
  if (snapshot.threadId !== state.threadId || snapshot.revision < state.revision) return state;
  if (snapshot.revision === state.revision && !sameRef(snapshot.current,state.current)) return state;
  if (snapshot.revision === state.revision) return endInterlocutorRun(state);
  return {...endInterlocutorRun(state),current:snapshot.current,revision:snapshot.revision,pending:null,phase:null,line:"",presentation:null};
}
