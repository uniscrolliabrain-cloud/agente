// TRANSVERSAL_V3 - con quién hablas ahora mismo, en cualquiera de los chats de la web.
import { txt } from "../i18n";
import type { InterlocutorCandidate, InterlocutorPresentation } from "../../../../packages/domain/src/transversal";
import { InterlocutorTransition } from "./InterlocutorTransition";

export interface ChatInterlocutor {
  name: string | null;
  presentation: InterlocutorPresentation | null;
  clarify: (candidate: InterlocutorCandidate) => void;
}
export function InterlocutorLine({ interlocutor, streaming }: { interlocutor: ChatInterlocutor; streaming: boolean }) {
  if (interlocutor.presentation)
    return <InterlocutorTransition presentation={interlocutor.presentation} {...(streaming ? {} : { onClarify: interlocutor.clarify })} />;
  return interlocutor.name ? <div className="interlocutor-line" data-laia={/^laia$/i.test(interlocutor.name) || undefined} style={{ fontSize: 12, color: "var(--v2-text-3)" }}>{txt("Hablas con")}{" "}{interlocutor.name}.</div> : null;
}
