import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { tellHearing } from "../../api/calls";
import { getSessionRevision } from "../../api/client";
import { ahead } from "../../lib/call-listen";
import type { ChatAttachment } from "../../types/api";
import { adoptDraft, attachFile, type ChatDraft, clearAttachment, EMPTY_DRAFT, setDraftText, threadKey } from "./chat-draft";
import { DraftShelf } from "./draft-shelf";

const shelf = new DraftShelf<ChatDraft>(getSessionRevision);

/** Borrador y archivo del cajón. El chat completo y el panel comparten el de cada conversación. */
export function useChatDraft(threadId: string | null, upload: (file: File) => Promise<ChatAttachment>) {
  const key = threadKey(threadId);
  const draft = useSyncExternalStore(shelf.subscribe, () => shelf.get(key) ?? EMPTY_DRAFT);
  const before = useRef(threadId);
  useLayoutEffect(() => {
    if (before.current === null && threadId !== null) adoptDraft(shelf, key);
    before.current = threadId;
  }, [threadId, key]);
  const latest = useRef(upload);
  latest.current = upload;
  const setValue = useCallback((next: string | ((previous: string) => string)) => setDraftText(shelf, key, next), [key]);
  // PRESENTER_EN_VIVO_V1 - lo que se escribe o se dicta se adelanta para ir preparando la respuesta. No se guarda.
  const forward = useMemo(() => threadId ? ahead((text) => tellHearing(threadId, text)) : null, [threadId]);
  useEffect(() => { if (draft.text) forward?.words(draft.text.slice(-4000)); else forward?.reset(); }, [draft.text, forward]);
  const actions = useMemo(() => ({
    clear: () => clearAttachment(shelf, key),
    pickFile: (file: File) => attachFile(shelf, key, file, latest.current),
  }), [key]);
  return { value: draft.text, setValue, attach: draft.attach, ...actions, blocked: draft.attach !== null && draft.attach.kind !== "ready" };
}
