import { INTERLOCUTOR_EVENT_NAME, interlocutorPresentationSchema, type InterlocutorPresentation } from "../../../../packages/domain/src/transversal.ts";
import type { AgUiEvent } from "../api/chat-stream.ts";
export function parseInterlocutorEvent(event: AgUiEvent): InterlocutorPresentation | null {
  if (event.type !== "CUSTOM" || event.name !== INTERLOCUTOR_EVENT_NAME) return null;
  const parsed = interlocutorPresentationSchema.safeParse(event.value);
  return parsed.success ? parsed.data : null;
}
