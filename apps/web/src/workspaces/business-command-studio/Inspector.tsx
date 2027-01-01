import { Check, ChevronRight, CirclePlus, Clock3, Eye, Flag, Layers3, Pencil, X } from "lucide-react";
import { txt, txtDato, txtN } from "../../i18n";
import { useEffect, useRef, useState, type Dispatch, type FormEvent } from "react";
import {
  actors,
  projects,
  selectionActivities,
  stages,
  timeLabel,
  timeValue,
  validActivity,
  type Action,
  type Activity,
  type ActivityKind,
  type StudioState,
} from "./model";
import { Avatar } from "./Visualizer";

export default function Inspector({
  state,
  dispatch,
  creating,
  setCreating,
}: {
  state: StudioState;
  dispatch: Dispatch<Action>;
  creating: boolean;
  setCreating: (value: boolean) => void;
}) {
  const related = selectionActivities(state);
  const item = state.selection.kind === "activity" ? related[0] : undefined;
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [kind, setKind] = useState<ActivityKind>("Tarea");
  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setEditing(false);
    setError("");
  }, [state.selection.id]);
  useEffect(() => {
    if (creating || editing) titleRef.current?.focus();
  }, [creating, editing]);
  const formOpen = creating || editing;
  const actor = actors.find((a) => a.id === (state.selection.kind === "actor" ? state.selection.id : item?.actor));
  const project = projects.find(
    (p) => p.id === (state.selection.kind === "project" ? state.selection.id : item?.project),
  );
  const heading =
    txtDato(item?.title ?? actor?.name ?? project?.name ?? (state.selection.kind === "client" ? state.selection.id : "ACME"));
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const activity: Activity = {
      id: editing && item ? item.id : `demo-${crypto.randomUUID()}`,
      title: String(data.get("title")).trim(),
      kind: editing && item ? item.kind : kind,
      actor: String(data.get("actor")),
      project: String(data.get("project")),
      stage: data.get("stage") as Activity["stage"],
      start: timeValue(String(data.get("start"))),
      end: timeValue(String(data.get("end"))),
      detail: String(data.get("detail") ?? ""),
      output: editing && item ? item.output : txt("Entrega por definir"),
      priority: data.get("priority") as Activity["priority"],
      ...(editing && item?.dependsOn ? { dependsOn: item.dependsOn } : {}),
    };
    if (!validActivity(activity)) {
      setError(txt("Revisa el horario: entre 08:00 y 18:00, con el final posterior al inicio."));
      return;
    }
    dispatch({ type: "save", activity });
    setCreating(false);
    setEditing(false);
    setError("");
  };
  return (
    <aside className="bcs-inspector bcs-panel" aria-label={txt("Inspector contextual")}>
      <header>
        <span className="bcs-eyebrow">{formOpen ? txt("CREAR Y ORGANIZAR") : txt("INSPECTOR · CONTEXTO")}</span>
        {formOpen ? (
          <button
            className="bcs-icon-button"
            aria-label={txt("Cerrar formulario")}
            onClick={() => {
              setCreating(false);
              setEditing(false);
              setError("");
            }}
          >
            <X size={16} />
          </button>
        ) : (
          <span className="bcs-live-label">{txt("Demo")}</span>
        )}
      </header>
      {formOpen ? (
        <form key={editing ? item?.id : "new"} onSubmit={save} className="bcs-editor">
          <h2>{editing ? txt("Editar actividad") : txt("Una nueva pieza.")}</h2>
          {!editing && (
            <div className="bcs-kind-picker">
              {(["Tarea", "Evento", "Proyecto", "SOP"] as ActivityKind[]).map((k) => (
                <button type="button" key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>
                  {k}
                </button>
              ))}
            </div>
          )}
          <label>
            {txt("Título")}<input
              ref={titleRef}
              name="title"
              required
              maxLength={100}
              placeholder={txt("¿Qué hay que hacer?")}
              defaultValue={editing ? item?.title : ""}
            />
          </label>
          <label>
            {txt("Responsable")}<select name="actor" defaultValue={editing ? item?.actor : (actor?.id ?? "laia")}>
              {actors.map((a) => (
                <option key={a.id} value={a.id}>
                  {txtDato(a.name)} · {txtDato(a.kind)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {txt("Proyecto")}<select name="project" defaultValue={editing ? item?.project : (project?.id ?? "campaign")}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {txtDato(p.name)}
                </option>
              ))}
            </select>
          </label>
          <div className="bcs-form-pair">
            <label>
              {txt("Inicio")}<input
                type="time"
                name="start"
                required
                min="08:00"
                max="17:59"
                defaultValue={editing && item ? timeLabel(item.start) : "14:00"}
              />
            </label>
            <label>
              {txt("Final")}<input
                type="time"
                name="end"
                required
                min="08:01"
                max="18:00"
                defaultValue={editing && item ? timeLabel(item.end) : "15:00"}
              />
            </label>
          </div>
          <div className="bcs-form-pair">
            <label>
              {txt("Estado")}<select name="stage" defaultValue={editing ? item?.stage : "Pendiente"}>
                {stages.map((s) => (
                  <option key={s} value={s}>{txtDato(s)}</option>
                ))}
              </select>
            </label>
            <label>
              {txt("Prioridad")}<select name="priority" defaultValue={editing ? item?.priority : "Normal"}>
                <option value="Normal">{txt("Normal")}</option>
                <option value="Alta">{txt("Alta")}</option>
              </select>
            </label>
          </div>
          <label>
            {txt("Contexto")}<textarea
              name="detail"
              rows={2}
              maxLength={1000}
              placeholder={txt("Lo que el equipo debe saber…")}
              defaultValue={editing ? item?.detail : ""}
            />
          </label>
          {error && (
            <p className="bcs-form-error" role="alert">
              {error}
            </p>
          )}
          <button className="bcs-button bcs-primary" type="submit" disabled={!state.editing}>
            <Check size={15} />
            {editing ? txt("Guardar cambios") : txt("Crear en la demo")}
          </button>
          <p className="bcs-fineprint">{txt("Se añade al escenario local. No ejecuta trabajo real.")}</p>
        </form>
      ) : (
        <div className="bcs-inspector-content">
          <div className="bcs-inspector-symbol">{actor ? <Avatar actor={actor} /> : <Layers3 size={21} />}</div>
          <span className="bcs-inspector-type">
            {item
              ? `${txtDato(item.kind)} · ${txtDato(item.stage)}`
              : actor
                ? `${txtDato(actor.kind)} · ${txtDato(actor.role)}`
                : state.selection.kind === "client"
                  ? txt("Cuenta de cliente")
                  : project
                    ? txt("Proyecto")
                    : txt("Vista de empresa")}
          </span>
          <h2>{heading}</h2>
          <p className="bcs-inspector-description">
            {item?.detail ??
              (actor
                ? txt("Actividad de {nombre} en la jornada de ACME. Selecciona una pieza para ver su contexto.", { nombre: actor.name })
                : (project?.output ??
                  txt("Observa el trabajo del equipo, sus dependencias y las decisiones que necesitan tu atención.")))}
          </p>
          {item && (
            <>
              <dl className="bcs-properties">
                <div>
                  <dt>{txt("Responsable")}</dt>
                  <dd>
                    <button onClick={() => dispatch({ type: "select", selection: { kind: "actor", id: item.actor } })}>
                      {actor?.name}
                      <ChevronRight size={12} />
                    </button>
                  </dd>
                </div>
                <div>
                  <dt>{txt("Proyecto")}</dt>
                  <dd>
                    <button
                      onClick={() => dispatch({ type: "select", selection: { kind: "project", id: item.project } })}
                    >
                      {project?.name}
                    </button>
                  </dd>
                </div>
                <div>
                  <dt>{txt("Horario")}</dt>
                  <dd>
                    {timeLabel(item.start)}–{timeLabel(item.end)}
                  </dd>
                </div>
                <div>
                  <dt>{txt("Prioridad")}</dt>
                  <dd>{txtDato(item.priority)}</dd>
                </div>
              </dl>
              <div className="bcs-output">
                <span>
                  <Flag size={13} />
                  {txt("Entrega esperada")}</span>
                <strong>{item.output}</strong>
              </div>
              {item.dependsOn && (
                <button
                  className="bcs-dependency"
                  onClick={() => dispatch({ type: "select", selection: { kind: "activity", id: item.dependsOn! } })}
                >
                  {txt("Depende de")}{" "}<strong>{state.activities.find((a) => a.id === item.dependsOn)?.title}</strong>
                  <ChevronRight size={13} />
                </button>
              )}
              <div className="bcs-inspector-buttons">
                <button className="bcs-button bcs-primary" disabled={!state.editing} onClick={() => setEditing(true)}>
                  <Pencil size={14} />
                  {txt("Editar")}</button>
                <button className="bcs-button" onClick={() => dispatch({ type: "clock", clock: item.start })}>
                  <Clock3 size={14} />
                  {txt("Situar")}</button>
              </div>
              {item.stage === "Aprobación" && (
                <button
                  className="bcs-button bcs-approve"
                  disabled={!state.editing}
                  onClick={() => dispatch({ type: "save", activity: { ...item, stage: "Completado" } })}
                >
                  <Check size={14} />
                  {txt("Simular aprobación")}</button>
              )}
            </>
          )}
          {!item && (
            <div className="bcs-related">
              <span className="bcs-eyebrow">{txtN(related.length, "{n} ACTIVIDAD VINCULADA", "{n} ACTIVIDADES VINCULADAS")}</span>
              {related.map((a) => (
                <button
                  key={a.id}
                  onClick={() => dispatch({ type: "select", selection: { kind: "activity", id: a.id } })}
                >
                  <span>
                    <strong>{a.title}</strong>
                    <small>
                      {a.stage} · {timeLabel(a.start)}
                    </small>
                  </span>
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          )}
          {!state.editing && (
            <p className="bcs-observe-note">
              <Eye size={14} />
              {txt("Modo observar. Activa Game Master para editar la demo.")}</p>
          )}
          <button className="bcs-new-context" disabled={!state.editing} onClick={() => setCreating(true)}>
            <CirclePlus size={16} />
            {txt("Crear nueva actividad")}</button>
        </div>
      )}
    </aside>
  );
}
