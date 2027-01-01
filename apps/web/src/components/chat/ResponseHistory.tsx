import { useState } from "react";
import { txt } from "../../i18n";
import { History } from "lucide-react";
import type { ResponseRevisionSeries } from "../../api/threads";
import type { ResponseEdit } from "./InlineResponseEditor";

export default function ResponseHistory({ series, onRestore }: { series: ResponseRevisionSeries; onRestore?: (edit: ResponseEdit) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const versions = [{ id: "original", content: series.originalContent, createdAt: "" }, ...series.revisions];
  const latest = versions[versions.length - 1]!;
  const target = versions.find(v => v.id === selected);
  const restore = async () => {
    if (!onRestore || !target || busy || target.content === latest.content) return;
    setBusy(true);
    setError("");
    try {
      await onRestore({ messageId: series.messageId, expectedContent: latest.content, content: target.content });
      setOpen(false);
      setSelected(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : txt("No se pudo restaurar"));
    } finally { setBusy(false); }
  };
  return <div style={{ fontSize: 12, marginTop: 4 }}>
    <button type="button" aria-expanded={open} onClick={() => setOpen(v => !v)} style={{ background: "transparent", border: 0, color: "var(--v2-text-3)", display: "inline-flex", alignItems: "center", gap: 5 }}>
      <History size={13} /> {" "}{txt("Editado ·")}{" "}{series.revisions.length}
    </button>
    {open && <div>
      <label>{txt("Versión")}{" "}<select value={selected ?? latest.id} disabled={busy} onChange={e => setSelected(e.target.value)}>
        {versions.map((v, i) => <option key={v.id} value={v.id}>{i === 0 ? txt("Original") : txt("Versión") + " " + i + " · " + new Date(v.createdAt).toLocaleString()}</option>)}
      </select></label>
      <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxHeight: 240, overflow: "auto", margin: "8px 0" }}>{(target ?? latest).content}</div>
      {onRestore && target && target.content !== latest.content && <button type="button" disabled={busy} onClick={() => void restore()}>{busy ? txt("Restaurando…") : txt("Restaurar esta versión")}</button>}
      {error && <span role="alert">{error}</span>}
    </div>}
  </div>;
}
