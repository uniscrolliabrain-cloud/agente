import { txt } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import type { ChatAttachment } from "../../types/api";
import type { AttachState } from "./useAttachment";

export type AttachmentItem = AttachState & { key: string };
export const MAX_CHAT_ATTACHMENTS = 5;

export function useAttachments(upload: (file: File) => Promise<ChatAttachment>) {
  const [items, setItems] = useState<AttachmentItem[]>([]);
  const current = useRef<AttachmentItem[]>([]);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; current.current = []; };
  }, []);
  function publish(next: AttachmentItem[]) {
    current.current = next;
    if (mounted.current) setItems(next);
  }
  function remove(key: string) {
    publish(current.current.filter(item => item.key !== key));
  }
  function clear() { publish([]); }
  async function add(files: readonly File[]) {
    if (!mounted.current || !files.length) return;
    if (current.current.length + files.length > MAX_CHAT_ATTACHMENTS) {
      throw new Error("Máximo de cinco archivos por mensaje");
    }
    const batch: AttachmentItem[] = files.map(file => ({ key: crypto.randomUUID(), kind: "uploading", file }));
    publish([...current.current, ...batch]);
    // Sequential upload bounds concurrent network and server processing.
    for (const item of batch) {
      if (!mounted.current || !current.current.some(x => x.key === item.key)) continue;
      let next: AttachmentItem;
      try {
        const attachment = await upload(item.file);
        next = { key: item.key, kind: "ready", file: item.file, attachment };
      } catch (error) {
        next = { key: item.key, kind: "error", file: item.file, message: error instanceof Error ? error.message : txt("Error al subir") };
      }
      if (mounted.current && current.current.some(x => x.key === item.key)) {
        publish(current.current.map(x => x.key === item.key ? next : x));
      }
    }
  }
  return {
    items, add, remove, clear,
    blocked: items.some(item => item.kind !== "ready"),
    ready: items.flatMap(item => item.kind === "ready" ? [item.attachment] : []),
  };
}
