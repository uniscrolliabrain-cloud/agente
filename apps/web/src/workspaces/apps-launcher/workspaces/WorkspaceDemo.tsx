import { useRef, useState, type FormEvent } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, FileText, Search, Sparkles } from "lucide-react";
import { FLOWS, WORKSPACES_BY_ID, relatedWorkspaceIds, type DemoRecord, type DemoWorkspace } from "./scenarios";
import { resolveDemoWorkspaceIntent } from "./intent";
import { parseViewEnvelope } from "@agente/domain/view-envelope";
import ViewRenderer from "../../../view/ViewRenderer";
import archiveCover from "../../../../public/cartera/work.webp?url";
import brandCover from "../../../../public/cartera/campaign.webp?url";
import portalCover from "../../../../public/cartera/meeting.webp?url";
import knowledgeCover from "../../../../public/cartera/sales.webp?url";
import "./workspace-demo.css";

export interface WorkspaceActivity {
  id: number;
  app: string;
  record: string;
  subject: string;
  detail: string;
}
export interface DemoWorkspaceState {
  stages: Record<string, number>;
  notes: Record<string, string[]>;
  activity: WorkspaceActivity[];
}
export const EMPTY_WORKSPACE_STATE: DemoWorkspaceState = { stages: {}, notes: {}, activity: [] };

const LAIA_TARGETS = ["04-holded", "07-linear", "29-isms-online"] as const;

const coverByWorkspace: Record<string, string> = {
  "05-google-drive": archiveCover,
  "22-canva": brandCover,
  "31-suitedash": portalCover,
  "32-notion": knowledgeCover,
};

interface Props {
  workspace: DemoWorkspace;
  state: DemoWorkspaceState;
  initialRecordId?: string;
  onAdvance: (record: DemoRecord, stage: number) => void;
  onSaveNote: (record: DemoRecord, note: string) => void;
  onOpenWorkspace: (id: string, subject: string, recordId?: string) => void;
  onConfirmAdvance: (id: string, record: DemoRecord, expectedStage: number) => void;
}

export function WorkspaceDemo({ workspace, state, initialRecordId, onAdvance, onSaveNote, onOpenWorkspace, onConfirmAdvance }: Props) {
  const [selectedId, setSelectedId] = useState(initialRecordId ?? workspace.records[0]?.id);
  const [filter, setFilter] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [intentText, setIntentText] = useState("");
  const [intent, setIntent] = useState<ReturnType<typeof resolveDemoWorkspaceIntent>>(null);
  const [intentError, setIntentError] = useState(false);
  const [preparedStage, setPreparedStage] = useState<number | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const detailRef = useRef<HTMLElement>(null);
  const stageOf = (record: DemoRecord) => state.stages[record.id] ?? record.stage;
  const term = search.trim().toLocaleLowerCase("es");
  const records = workspace.records.filter(record =>
    (filter === null || stageOf(record) === filter) &&
    `${record.title} ${record.subject} ${record.value}`.toLocaleLowerCase("es").includes(term),
  );
  const selected = records.find(record => record.id === selectedId) ?? records[0];
  const stage = selected ? stageOf(selected) : 0;
  const lastStage = workspace.stages.length - 1;
  const flow = FLOWS[workspace.flow];
  const related = relatedWorkspaceIds(workspace).flatMap(id => {
    const app = WORKSPACES_BY_ID.get(id);
    return app ? [app] : [];
  });
  const activity = state.activity.filter(event => event.subject === selected?.subject).slice(0, 4);
  const isConversation = workspace.layout === "inbox";
  const isLibrary = workspace.layout === "library";
  const cover = coverByWorkspace[workspace.id];
  const isLaia = workspace.id === "08-chatgpt";
  const selectedIndex = selected ? workspace.records.indexOf(selected) : -1;
  const scriptedTarget = isLaia && selectedIndex >= 0 ? WORKSPACES_BY_ID.get(LAIA_TARGETS[selectedIndex]) : undefined;
  const target = intent?.workspace ?? scriptedTarget;
  const targetRecord = intent?.record ?? scriptedTarget?.records.find(record => record.subject === selected?.subject) ?? scriptedTarget?.records[0];
  const targetStage = targetRecord ? stageOf(targetRecord) : 0;
  const nextTargetStage = target?.stages[targetStage + 1];
  const envelope = previewOpen && target && targetRecord ? parseViewEnvelope({
    id: `demo:${targetRecord.id}`,
    tenantId: "interfaz-demo",
    workspaceId: target.id,
    spec: {
      kind: "detail",
      title: targetRecord.title,
      entityId: targetRecord.id,
      properties: [
        { key: "subject", label: "Cuenta o equipo", value: targetRecord.subject },
        { key: "value", label: target.valueLabel, value: targetRecord.value },
        { key: "stage", label: "Estado", value: target.stages[stageOf(targetRecord)] },
      ],
    },
    provenance: [{ source: "fixture-ui-lab", ref: targetRecord.id, label: "Datos de demostración" }],
    freshness: { generatedAt: "2026-11-29T10:00:00.000Z", stale: false },
    permissions: { canView: true, canAct: [] },
    source: { provider: "fixture-ui-lab", workspaceId: target.id, entityId: targetRecord.id },
    generatedAt: "2026-11-29T10:00:00.000Z",
  }) : null;

  function select(record: DemoRecord) {
    setSelectedId(record.id);
    setNote("");
    setFeedback("");
    setPreviewOpen(false);
    setIntent(null);
    setIntentError(false);
    setConfirmed(false);
    setCancelled(false);
    if (window.matchMedia("(max-width: 850px)").matches) detailRef.current?.focus();
  }

  function advance() {
    if (!selected || stage >= lastStage) return;
    const next = stage + 1;
    onAdvance(selected, next);
    if (filter !== null) setFilter(next);
    setFeedback(`${selected.title}: ${workspace.stages[next]}.`);
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !note.trim()) return;
    onSaveNote(selected, note.trim());
    setNote("");
    setFeedback(isConversation ? "Borrador guardado en la demo." : "Nota guardada en la demo.");
  }

  function recordButton(record: DemoRecord) {
    const active = selected?.id === record.id;
    return (
      <button key={record.id} type="button" className="awd-record" aria-pressed={active} onClick={() => select(record)}>
        {isConversation && <span className="awd-avatar" aria-hidden="true">{record.subject.split(" ").slice(0, 2).map(part => part[0]).join("")}</span>}
        {isLibrary && <span className="awd-document"><FileText size={20} aria-hidden="true" /></span>}
        {workspace.layout === "timeline" && <span className="awd-time">{record.value}</span>}
        <span className="awd-record-main"><strong>{record.title}</strong><small>{record.subject}</small></span>
        {workspace.layout !== "timeline" && <span className="awd-record-value">{record.value}</span>}
        {workspace.layout !== "board" && <span className="awd-status" data-stage={stageOf(record)}>{workspace.stages[stageOf(record)]}</span>}
        <ArrowUpRight className="awd-record-arrow" size={15} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="awd" data-demo-workspace={workspace.id}>
      <div className="awd-intro">
        <div>
          <p className="awd-path">Interfaz <span> / </span> {flow.title}</p>
          <h3>{workspace.heading}</h3>
          <p className="awd-description">{workspace.description}</p>
        </div>
        <div className="awd-metrics" aria-label="Resumen del workspace">
          <div><span>{workspace.unit}</span><strong>{workspace.records.length}</strong></div>
          <div><span>{workspace.stages[lastStage]}</span><strong>{workspace.records.filter(item => stageOf(item) === lastStage).length}</strong></div>
        </div>
      </div>

      {isLaia && <form className="awd-note-form awd-served" onSubmit={event => {
        event.preventDefault();
        const resolved = resolveDemoWorkspaceIntent(intentText);
        setIntent(resolved);
        setPreparedStage(resolved?.verb === "avanzar" ? stageOf(resolved.record) : null);
        setCancelled(false);
        setIntentError(!resolved);
        setConfirmed(false);
        setPreviewOpen(Boolean(resolved));
        if (resolved) {
          setSearch("");
          setFilter(null);
        }
      }}>
        <label htmlFor="awd-intent">Pedir a LAIA en la demo</label>
        <textarea id="awd-intent" rows={2} maxLength={250} value={intentText}
          placeholder="Ver Facturas Casa Botánica"
          onChange={event => {
            setIntentText(event.target.value);
            setIntent(null);
            setCancelled(false);
            setIntentError(false);
            setConfirmed(false);
            setPreviewOpen(false);
          }} />
        <small>Usa Ver, Abrir o Avanzar, seguido del nombre del workspace y la cuenta o el registro.</small>
        <div className="awd-actions"><button type="submit" disabled={!intentText.trim()}>Preparar solicitud</button></div>
        {cancelled && <p role="status">Solicitud cancelada.</p>}
        {intentError && <p role="status">Indica un workspace y un registro o cuenta que identifiquen un único resultado.</p>}
      </form>}

      <div className="awd-toolbar">
        <div className="awd-filters" aria-label="Filtrar por estado">
          <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>Todos</button>
          {workspace.stages.map((label, index) => (
            <button key={label} type="button" aria-pressed={filter === index} onClick={() => setFilter(index)}>{label}</button>
          ))}
        </div>
        <label className="awd-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" aria-label={`Buscar en ${workspace.name}`} placeholder="Buscar…" value={search} onChange={event => setSearch(event.target.value)} />
        </label>
      </div>

      <div className="awd-grid">
        <section className="awd-list" data-layout={workspace.layout} aria-label={workspace.unit}>
          <div className="awd-list-head"><h4>{workspace.unit}</h4><span>{records.length} de {workspace.records.length}</span></div>
          {workspace.layout === "table" && records.length > 0 &&
            <div className="awd-table-head" aria-hidden="true"><span>Registro</span><span>{workspace.valueLabel}</span><span>Estado</span></div>}
          {records.length === 0 ? (
            <div className="awd-empty"><p>No hay coincidencias.</p><button type="button" onClick={() => { setSearch(""); setFilter(null); }}>Limpiar filtros</button></div>
          ) : workspace.layout === "board" ? (
            <div className="awd-board">
              {workspace.stages.map((label, index) => {
                const column = records.filter(record => stageOf(record) === index);
                return <section key={label} className="awd-lane"><h5>{label} <span>{column.length}</span></h5>{column.map(recordButton)}</section>;
              })}
            </div>
          ) : <div className="awd-records">{records.map(recordButton)}</div>}
        </section>

        <aside className="awd-detail" ref={detailRef} tabIndex={-1} aria-label="Detalle">
          {selected ? (
            <>
              <div className="awd-detail-meta"><span className="awd-status" data-stage={stage}>{workspace.stages[stage]}</span><span>{selected.subject}</span></div>
              <h4>{selected.title}</h4>
              <div className="awd-detail-value"><span>{workspace.valueLabel}</span><strong>{selected.value}</strong></div>
              {cover && <img className="awd-cover" src={cover} alt="" width={480} height={160} />}
              <p className={isConversation ? "awd-message" : "awd-detail-text"}>{selected.detail}</p>

              {target && <div className="awd-served">
                <button type="button" className="awd-preview-toggle" aria-expanded={previewOpen} onClick={() => setPreviewOpen(open => !open)}>
                  {previewOpen ? "Ocultar vista" : `Ver en LAIA · ${target.name}`}
                </button>
                {envelope && <div className="awd-served-view" data-served-entity={envelope.source.entityId}>
                  <ViewRenderer spec={envelope.spec} />
                  <button type="button" className="awd-preview-toggle" onClick={() => onOpenWorkspace(target.id, targetRecord?.subject ?? "", targetRecord?.id)}>
                    Abrir {target.name}<ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                  {intent?.verb === "avanzar" && targetRecord && (
                    confirmed ? <p role="status">Cambio registrado en la actividad de la demo.</p>
                      : preparedStage !== targetStage ? <p role="status">El estado cambió. Prepara la solicitud de nuevo.</p>
                        : nextTargetStage ? <button type="button" className="awd-preview-toggle" onClick={() => {
                        onConfirmAdvance(target.id, targetRecord, targetStage);
                        setConfirmed(true);
                      }}>Confirmar en demo · {nextTargetStage}</button>
                        : <p role="status">El registro ya está en su etapa final.</p>
                  )}
                  {intent?.verb === "avanzar" && !confirmed && (
                    <button type="button" className="awd-preview-toggle" onClick={() => {
                      setIntent(null);
                      setPreviewOpen(false);
                      setCancelled(true);
                    }}>Cancelar avance</button>
                  )}
                </div>}
              </div>}
              {workspace.layout === "checklist" && (
                <ol className="awd-steps">
                  {workspace.stages.map((label, index) => <li key={label} data-current={index === stage}><span>{index <= stage ? <Check size={13} /> : index + 1}</span>{label}</li>)}
                </ol>
              )}
              {state.notes[selected.id]?.map((item, index) => <p className="awd-note" key={index}><strong>{isConversation ? "Borrador" : "Nota de trabajo"}</strong>{item}</p>)}
              <form className="awd-note-form" onSubmit={saveNote}>
                <label htmlFor="awd-note">{isConversation ? "Borrador de respuesta" : "Nota de trabajo"}</label>
                <textarea id="awd-note" rows={2} maxLength={400} value={note} placeholder={isConversation ? "Escribe una respuesta de prueba" : "Añade contexto para el equipo"} onChange={event => setNote(event.target.value)} />
                <div className="awd-actions">
                  <button type="submit" disabled={!note.trim()}>{isConversation ? "Guardar borrador" : "Guardar nota"}</button>
                  {stage < lastStage && <button type="button" className="awd-primary" onClick={advance}>{workspace.action}<ArrowRight size={15} aria-hidden="true" /></button>}
                </div>
              </form>
              {feedback && <p className="awd-feedback" role="status"><Check size={14} aria-hidden="true" />{feedback}</p>}
            </>
          ) : <p className="awd-detail-text">Selecciona un registro para ver sus datos.</p>}
        </aside>
      </div>

      {related.length > 0 && <section className="awd-related" aria-label="Trabajo conectado">
        <div className="awd-related-head"><Sparkles size={17} aria-hidden="true" /><h4>{workspace.id === "08-chatgpt" ? "Abrir desde LAIA" : "Trabajo conectado"}</h4></div>
        <div className="awd-related-links">
          {related.map(app => <button key={app.id} type="button" onClick={() => onOpenWorkspace(app.id, selected?.subject ?? "")}>{app.name}<ArrowDownRight size={15} aria-hidden="true" /></button>)}
        </div>
      </section>}
      {activity.length > 0 && <section className="awd-activity" aria-label="Actividad de la cuenta">
        <h4>Actividad de {selected?.subject}</h4>
        <ul>{activity.map(event => <li key={event.id}><strong>{event.app}</strong><span>{event.record} · {event.detail}</span></li>)}</ul>
      </section>}
    </div>
  );
}
