import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pencil } from "lucide-react";

export interface ResponseEdit {
  messageId: string;
  expectedContent: string;
  content: string;
}

interface Props {
  messageId: string;
  content: string;
  render: (text: string) => ReactNode;
  onCommit: (edit: ResponseEdit) => Promise<void>;
  disabled?: boolean;
}

/** Never claims persistence: the caller must resolve only after a verified commit. */
export default function InlineResponseEditor({ messageId, content, render, onCommit, disabled }: Props) {
  const [base, setBase] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const editing = base !== null;
  const conflict = editing && base !== content;
  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);
  useEffect(() => {
    const node = input.current;
    if (node) {
      node.style.height = "auto";
      node.style.height = node.scrollHeight + "px";
    }
  }, [draft, editing]);
  const close = useCallback(() => {
    setBase(null);
    setDraft("");
    setError("");
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);
  const save = useCallback(async (finish: boolean) => {
    if (busy.current || disabled || base === null || conflict || !draft.trim() || draft.length > 32000 || draft === base) return;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      await onCommit({ messageId, expectedContent: base, content: draft });
      if (finish) close();
      else setBase(draft);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar la edición");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }, [base, draft, conflict, disabled, messageId, onCommit, close]);
  useEffect(() => {
    if (!editing || saving || disabled || conflict || error || !draft.trim() || draft.length > 32000 || draft === base) return;
    const timer = window.setTimeout(() => { void save(false); }, 2500);
    return () => window.clearTimeout(timer);
  }, [editing, saving, disabled, conflict, error, draft, base, save]);
  useEffect(() => {
    if (!editing || (!saving && draft === base)) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [editing, saving, draft, base]);
  return <>
    {editing ? <>
      <textarea ref={input} aria-label="Editar respuesta" value={draft} readOnly={saving}
        maxLength={32000} onChange={event => { setDraft(event.target.value); setError(""); }}
        onKeyDown={event => {
          if (event.key === "Escape" && !saving && draft === base) { event.preventDefault(); close(); }
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); if (draft === base) close(); else void save(true); }
        }}
        style={{ display: "block", width: "100%", boxSizing: "border-box", font: "inherit", lineHeight: "inherit", color: "inherit", background: "transparent", border: 0, padding: 0, resize: "none", minHeight: "2em" }}
      />
      <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", alignItems: "center", fontSize: 12 }}>
        <span role="status">{saving ? "Guardando…" : error || conflict ? "Sin guardar" : draft === base ? "Guardado" : "Cambios pendientes"}</span>
        <button type="button" disabled={saving} onClick={close}>{draft === base ? "Cerrar" : "Descartar borrador"}</button>
        <button type="button" disabled={disabled || saving || conflict || !draft.trim() || draft === base} onClick={() => void save(true)}>{saving ? "Guardando…" : "Guardar"}</button>
      </div>
      {(conflict || error) && <span role="alert">{conflict ? "La respuesta cambió. Cancela y vuelve a abrir la edición." : error}</span>}
    </> : <>
      {render(content)}
      <button ref={trigger} type="button" disabled={disabled} title="Editar respuesta" aria-label="Editar respuesta"
        onClick={() => { setBase(content); setDraft(content); setError(""); }}
        style={{ border: 0, background: "transparent", color: "var(--v2-text-3)", padding: 6, cursor: "pointer" }}>
        <Pencil size={13} />
      </button>
    </>}
  </>;
}
