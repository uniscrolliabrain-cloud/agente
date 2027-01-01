import { txt } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import type { ChatAttachment } from "../../types/api";

export type AttachState =
  | { kind: "uploading"; file: File }
  | { kind: "ready"; file: File; attachment: ChatAttachment }
  | { kind: "error"; file: File; message: string };

// Single attachment contract, shared by composers. Removing/replacing a file
// invalidates its outstanding upload result; it does not delete server data.
export function useAttachment(upload: (file: File) => Promise<ChatAttachment>) {
  const [attach, setAttach] = useState<AttachState | null>(null);
  const generation = useRef(0);
  useEffect(() => () => { generation.current += 1; }, []);
  const clear = () => {
    generation.current += 1;
    setAttach(null);
  };
  const pickFile = async (file: File) => {
    const current = ++generation.current;
    setAttach({ kind: "uploading", file });
    try {
      const attachment = await upload(file);
      if (current === generation.current) setAttach({ kind: "ready", file, attachment });
    } catch (err) {
      if (current === generation.current) setAttach({ kind: "error", file, message: err instanceof Error ? err.message : txt("Error al subir") });
    }
  };
  const blocked = attach !== null && attach.kind !== "ready";
  return { attach, clear, pickFile, blocked };
}
