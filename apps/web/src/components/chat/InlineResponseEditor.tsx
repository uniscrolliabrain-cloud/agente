import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { txt } from "../../i18n";
import { responseDrafts } from "../../shared/drafts/response-drafts";
import { formatResponseRange, type ResponseFormat } from "./response-format";
import { Pencil, Bold, Italic, Heading2, List, Quote, Code } from "lucide-react";

export interface ResponseEdit {
  messageId: string;
  expectedContent: string;
  content: string;
  selection?: { start: number; end: number; replacement: string };
}

interface Props {
  messageId: string;
  content: string;
  render: (text: string) => ReactNode;
  onCommit: (edit: ResponseEdit) => Promise<void>;
  disabled?: boolean;
}

// La textarea convierte CRLF en LF. La revisión usa el texto original.
function originalOffset(text: string, position: number): number {
  let index = 0;
  for (let count = 0; count < position && index < text.length; count++, index++) {
    if (text[index] === "\r" && text[index + 1] === "\n") index++;
  }
  return index;
}

/** Never claims persistence: the caller must resolve only after a verified commit. */
export default function InlineResponseEditor({ messageId, content, render, onCommit, disabled }: Props) {
  // RESPONSE_DRAFT_KEPT_V1 - cambiar de conversación o de pantalla no tira la edición a medias.
  const [kept] = useState(() => responseDrafts.get(messageId));
  const [base, setBase] = useState<string | null>(kept?.base ?? null);
  const [draft, setDraft] = useState(kept?.text ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<{start:number;end:number} | null>(null);
  const [preview, setPreview] = useState(false);
  const [replacement, setReplacement] = useState<NonNullable<ResponseEdit["selection"]> | null>(null);
  const busy = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const editing = base !== null;
  const conflict = editing && base !== content;
  const latest = useRef({ onCommit, disabled, content });
  latest.current = { onCommit, disabled, content };
  const quiet = useRef(Boolean(kept));
  useEffect(() => {
    // Al recuperar una edición no se abre el teclado sin que nadie lo pida.
    if (editing && !quiet.current) input.current?.focus();
    quiet.current = false;
  }, [editing]);
  useEffect(() => {
    responseDrafts.set(messageId, base !== null && draft !== base ? { base, text: draft } : undefined);
  }, [messageId, base, draft]);
  // Se guardó mientras se miraba otra conversación: ya no hay nada pendiente.
  useEffect(() => {
    if (conflict && !saving && draft === content) setBase(content);
  }, [conflict, saving, draft, content]);
  useEffect(() => {
    const node = input.current;
    if (node) {
      node.style.height = "auto";
      node.style.height = node.scrollHeight + "px";
    }
  }, [draft, editing, preview]);
  const close = useCallback(() => {
    setSelection(null);
    setPreview(false);
    setReplacement(null);
    setBase(null);
    setDraft("");
    setError("");
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);
  const save = useCallback(async (finish: boolean, range?: NonNullable<ResponseEdit["selection"]>) => {
    if (base === null) return;
    const updated = range ? base.slice(0, range.start) + range.replacement + base.slice(range.end) : draft;
    if (busy.current || latest.current.disabled || base !== latest.current.content || !updated.trim() || updated.length > 32000 || updated === base) return;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      await latest.current.onCommit({ messageId, expectedContent: base, content: updated, ...(range ? { selection: range } : {}) });
      if (finish) close();
      else setBase(draft);
    } catch (e) {
      setError(e instanceof Error ? e.message : txt("No se pudo guardar la edición"));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }, [base, draft, messageId, close]);
  useEffect(() => {
    if (!editing || replacement || saving || disabled || conflict || error || !draft.trim() || draft.length > 32000 || draft === base) return;
    const timer = window.setTimeout(() => { void save(false); }, 2500);
    return () => window.clearTimeout(timer);
  }, [editing, replacement, saving, disabled, conflict, error, draft, base, save]);
  useEffect(() => {
    if (!editing || (!saving && draft === base)) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [editing, saving, draft, base]);
  const applyFormat = (format: ResponseFormat) => {
    if (!selection || saving || disabled || conflict) return;
    const result = formatResponseRange(draft, selection.start, selection.end, format);
    if (!result || result.content.length > 32000) return;
    setDraft(result.content);
    setError("");
    setSelection({ start: result.start, end: result.end });
    requestAnimationFrame(() => { input.current?.focus(); input.current?.setSelectionRange(result.start, result.end); });
  };
  return <>
    {editing ? <>
      {!preview && selection && selection.end > selection.start && <div role="group" aria-label={txt("Formato de selección")} style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: 4, width: "fit-content", maxWidth: "100%", border: "1px solid var(--v2-border)", borderRadius: 8, marginBottom: 6 }}>
        {([{format:"bold", label:txt("Negrita"), Icon:Bold}, {format:"italic", label:txt("Cursiva"), Icon:Italic}, {format:"heading", label:txt("Título"), Icon:Heading2}, {format:"bullet", label:txt("Lista"), Icon:List}, {format:"quote", label:txt("Cita"), Icon:Quote}, {format:"code", label:txt("Código"), Icon:Code}] as const).map(({format,label,Icon}) =>
          <button key={format} type="button" disabled={saving || disabled || conflict} title={label} aria-label={label} onMouseDown={event => event.preventDefault()} onClick={() => applyFormat(format)} style={{ background:"transparent", border:0, color:"inherit", padding:8, cursor:"pointer" }}><Icon size={15}/></button>)}
      </div>}
      {import.meta.env.VITE_AGNTIA_RESPONSE_SELECTION === "true" && selection && !replacement && draft === base && !conflict &&
        <button type="button" disabled={saving || disabled} onClick={() => {
          const start = originalOffset(draft, selection.start), end = originalOffset(draft, selection.end);
          setReplacement({ start, end, replacement: draft.slice(start, end) });
        }}>{txt("Reemplazar selección")}</button>}
      {replacement && <div>
        <label>{txt("Texto de sustitución")}<textarea value={replacement.replacement} maxLength={32000} disabled={saving}
            onChange={event => setReplacement({ ...replacement, replacement: event.currentTarget.value })} />
        </label>
        <button type="button" disabled={saving} onClick={() => setReplacement(null)}>{txt("Cancelar sustitución")}</button>
        <button type="button" disabled={saving || disabled || conflict} onClick={() => void save(true, replacement)}>{txt("Guardar solo la selección")}</button>
      </div>}
      {preview ? render(draft) : <textarea ref={input} aria-label={txt("Editar respuesta")} value={draft} readOnly={saving || replacement !== null}
        maxLength={32000} onSelect={event => { const {selectionStart:start,selectionEnd:end} = event.currentTarget; setSelection(start === end ? null : {start,end}); }} onChange={event => { setDraft(event.target.value); setSelection(null); setError(""); }}
        onKeyDown={event => {
          if (event.key === "Escape" && !saving && draft === base) { event.preventDefault(); close(); }
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); if (draft === base) close(); else void save(true); }
        }}
        style={{ display: "block", width: "100%", boxSizing: "border-box", font: "inherit", lineHeight: "inherit", color: "inherit", background: "transparent", border: 0, padding: 0, resize: "none", minHeight: "2em" }}
      />}
      <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", alignItems: "center", fontSize: 12 }}>
        <button type="button" disabled={saving} onClick={() => { setPreview(v => !v); setSelection(null); }}>{preview ? txt("Editar") : txt("Vista previa")}</button>
        <span role="status">{saving ? txt("Guardando…") : error || conflict ? txt("Sin guardar") : draft === base ? txt("Guardado") : txt("Cambios pendientes")}</span>
        <button type="button" disabled={saving} onClick={close}>{draft === base ? txt("Cerrar") : txt("Descartar borrador")}</button>
        <button type="button" disabled={disabled || saving || conflict || !draft.trim() || draft === base} onClick={() => void save(true)}>{saving ? txt("Guardando…") : txt("Guardar")}</button>
      </div>
      {(conflict || error) && <span role="alert">{conflict ? txt("La respuesta cambió. Cancela y vuelve a abrir la edición.") : error}</span>}
    </> : <>
      {render(content)}
      <button ref={trigger} type="button" disabled={disabled} title={txt("Editar respuesta")} aria-label={txt("Editar respuesta")}
        onClick={() => { setBase(content); setDraft(content); setError(""); }}
        style={{ border: 0, background: "transparent", color: "var(--v2-text-3)", padding: 6, cursor: "pointer" }}>
        <Pencil size={13} />
      </button>
    </>}
  </>;
}
