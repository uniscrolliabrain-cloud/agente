import {
  ChevronDown,
  ChevronRight,
  Clock3,
  Database,
  Flag,
  GitBranch,
  Layers3,
  Pause,
  Play,
  RotateCcw,
  Users,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { txt, txtDato } from "../../i18n";
import { useState, type Dispatch, type ReactNode } from "react";
import {
  DAY_END,
  DAY_START,
  PRESENT,
  actors,
  projects,
  position,
  packIntervals,
  selectionActivities,
  timeLabel,
  type Action,
  type Selection,
  type StudioState,
} from "./model";
import { Avatar } from "./Visualizer";

interface Block {
  id: string;
  label: string;
  start: number;
  end: number;
  selection: Selection;
  tone: string;
}
export default function Timeline({ state, dispatch }: { state: StudioState; dispatch: Dispatch<Action> }) {
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [zoom, setZoom] = useState(false);
  const selected = selectionActivities(state).map((a) => a.id);
  const toggle = (name: string) =>
    setCollapsed((value) => (value.includes(name) ? value.filter((v) => v !== name) : [...value, name]));
  const block = (b: Block, track: number) => (
    <button
      key={b.id}
      className="bcs-time-block"
      data-tone={b.tone}
      data-selected={
        state.selection.kind !== "company" &&
        (state.selection.id === b.selection.id ||
          (b.selection.kind === "activity" && selected.includes(b.selection.id)))
      }
      style={{
        left: `${position(b.start)}%`,
        width: `${((b.end - b.start) / (DAY_END - DAY_START)) * 100}%`,
        top: 5 + track * 30,
      }}
      onClick={() => dispatch({ type: "select", selection: b.selection })}
      title={`${b.label} · ${timeLabel(b.start)}–${timeLabel(b.end)}`}
      aria-label={txt("{label}, de {inicio} a {fin}", { label: b.label, inicio: timeLabel(b.start), fin: timeLabel(b.end) })}
    >
      <span>{b.label}</span>
    </button>
  );
  const lane = (id: string, label: ReactNode, blocks: Block[]) => {
    const packed = packIntervals(blocks);
    return (
      <div className="bcs-time-row" key={id} style={{ height: Math.max(36, packed.tracks * 30 + 4) }}>
        <div className="bcs-lane-label">{label}</div>
        <div className="bcs-lane-track">{packed.blocks.map(({ item, track }) => block(item, track))}</div>
      </div>
    );
  };
  const group = (name: string, icon: ReactNode, content: ReactNode) => (
    <div className="bcs-time-group" key={name}>
      <button className="bcs-group-toggle" aria-expanded={!collapsed.includes(name)} onClick={() => toggle(name)}>
        {collapsed.includes(name) ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
        {icon}
        <span>{name}</span>
      </button>
      {!collapsed.includes(name) && content}
    </div>
  );
  const activityBlock = (id: string, tone: string): Block | undefined => {
    const a = state.activities.find((item) => item.id === id);
    return (
      a && { id: a.id, label: txtDato(a.title), start: a.start, end: a.end, selection: { kind: "activity", id: a.id }, tone }
    );
  };
  const blocksFor = (ids: string[], tone: string) =>
    ids.map((id) => activityBlock(id, tone)).filter((b): b is Block => !!b);
  return (
    <section className="bcs-timeline bcs-panel" aria-label={txt("Timeline multicapa")}>
      <header className="bcs-timeline-header">
        <div>
          <span className="bcs-eyebrow">{txt("EL TIEMPO, EN CONTEXTO")}</span>
          <h2>{txt("La jornada, conectada.")}</h2>
        </div>
        <div className="bcs-timeline-actions">
          <span className="bcs-badge bcs-clock-label">
            {timeLabel(state.clock)}{" "}
            <span>· {state.clock < PRESENT ? txt("Pasado") : state.clock > PRESENT ? txt("Previsto") : txt("Presente")}</span>
          </span>
          <button className="bcs-button" onClick={() => dispatch({ type: "present" })}>
            <RotateCcw size={14} />
            <span>{txt("Volver a ahora")}</span>
          </button>
          <button
            className="bcs-icon-button"
            aria-label={zoom ? txt("Reducir timeline") : txt("Ampliar timeline")}
            onClick={() => setZoom((v) => !v)}
          >
            {zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
          </button>
        </div>
      </header>
      <div
        className="bcs-time-scroll"
        tabIndex={0}
        aria-label={txt("Pistas de la jornada; desplazamiento horizontal disponible")}
      >
        <div className="bcs-time-canvas" style={{ minWidth: zoom ? 1500 : 840 }}>
          <div className="bcs-time-ruler">
            <span>{txt("Dom, 22 nov · Demo")}</span>
            <div
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                dispatch({
                  type: "clock",
                  clock: Math.round(DAY_START + ((event.clientX - rect.left) / rect.width) * (DAY_END - DAY_START)),
                });
              }}
            >
              {Array.from({ length: 11 }, (_, i) => (
                <span key={i} style={{ left: `${i * 10}%` }}>
                  {timeLabel(DAY_START + i * 60)}
                </span>
              ))}
            </div>
          </div>
          <div className="bcs-tracks">
            {group(
              txt("Personas y agentes"),
              <Users size={14} />,
              actors.map((actor) =>
                lane(
                  actor.id,
                  <button onClick={() => dispatch({ type: "select", selection: { kind: "actor", id: actor.id } })}>
                    <Avatar actor={actor} small />
                    <strong>{actor.name}</strong>
                    <small>{txtDato(actor.kind)}</small>
                  </button>,
                  state.activities
                    .filter((a) => a.actor === actor.id)
                    .map((a) => ({
                      id: a.id,
                      label: txtDato(a.title),
                      start: a.start,
                      end: a.end,
                      selection: { kind: "activity", id: a.id },
                      tone: actor.kind === "Agente" ? "violet" : actor.kind === "Humano" ? "sage" : "sand",
                    })),
                ),
              ),
            )}
            {group(
              txt("Procesos de negocio"),
              <GitBranch size={14} />,
              lane(
                "process",
                txt("Captación · Entrega"),
                blocksFor(["demo-brief", "demo-campaign", "demo-proposal", "demo-meeting"], "neutral"),
              ),
            )}
            {group(
              txt("Proyectos y clientes"),
              <Layers3 size={14} />,
              projects.map((project) => {
                const activities = state.activities.filter((a) => a.project === project.id);
                return lane(
                  project.id,
                  <button onClick={() => dispatch({ type: "select", selection: { kind: "project", id: project.id } })}>
                    {txtDato(project.name)}
                  </button>,
                  activities.length
                    ? [
                        {
                          id: project.id,
                          label: `${txtDato(project.name)} · ${project.client}`,
                          start: Math.min(...activities.map((a) => a.start)),
                          end: Math.max(...activities.map((a) => a.end)),
                          selection: { kind: "project", id: project.id },
                          tone: "violet",
                        },
                      ]
                    : [],
                );
              }),
            )}
            {group(
              "Datos e integraciones",
              <Database size={14} />,
              lane("data", "Entradas previstas", [
                {
                  id: "in-brief",
                  label: txt("Brief del cliente"),
                  start: 480,
                  end: 595,
                  selection: { kind: "activity", id: "demo-brief" },
                  tone: "neutral",
                },
                {
                  id: "in-crm",
                  label: txt("CRM · Contactos"),
                  start: 780,
                  end: 890,
                  selection: { kind: "activity", id: "demo-crm" },
                  tone: "neutral",
                },
                {
                  id: "in-client",
                  label: txt("Feedback del cliente"),
                  start: 960,
                  end: 1080,
                  selection: { kind: "client", id: "Estudio Norte" },
                  tone: "neutral",
                },
              ]),
            )}
            {group(
              txt("Riesgos y aprobaciones"),
              <Flag size={14} />,
              lane(
                "risks",
                txt("Puntos de decisión"),
                state.activities
                  .filter((a) => a.stage === "Aprobación")
                  .map((a) => ({
                    id: `risk-${a.id}`,
                    label: txtDato(a.title),
                    start: a.start,
                    end: a.end,
                    selection: { kind: "activity", id: a.id },
                    tone: "amber",
                  })),
              ),
            )}
            <div className="bcs-playhead-track" aria-hidden="true">
              <div className="bcs-playhead" style={{ left: `${position(state.clock)}%` }}>
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
      <footer className="bcs-transport">
        <button
          className="bcs-play-button"
          aria-label={state.playing ? txt("Pausar jornada") : txt("Reproducir jornada")}
          onClick={() => dispatch({ type: "play" })}
        >
          {state.playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <span>{txt("Recorrer jornada")}</span>
        <input
          aria-label={txt("Reloj compartido de la jornada")}
          type="range"
          min={DAY_START}
          max={DAY_END}
          value={state.clock}
          onChange={(e) => dispatch({ type: "clock", clock: Number(e.target.value) })}
        />
        <output>{timeLabel(state.clock)}</output>
        <span className="bcs-transport-note">
          <Clock3 size={13} />
          {txt("Tiempo simulado")}</span>
      </footer>
    </section>
  );
}
