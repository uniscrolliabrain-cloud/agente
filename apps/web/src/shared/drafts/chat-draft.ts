import { txt } from "../../i18n";
import type { ChatAttachment } from "../../types/api";
import type { AttachState } from "../attachments/useAttachment";
import type { DraftShelf } from "./draft-shelf";

export interface ChatDraft { text: string; attach: AttachState | null }
export const EMPTY_DRAFT: ChatDraft = { text: "", attach: null };

export const addSuggestion = (written: string, suggestion: string) =>
  written.trim() && !written.includes(suggestion) ? `${written.trimEnd()}\n${suggestion}` : written.trim() ? written : suggestion;

export const threadKey = (threadId: string | null) => threadId ?? "";

export function setDraftText(shelf: DraftShelf<ChatDraft>, key: string, next: string | ((previous: string) => string)): void {
  const draft = shelf.get(key) ?? EMPTY_DRAFT;
  const text = typeof next === "function" ? next(draft.text) : next;
  if (text !== draft.text) put(shelf, key, { ...draft, text });
}
export function clearAttachment(shelf: DraftShelf<ChatDraft>, key: string): void {
  const draft = shelf.get(key);
  if (draft?.attach) put(shelf, key, { ...draft, attach: null });
}
/** El archivo llega a la conversación en la que se eligió, aunque ya se esté mirando otra. */
export async function attachFile(shelf: DraftShelf<ChatDraft>, key: string, file: File, upload: (file: File) => Promise<ChatAttachment>): Promise<void> {
  const mine: AttachState = { kind: "uploading", file };
  put(shelf, key, { ...(shelf.get(key) ?? EMPTY_DRAFT), attach: mine });
  // Si se quitó, se cambió por otro o se cerró la sesión, el resultado ya no cuenta.
  const settle = (attach: AttachState) => {
    const draft = shelf.get(key);
    if (draft?.attach === mine) put(shelf, key, { ...draft, attach });
  };
  try { settle({ kind: "ready", file, attachment: await upload(file) }); }
  catch (err) { settle({ kind: "error", file, message: err instanceof Error ? err.message : txt("Error al subir") }); }
}
/** Lo escrito antes de que hubiera conversación pasa a la primera que se abre, si está vacía. */
export function adoptDraft(shelf: DraftShelf<ChatDraft>, key: string): void {
  const loose = shelf.get("");
  if (!loose || shelf.get(key)) return;
  shelf.set("", undefined);
  shelf.set(key, loose);
}
function put(shelf: DraftShelf<ChatDraft>, key: string, draft: ChatDraft): void {
  shelf.set(key, draft.text || draft.attach ? draft : undefined);
}
