import { getSessionRevision } from "../../api/client";
import { DraftShelf } from "./draft-shelf";

/** Edición a medias de una respuesta: el texto del que se partía y lo escrito. */
export interface ResponseDraft { base: string; text: string }
export const responseDrafts = new DraftShelf<ResponseDraft>(getSessionRevision);
