import { useCallback, useState } from "react";
import type { InterlocutorRef } from "../../../../packages/domain/src/transversal";
import type { AgUiEvent } from "../api/chat-stream";
import { initialInterlocutorState, reduce } from "./interlocutor-reducer";
import { parseInterlocutorEvent } from "./custom-event";
export function useInterlocutor(threadId: string, current: InterlocutorRef, revision: number, sessionKey: string | number = "") {
  const identity = JSON.stringify([sessionKey,threadId,current,revision]);
  const fresh = () => ({identity,state:initialInterlocutorState(threadId,current,revision)});
  const [stored,setStored] = useState(fresh);
  // Synchronous render reset prevents a previous session or snapshot being displayed.
  if(stored.identity !== identity) setStored(fresh());
  const visible = stored.identity === identity ? stored.state : fresh().state;
  const onAgUiEvent = useCallback((event: AgUiEvent) => {
    const p = parseInterlocutorEvent(event);
    if(p) setStored(s => s.identity === identity ? {...s,state:reduce(s.state,p)} : s);
  }, [identity]);
  return { onAgUiEvent, personaIdForNextTurn: visible.current.kind === "persona" ? visible.current.personaId : undefined, current:visible.current, revision:visible.revision, presentation:visible.presentation };
}
