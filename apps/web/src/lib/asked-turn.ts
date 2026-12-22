import { sentText } from "../components/chat/sent-text";
import type { InterlocutorRef } from "../../../../packages/domain/src/transversal";
import type { ChatAttachment, ChatMessage } from "../types/api";

/** Un envío tal como se pidió, aunque en pantalla se lea otra cosa. */
export interface AskedTurn {
  id: string;
  text: string;
  attachment?: ChatAttachment;
  chosen?: InterlocutorRef;
  shownAs?: string;
}

/** La petición que hay detrás de un mensaje: la recordada si es la suya; si no, lo que se ve. */
export function requestOf(message: ChatMessage, asked: AskedTurn | null): Omit<AskedTurn, "id"> {
  if (asked?.id === message.id) return asked;
  return { text: sentText(message), ...(message.attachment ? { attachment: message.attachment } : {}) };
}
