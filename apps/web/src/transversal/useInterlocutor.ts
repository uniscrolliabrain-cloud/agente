import { useCallback, useEffect, useState } from "react";
import type { InterlocutorRef } from "../../../../packages/domain/src/transversal";
import type { AgUiEvent } from "../api/chat-stream";
import { initialInterlocutorState, reduce } from "./interlocutor-reducer";
import { parseInterlocutorEvent } from "./custom-event";
export function useInterlocutor(threadId: string, current: InterlocutorRef, revision: number) {
  const [state,setState] = useState(() => initialInterlocutorState(threadId,current,revision));
  const key = current.kind === "persona" ? current.personaId : current.kind === "human" ? current.actorId : "";
  useEffect(() => { setState(initialInterlocutorState(threadId,current,revision)); }, [threadId,current.kind,key,revision]);
  const onAgUiEvent = useCallback((event: AgUiEvent) => { const p = parseInterlocutorEvent(event); if(p) setState(s => reduce(s,p)); }, []);
  const visible = state.threadId === threadId ? state : initialInterlocutorState(threadId,current,revision);
  return { onAgUiEvent, personaIdForNextTurn: visible.current.kind === "persona" ? visible.current.personaId : undefined, presentation: visible.presentation };
}
