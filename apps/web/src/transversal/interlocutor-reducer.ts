import type { InterlocutorPresentation, InterlocutorRef } from "../../../../packages/domain/src/transversal";
export interface InterlocutorState {
  threadId: string; current: InterlocutorRef; pending: InterlocutorRef | null;
  phase: InterlocutorPresentation["phase"] | null; revision: number; line: string;
  presentation: InterlocutorPresentation | null;
}
export function initialInterlocutorState(threadId: string, current: InterlocutorRef = {kind:"default"}, revision = 0): InterlocutorState {
  return {threadId,current,pending:null,phase:null,revision,line:"",presentation:null};
}
export function reduce(state: InterlocutorState, presentation: InterlocutorPresentation): InterlocutorState {
  if (presentation.threadId !== state.threadId || (presentation.revision !== null && presentation.revision < state.revision)) return state;
  // MT1 skeleton: transition rules implemented in MT2.
  return state;
}
