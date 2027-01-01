// FICHA_PROFESIONAL_V1 - su historia, cómo trabaja y qué ha hecho de verdad.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { STORY_MAX, readProfessional, readReport, saveStory, validateStory, type ProfessionalFile, type ReportFull, type ReportSummary, type WorkState } from "../../api/professionals";
import { useAppBridge } from "../../lib/app-bridge";
import { local, txt, txtDato } from "../../i18n";
import type { Person } from "./model";
import { Face } from "./Task";
import { useSheet } from "./useSheet";

const STATE: Record<WorkState, string> = { success: txt("Terminado"), working: txt("En curso"), failed: txt("No salió"), queued: txt("En espera"), scheduled: txt("Programado"), other: txt("Pendiente") };
const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : txt("No se ha podido completar. Inténtalo otra vez."));

const journeyLabel = (j: NonNullable<ProfessionalFile["journey"]>) => j.day === 0
  ? txt("Empieza el {fecha}", { fecha: new Date(`${j.start}T12:00:00`).toLocaleDateString(local(), { day: "numeric", month: "long" }) })
  : j.day > j.days.length ? txt("Recorrido completo") : txt("Día {dia} de {total}", { dia: j.day, total: j.days.length });

/** La ficha en su ventana. */
export function ProfessionalSheet({ person, onClose }: { person: Person; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null), dirty = useRef(false), busy = useRef(false);
  const leave = () => { if (!busy.current && (!dirty.current || window.confirm(txt("Tienes cambios sin guardar. ¿Cerrar la ficha?")))) onClose(); };
  useSheet(panel, leave);
  return createPortal(
    <div className="ag-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) leave(); }}>
      <div ref={panel} className="ag-sheet ag-file" role="dialog" aria-modal="true" aria-labelledby="ag-file-title" tabIndex={-1}>
        <ProfessionalFicha person={person} onLeave={leave} onClose={onClose} state={(d, b) => { dirty.current = d; busy.current = b; }} />
      </div>
    </div>, document.body);
}

/** Lo que dice la ficha: en su ventana o dentro del perfil del agente, que ya trae la cara y el nombre. */
export function ProfessionalFicha({ person, onLeave, onClose, state }: { person: Person; onLeave?: () => void; onClose?: () => void; state?: (dirty: boolean, busy: boolean) => void }) {
  const [file, setFile] = useState<ProfessionalFile | null>(null);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [openReport, setOpenReport] = useState<string | null>(null);
  const [fullReports, setFullReports] = useState<Record<string, ReportFull | "loading" | "error">>({});
  const area = useRef<HTMLTextAreaElement>(null);
  const story = file?.story;
  const bridge = useAppBridge();
  const dirty = editing && text.trim() !== (story?.draft ?? "");
  useEffect(() => { state?.(dirty, busy); });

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
  async function toggleReport(report: ReportSummary) {
    if (openReport === report.id) { setOpenReport(null); return; }
    setOpenReport(report.id);
    if (fullReports[report.id]) return;
    setFullReports((prev) => ({ ...prev, [report.id]: "loading" }));
    try {
      const full = await readReport(person.id, report.id);
      setFullReports((prev) => ({ ...prev, [report.id]: full }));
    } catch {
      setFullReports((prev) => ({ ...prev, [report.id]: "error" }));
    }
  }
  const pending = story && story.draft !== story.validated;
  const statusKey = !story || (!story.draft && !story.validated) ? txt("Sin escribir") : pending ? (story.validated ? txt("Cambios sin validar") : txt("Borrador")) : txt("Validada");
  const status = txtDato(statusKey);

  return <>
        {onLeave && <header><div className="ag-file-who"><Face person={person} size={64} /><div><h2 id="ag-file-title">{person.name}</h2><p>{txtDato(file?.role ?? person.area)}</p></div></div>
          <button type="button" className="ag-x" aria-label={txt("Cerrar")} onClick={onLeave}><X size={19} /></button></header>}
        {error && <p className="ag-notice" role="alert">{error}</p>}
        {!file && !error && <p className="ag-wait">{txt("Abriendo la ficha…")}</p>}
        {file && story && <>
          {onLeave && bridge && file.talk && <button type="button" className="ag-main" disabled={dirty} onClick={() => { onClose?.(); bridge.talk(file.talk!); }}>{txt("Hablar con {nombre}", { nombre: person.name })}</button>}
          <section>
            <div className="ag-file-title"><h3>{txt("Su historia")}</h3><span data-ok={statusKey === "Validada" || undefined}>{status}</span></div>
            {editing
              ? <><textarea ref={area} value={text} maxLength={STORY_MAX} rows={14} onChange={(e) => setText(e.target.value)} aria-label={txt("Historia de {nombre}", { nombre: person.name })} placeholder={txt("Quién es, qué defiende y cómo se relaciona con el equipo. Escríbela en primera persona.")} />
                <small>{txt("{n} de {max} caracteres", { n: text.length.toLocaleString(local()), max: STORY_MAX.toLocaleString(local()) })}</small></>
              : story.draft ? <p className="ag-story">{story.draft}</p> : <p className="ag-wait">{txt("Escribe quién es, qué defiende y cómo se relaciona con el equipo.")}</p>}
            {pending && !editing && <p className="ag-wait">{txt("{nombre} la hará suya cuando la valides.", { nombre: person.name })}</p>}
            <div className="ag-file-actions">
              {editing
                ? <><button type="button" className="ag-main" disabled={busy || !dirty} onClick={() => void run((f) => saveStory(person.id, f.story.version, text))}>{txt("Guardar borrador")}</button>
                  <button type="button" className="ag-soft" disabled={busy} onClick={() => { setText(story.draft); setEditing(false); }}>{txt("Cancelar")}</button></>
                : <>{pending && <button type="button" className="ag-main" disabled={busy} onClick={() => void run((f) => validateStory(person.id, f.story.version))}>{txt("Validar historia")}</button>}
                  <button type="button" className="ag-soft" disabled={busy} onClick={() => setEditing(true)}>{story.draft ? txt("Editar") : txt("Escribir su historia")}</button></>}
            </div>
          </section>
          {file.plan && file.plan.length > 0 && <section>
            <div className="ag-file-title"><h3>{txt("Su día")}</h3><span>{txt("{hechas} de {total}", { hechas: file.plan.filter((i) => i.done).length, total: file.plan.length })}</span></div>
            <ul>{file.plan.map((i) => <li key={i.id}><strong>{i.title}</strong><span>{i.time}{i.done ? ` · ${txt("Marcada como hecha")}` : ""}</span></li>)}</ul>
          </section>}
          {file.journey && <section>
            <div className="ag-file-title"><h3>{txt("Lo que quiere conseguir")}</h3><span>{journeyLabel(file.journey)}</span></div>
            <div className="ag-journey">{file.journey.days.map((d) => <details key={d.day} open={d.day === file.journey!.day}>
              <summary><b>{d.day}</b><span>{d.title}</span></summary><p>{d.text}</p></details>)}</div>
          </section>}
          {file.reports && <section>
            <div className="ag-file-title"><h3>{txt("Informes")}</h3><span>{file.reports.today ? txt("Hoy") : new Date(`${file.reports.day}T12:00:00`).toLocaleDateString(local(), { day: "numeric", month: "long" })}</span></div>
            {file.reports.items.length === 0 ? <p className="ag-wait">{txt("Aún no hay informes de sprints.")}</p> : <ul>{file.reports.items.map((r) => {
              const full = fullReports[r.id];
              return <li key={r.id}>
                <strong>{r.title}</strong>
                <span>{r.summary}</span>
                {r.proposals.length > 0 && <div><small>{txt("Para decidir")}</small><ul>{r.proposals.map((p, i) => <li key={i}>{p}</li>)}</ul></div>}
                {r.missing.length > 0 && <div><small>{txt("Falta")}</small><ul>{r.missing.map((f, i) => <li key={i}>{f}</li>)}</ul></div>}
                <button type="button" className="ag-soft" aria-expanded={openReport === r.id} onClick={() => void toggleReport(r)}>{openReport === r.id ? txt("Cerrar informe") : txt("Ver informe completo")}</button>
                {openReport === r.id && <div className="ag-report-full">
                  {full === "loading" ? <p className="ag-wait">{txt("Abriendo el informe…")}</p> : full === "error" ? <p className="ag-notice">{txt("No se ha podido abrir el informe.")}</p> : full && <>
                    <p>{full.summary}</p>
                    {full.hallazgos.length > 0 && <><small>{txt("Hallazgos")}</small><ul>{full.hallazgos.map((h, i) => <li key={i}>{h}</li>)}</ul></>}
                    {full.entregables.map((e, i) => <div key={i}><small>{e.nombre}</small><p>{e.contenido}</p></div>)}
                    {full.proposals.length > 0 && <><small>{txt("Para decidir")}</small><ul>{full.proposals.map((p, i) => <li key={i}>{p}</li>)}</ul></>}
                    {full.missing.length > 0 && <><small>{txt("Falta")}</small><ul>{full.missing.map((f, i) => <li key={i}>{f}</li>)}</ul></>}
                  </>}
                </div>}
              </li>;
            })}</ul>}
          </section>}
          {file.company && <section><h3>{txt("Qué sabe de tu empresa")}</h3>
            {file.company.length ? <div className="ag-journey ag-known">{file.company.map((k) => k.known ? <details key={k.id}><summary><span>{k.title}</span></summary><p>{k.known}</p></details> : <div key={k.id}><span>{k.title}</span><small>{txt("Aún no se lo has contado")}</small></div>)}</div>
              : <p className="ag-wait">{txt("Cuéntaselo en Mi Empresa y lo tendrá en cuenta.")}</p>}
            {bridge && file.company.some((k) => !k.known) && <div className="ag-file-actions"><button type="button" className="ag-soft" disabled={dirty} onClick={() => { onClose?.(); bridge.openCompany(); }}>{txt("Contárselo en Mi Empresa")}</button></div>}</section>}
          <section><h3>{txt("Cómo trabaja")}</h3>
            {file.procedures.length ? <div className="ag-journey ag-known">{file.procedures.map((p) => <details key={p.id}><summary><span>{p.name}</span>{!p.active && <small>{txt("En pausa")}</small>}</summary><p>{p.description}</p></details>)}</div> : <p className="ag-wait">{txt("Todavía no tiene procedimientos asignados.")}</p>}</section>
          <section><h3>{txt("Qué ha hecho")}</h3>
            {file.work.length ? <ul>{file.work.map((w) => <li key={w.id}><strong>{w.title}</strong><span>{STATE[w.state]} · {new Date(w.at).toLocaleDateString(local(), { day: "numeric", month: "long" })}</span></li>)}</ul> : <p className="ag-wait">{txt("Aún no hay trabajos registrados.")}</p>}</section>
        </>}
  </>;
}
