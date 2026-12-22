// AGENDA_V1 - hoja para crear, cambiar, cerrar o borrar una tarea.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { AgendaDraft, Priority, Repeat } from "../../api/agenda";
import { PEOPLE, span } from "./model";
import { Face } from "./AgendaWorkspace";

const PRIORITIES: [Priority, string][] = [["baja", "Baja"], ["media", "Media"], ["alta", "Alta"]];
const REPEATS: [Repeat, string][] = [["no", "Una vez"], ["semanal", "Cada semana"], ["laborables", "De lunes a viernes"]];
const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240];

interface Props {
  draft: AgendaDraft; editing: boolean; done: boolean; onClose: () => void;
  onSave: (draft: AgendaDraft) => Promise<void>; onToggle: () => Promise<void>; onDelete: () => Promise<void>;
}
export function AgendaSheet({ draft, editing, done, onClose, onSave, onToggle, onDelete }: Props) {
  const [form, setForm] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sure, setSure] = useState(false);
  const panel = useRef<HTMLFormElement>(null);
  const close = useRef(onClose); close.current = onClose;
  const set = (patch: Partial<AgendaDraft>) => setForm((f) => ({ ...f, ...patch }));

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close.current(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const all = [...panel.current.querySelectorAll<HTMLElement>("button:not(:disabled), input, select")];
      const first = all[0], last = all.at(-1), at = document.activeElement;
      if (e.shiftKey && (at === first || at === panel.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("keydown", key, true); before?.focus?.({ preventScroll: true }); };
  }, []);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError("");
    try { await action(); } catch (e) { setError(e instanceof Error && e.message ? e.message : "No se ha podido guardar."); setBusy(false); }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) { setError("Escribe qué hay que hacer."); return; }
    if (!form.date || !form.time) { setError("Elige el día y la hora."); return; }
    void run(() => onSave({ ...form, title, category: form.category.trim() }));
  };
  const durations = DURATIONS.includes(form.minutes) ? DURATIONS : [...DURATIONS, form.minutes].sort((a, b) => a - b);

  return createPortal(
    <div className="ag-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <form ref={panel} className="ag-sheet" role="dialog" aria-modal="true" aria-labelledby="ag-sheet-title" tabIndex={-1} onSubmit={submit} noValidate>
        <header><h2 id="ag-sheet-title">{editing ? "Tarea" : "Nueva tarea"}</h2><button type="button" className="ag-x" aria-label="Cerrar" onClick={onClose}><X size={19} /></button></header>
        <label className="ag-field"><span>Qué hay que hacer</span><input value={form.title} maxLength={160} onChange={(e) => set({ title: e.target.value })} placeholder="Preparar la propuesta" /></label>
        <div className="ag-field"><span id="ag-who">Profesional</span>
          <div className="ag-who" role="group" aria-labelledby="ag-who">{PEOPLE.map((p) => <button key={p.id} type="button" aria-pressed={form.person === p.id} onClick={() => set({ person: p.id })}><Face person={p} size={46} /><span>{p.name}</span></button>)}</div>
        </div>
        <div className="ag-pair">
          <label className="ag-field"><span>Día</span><input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} /></label>
          <label className="ag-field"><span>Hora</span><input type="time" value={form.time} onChange={(e) => set({ time: e.target.value })} /></label>
        </div>
        <div className="ag-pair">
          <label className="ag-field"><span>Duración</span><select value={form.minutes} onChange={(e) => set({ minutes: Number(e.target.value) })}>{durations.map((m) => <option key={m} value={m}>{span(m)}</option>)}</select></label>
          <label className="ag-field"><span>Categoría</span><input value={form.category} maxLength={60} onChange={(e) => set({ category: e.target.value })} placeholder="Opcional" /></label>
        </div>
        <div className="ag-field"><span id="ag-pri">Prioridad</span><div className="ag-seg" role="group" aria-labelledby="ag-pri">{PRIORITIES.map(([id, text]) => <button key={id} type="button" aria-pressed={form.priority === id} onClick={() => set({ priority: id })}>{text}</button>)}</div></div>
        <div className="ag-field"><span id="ag-rep">Se repite</span><div className="ag-seg" role="group" aria-labelledby="ag-rep">{REPEATS.map(([id, text]) => <button key={id} type="button" aria-pressed={form.repeat === id} onClick={() => set({ repeat: id })}>{text}</button>)}</div></div>
        {error && <p className="ag-notice" role="alert">{error}</p>}
        <footer>
          <button type="submit" className="ag-main" disabled={busy}>{editing ? "Guardar cambios" : "Añadir a la agenda"}</button>
          {editing && <div className="ag-pair">
            <button type="button" className="ag-soft" disabled={busy} onClick={() => void run(onToggle)}>{done ? "Dejar pendiente" : "Marcar hecha"}</button>
            <button type="button" className="ag-soft ag-danger" disabled={busy} onClick={() => (sure ? void run(onDelete) : setSure(true))}>{!sure ? "Borrar" : draft.repeat === "no" ? "Sí, borrar" : "Sí, borrar todas"}</button>
          </div>}
        </footer>
      </form>
    </div>, document.body);
}
