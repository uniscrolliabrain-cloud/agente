// FICHA_PROFESIONAL_V1 - su historia, cómo trabaja y qué ha hecho de verdad.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { STORY_MAX, readProfessional, saveStory, validateStory, type ProfessionalFile, type WorkState } from "../../api/professionals";
import { useAppBridge } from "../../lib/app-bridge";
import type { Person } from "./model";
import { Face } from "./AgendaWorkspace";
import { useSheet } from "./useSheet";

const STATE: Record<WorkState, string> = { success: "Terminado", working: "En curso", failed: "No salió", queued: "En espera", scheduled: "Programado", other: "Pendiente" };
const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : "No se ha podido completar. Inténtalo otra vez.");

const journeyLabel = (j: NonNullable<ProfessionalFile["journey"]>) => j.day === 0
  ? `Empieza el ${new Date(`${j.start}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "long" })}`
  : j.day > j.days.length ? "Recorrido completo" : `Día ${j.day} de ${j.days.length}`;

export function ProfessionalSheet({ person, onClose }: { person: Person; onClose: () => void }) {
  const [file, setFile] = useState<ProfessionalFile | null>(null);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const story = file?.story;
  const bridge = useAppBridge();
  const dirty = editing && text.trim() !== (story?.draft ?? "");
  const leave = () => { if (!busy && (!dirty || window.confirm("Tienes cambios sin guardar. ¿Cerrar la ficha?"))) onClose(); };
  useSheet(panel, leave);

  useEffect(() => {
    const c = new AbortController();
    readProfessional(person.id, c.signal).then((f) => { setFile(f); setText(f.story.draft); }, (e) => { if (!c.signal.aborted) setError(messageOf(e)); });
    return () => c.abort();
  }, [person.id]);
  useEffect(() => { if (editing) area.current?.focus(); }, [editing]);

  async function run(action: (f: ProfessionalFile) => Promise<ProfessionalFile["story"]>) {
    if (!file || busy) return;
    setBusy(true); setError("");
    try { const next = await action(file); setFile({ ...file, story: next }); setText(next.draft); setEditing(false); }
    catch (e) { setError(messageOf(e)); }
    finally { setBusy(false); }
  }
  const pending = story && story.draft !== story.validated;
  const status = !story || (!story.draft && !story.validated) ? "Sin escribir" : pending ? (story.validated ? "Cambios sin validar" : "Borrador") : "Validada";

  return createPortal(
    <div className="ag-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) leave(); }}>
      <div ref={panel} className="ag-sheet ag-file" role="dialog" aria-modal="true" aria-labelledby="ag-file-title" tabIndex={-1}>
        <header><div className="ag-file-who"><Face person={person} size={64} /><div><h2 id="ag-file-title">{person.name}</h2><p>{file?.role ?? person.area}</p></div></div>
          <button type="button" className="ag-x" aria-label="Cerrar" onClick={leave}><X size={19} /></button></header>
        {error && <p className="ag-notice" role="alert">{error}</p>}
        {!file && !error && <p className="ag-wait">Abriendo la ficha…</p>}
        {file && story && <>
          {bridge && file.talk && <button type="button" className="ag-main" disabled={dirty} onClick={() => { onClose(); bridge.talk(file.talk!); }}>Hablar con {person.name}</button>}
          <section>
            <div className="ag-file-title"><h3>Su historia</h3><span data-ok={status === "Validada" || undefined}>{status}</span></div>
            {editing
              ? <><textarea ref={area} value={text} maxLength={STORY_MAX} rows={14} onChange={(e) => setText(e.target.value)} aria-label={`Historia de ${person.name}`} placeholder="Quién es, qué defiende y cómo se relaciona con el equipo. Escríbela en primera persona." />
                <small>{text.length.toLocaleString("es-ES")} de {STORY_MAX.toLocaleString("es-ES")} caracteres</small></>
              : story.draft ? <p className="ag-story">{story.draft}</p> : <p className="ag-wait">Escribe quién es, qué defiende y cómo se relaciona con el equipo.</p>}
            {pending && !editing && <p className="ag-wait">{person.name} la hará suya cuando la valides.</p>}
            <div className="ag-file-actions">
              {editing
                ? <><button type="button" className="ag-main" disabled={busy || !dirty} onClick={() => void run((f) => saveStory(person.id, f.story.version, text))}>Guardar borrador</button>
                  <button type="button" className="ag-soft" disabled={busy} onClick={() => { setText(story.draft); setEditing(false); }}>Cancelar</button></>
                : <>{pending && <button type="button" className="ag-main" disabled={busy} onClick={() => void run((f) => validateStory(person.id, f.story.version))}>Validar historia</button>}
                  <button type="button" className="ag-soft" disabled={busy} onClick={() => setEditing(true)}>{story.draft ? "Editar" : "Escribir su historia"}</button></>}
            </div>
          </section>
          {file.plan && file.plan.length > 0 && <section>
            <div className="ag-file-title"><h3>Su día</h3><span>{file.plan.filter((i) => i.done).length} de {file.plan.length}</span></div>
            <ul>{file.plan.map((i) => <li key={i.id}><strong>{i.title}</strong><span>{i.time}{i.done ? " · Marcada como hecha" : ""}</span></li>)}</ul>
          </section>}
          {file.journey && <section>
            <div className="ag-file-title"><h3>Lo que quiere conseguir</h3><span>{journeyLabel(file.journey)}</span></div>
            <div className="ag-journey">{file.journey.days.map((d) => <details key={d.day} open={d.day === file.journey!.day}>
              <summary><b>{d.day}</b><span>{d.title}</span></summary><p>{d.text}</p></details>)}</div>
          </section>}
          {file.company && <section><h3>Qué sabe de tu empresa</h3>
            {file.company.length ? <ul>{file.company.map((k) => <li key={k.id}><strong>{k.title}</strong><span>{k.known || "Aún no se lo has contado."}</span></li>)}</ul>
              : <p className="ag-wait">Cuéntaselo en Mi Empresa y lo tendrá en cuenta.</p>}
            {bridge && file.company.some((k) => !k.known) && <div className="ag-file-actions"><button type="button" className="ag-soft" disabled={dirty} onClick={() => { onClose(); bridge.openCompany(); }}>Contárselo en Mi Empresa</button></div>}</section>}
          <section><h3>Cómo trabaja</h3>
            {file.procedures.length ? <ul>{file.procedures.map((p) => <li key={p.id}><strong>{p.name}</strong><span>{p.active ? p.description : "En pausa"}</span></li>)}</ul> : <p className="ag-wait">Todavía no tiene procedimientos asignados.</p>}</section>
          <section><h3>Qué ha hecho</h3>
            {file.work.length ? <ul>{file.work.map((w) => <li key={w.id}><strong>{w.title}</strong><span>{STATE[w.state]} · {new Date(w.at).toLocaleDateString("es-ES", { day: "numeric", month: "long" })}</span></li>)}</ul> : <p className="ag-wait">Aún no hay trabajos registrados.</p>}</section>
        </>}
      </div>
    </div>, document.body);
}
