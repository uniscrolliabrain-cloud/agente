// CENTRO_DE_MANDO_ESPACIAL_V1 - composición del Centro de Mando con el lenguaje
// de la portada de Agntia Code: un protagonista, una acción principal y objetos 3D.
//
// Mismo contrato (`CommandCenterEditorialProps`), mismos datos, permisos y
// callbacks que CommandCenterEditorial; no decide permisos. Solo «Tu equipo hoy» lee además el plan
// de los profesionales (EQUIPO_HOY_V1).
// Para volver a la vista anterior basta con cambiar el import en
// `config/visual-composition.tsx`.
import InkTitle from "../../components/InkTitle";
import { txt } from "../../i18n";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Bot, Check, ChevronDown, RefreshCw, UserPlus } from "lucide-react";
import type { CompanyOverview, CompanyTask } from "../../api/company";
import AgentCreateModal from "../../components/AgentCreateModal";
import { BrandMark } from "../../components/BrandMark";
import { AddMemberModal } from "../../components/command-center/AddMemberModal";
import TeamToday from "../../components/command-center/TeamToday";
import CompanyChanges from "../../components/command-center/CompanyChanges";
import GovernedReviewInbox from "../../components/command-center/GovernedReviewInbox";
import SampleDashboardLegacy from "../../components/command-center/SampleDashboardLegacy";
import {
  ROLE_LABEL,
  humanKind,
  isAttention,
  statusLabel,
  todayLabel,
  type CommandFilter,
} from "../../components/command-center/labels";
import { relativeTime } from "../../lib/format";
import type { CommandCenterEditorialProps } from "../command-center-editorial/CommandCenterEditorial";
import { EditorialFrame } from "../command-center-editorial/EditorialFrame";
import { ChangeMark, PresentationChanges } from "../command-center-editorial/PresentationChanges";
import RealityJourney from "../command-center-editorial/RealityJourney";
import { EditorialAttention } from "../command-center-editorial/components/EditorialAttention";
import { EditorialFeed } from "../command-center-editorial/components/EditorialFeed";
import { EditorialOperational } from "../command-center-editorial/components/EditorialOperational";
import { EditorialPanels } from "../command-center-editorial/components/EditorialPanels";
import { ErrorState, LoadingState, Notice } from "../command-center-editorial/components/EditorialStates";
import { EditorialDone, EditorialRunning } from "../command-center-editorial/components/EditorialWork";
import { taskToneClass } from "../command-center-editorial/components/task-presentation";
import decisionsArt from "../apps-launcher/icons/07-linear.webp?url";
import runningArt from "../apps-launcher/icons/16-n8n.webp?url";
import agentsArt from "../apps-launcher/icons/08-chatgpt.webp?url";
import teamArt from "../apps-launcher/icons/18-factorial.webp?url";
import { attentionSentence, greetingFor, nextTask } from "./spatial-copy";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { InicioBloques } from "./InicioBloques";
import "./command-center-spatial.css";

const FEED_STATUSES = new Set(["queued", "scheduled", "paused", "cancelled"]);

/** Contenido secundario: se monta solo al abrirlo, para no cargar la portada. */
function Drawer({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="cms-drawer" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        <span>
          <strong>{title}</strong>
          <small>{hint}</small>
        </span>
        <ChevronDown size={20} aria-hidden="true" />
      </summary>
      {open && <div className="cms-drawer-body">{children}</div>}
    </details>
  );
}

function NextStep({
  overview,
  task,
  who,
  onOpenTask,
  onReviewTask,
  onOpenTasksView,
  onOpenChat,
}: {
  overview: CompanyOverview;
  task: CompanyTask | null;
  who: string;
  onOpenTask?: ((id: string) => void) | undefined;
  onReviewTask?: ((id: string) => void) | undefined;
  onOpenTasksView?: (() => void) | undefined;
  onOpenChat?: (() => void) | undefined;
}) {
  if (!task) {
    const outside = overview.tasks.waiting + overview.tasks.failed;
    return (
      <section className="cms-next" aria-labelledby="cms-next-title">
        <p className="cms-next-label">{txt("Tu próximo paso")}</p>
        <h2 id="cms-next-title">
          {outside > 0
            ? txt("Hay asuntos pendientes en Tareas")
            : overview.tasks.total === 0
              ? txt("Empieza tu primera tarea")
              : txt("No hay decisiones pendientes")}
        </h2>
        <p className="cms-next-context">
          {outside > 0
            ? txt("{n} no aparecen en la lista reciente.", { n: outside })
            : overview.tasks.total === 0
              ? txt("Cuéntale a LAIA qué quieres resolver.")
              : txt("Puedes empezar algo nuevo con LAIA.")}
        </p>
        {outside > 0 && onOpenTasksView ? (
          <button type="button" className="cms-main-action" onClick={onOpenTasksView}>
            {txt("Abrir Tareas")}{" "}<ArrowRight size={20} aria-hidden="true" />
          </button>
        ) : onOpenChat ? (
          <button type="button" className="cms-main-action" onClick={onOpenChat}>
            {txt("Hablar con LAIA")}{" "}<ArrowRight size={20} aria-hidden="true" />
          </button>
        ) : null}
      </section>
    );
  }

  const canReview = task.status === "waiting_approval" && Boolean(onReviewTask);
  const age = relativeTime(task.updatedAt);
  return (
    <section className="cms-next" aria-labelledby="cms-next-title">
      <div className="cms-next-top">
        <p className="cms-next-label">{txt("Tu próximo paso")}</p>
        <span className={`cce-tag ${taskToneClass(task.status)}`.trim()}>{statusLabel(task.status, task.state)}</span>
      </div>
      <h2 id="cms-next-title">
        {task.title}
        <ChangeMark observation={`task:${task.id}`} />
      </h2>
      <p className="cms-next-context">
        {humanKind(task.kind)} · {who}
        {age ? ` · ${age === "ahora" ? txt("ahora") : txt("hace {tiempo}", { tiempo: age })}` : ""}
      </p>
      {canReview ? (
        <>
          <button type="button" className="cms-main-action" onClick={() => onReviewTask?.(task.id)}>
            {txt("Revisar y decidir")}{" "}<ArrowRight size={20} aria-hidden="true" />
          </button>
          {onOpenTask && (
            <button type="button" className="cms-text-action" onClick={() => onOpenTask(task.id)}>
              {txt("Ver la tarea completa")}</button>
          )}
        </>
      ) : onOpenTask ? (
        <button type="button" className="cms-main-action" onClick={() => onOpenTask(task.id)}>
          {task.status === "failed" ? txt("Ver qué ha fallado") : txt("Abrir la tarea")}{" "}
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      ) : null}
    </section>
  );
}

export function CommandCenterSpatial({
  overview,
  loading,
  refreshing,
  error,
  updatedAt,
  demoSession,
  onRefresh,
  onReload,
  onOpenTask,
  onReviewTask,
  onOpenTasksView,
  onOpenAgentsView,
  onOpenTeamView,
  onOpenChat,
}: CommandCenterEditorialProps) {
  const [filter, setFilter] = useState<CommandFilter>("todo");
  const [showSample, setShowSample] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [agentModal, setAgentModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const detail = useRef<HTMLDivElement>(null);
  const [jump, setJump] = useState(0);
  // BLOQUES_V1 - en el móvil cada cifra abre su cortina en vez de llevar más abajo.
  const movil = useMediaQuery("(max-width: 900px)");

  const names = useMemo(() => {
    const map = new Map<string, string>();
    for (const member of overview?.members ?? []) map.set(member.userId, member.name);
    for (const agent of overview?.agents ?? []) map.set(agent.id, agent.name);
    return map;
  }, [overview]);
  const whoFor = (task: CompanyTask) =>
    task.assignedTo ? names.get(task.assignedTo) ?? txt("Responsable no resuelto") : txt("Sin asignar");

  const recent = overview?.tasks.recent ?? [];
  const attention = recent.filter((task) => isAttention(task.status));
  const running = recent.filter((task) => task.status === "running");
  const done = recent.filter((task) => task.status === "succeeded").slice(0, 6);
  const feed = recent
    .filter((task) => FEED_STATUSES.has(task.status))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);
  const next = nextTask(attention);
  // En la vista general la tarjeta principal ya enseña la primera: no se repite.
  const listed = filter === "todo" ? attention.filter((task) => task.id !== next?.id) : attention;
  const all = filter === "todo";

  // Elegir una cifra lleva a su detalle; en móvil queda por debajo de la pantalla.
  useLayoutEffect(() => {
    if (!jump) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    detail.current?.focus({ preventScroll: true });
    detail.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [jump]);
  const choose = (id: CommandFilter) => {
    if (filter === id) return setFilter("todo");
    setFilter(id);
    setJump((value) => value + 1);
  };

  const tiles = overview
    ? [
        {
          id: "aprobaciones" as const,
          label: txt("Para ti"),
          value: overview.tasks.waiting + overview.tasks.failed,
          hint: overview.tasks.failed > 0 ? txt("{n} con error", { n: overview.tasks.failed }) : txt("Decisiones y datos"),
          art: decisionsArt,
        },
        { id: "en-marcha" as const, label: txt("En marcha"), value: overview.tasks.running, hint: txt("{n} tareas en total", { n: overview.tasks.total }), art: runningArt },
        {
          id: "agentes" as const,
          label: txt("Agentes"),
          value: overview.agents.filter((agent) => agent.active).length,
          hint: txt("{n} en la empresa", { n: overview.agents.length }),
          art: agentsArt,
        },
        { id: "equipo" as const, label: txt("Equipo"), value: overview.members.length, hint: txt("Personas con acceso"), art: teamArt },
      ]
    : [];

  const cuadros = (overview: CompanyOverview) => (
    <section className="cms-tiles" aria-label={txt("Resumen de {nombre}", { nombre: overview.tenant.name })}>
      {tiles.map((tile) => (
        <button
          key={tile.id}
          type="button"
          className="cms-tile"
          aria-pressed={filter === tile.id}
          onClick={() => movil ? setFilter(tile.id) : choose(tile.id)}
        >
          <span className="cms-art"><img src={tile.art} alt="" width={160} height={160} /></span>
          <span className="cms-tile-copy">
            <span className="cms-tile-value">{tile.value}</span>
            <span className="cms-tile-label">{tile.label}<ChangeMark observation={`kpi:${tile.id}`} /></span>
            <span className="cms-tile-hint">{tile.hint}</span>
          </span>
        </button>
      ))}
    </section>
  );

  const age = updatedAt ? relativeTime(updatedAt) : "";

  return (
    <EditorialFrame>
      <PresentationChanges overview={!showSample && !error ? overview : null}>
        <div className="cms-view" data-cms-version="spatial-v1">
          <header className="cms-stage">
            <div className="cms-stage-copy">
              <p className="cms-date">{todayLabel()}</p>
              <span className="cms-emblem" aria-hidden="true"><BrandMark size={112} /></span>
              <h1><InkTitle>{greetingFor(new Date().getHours())}</InkTitle></h1>
              {overview && <p className="cms-lead">{attentionSentence(overview)}</p>}
              {onOpenChat && (
                <button type="button" className="cms-ask" onClick={onOpenChat}>
                  <span>{txt("Pregúntale algo a LAIA")}</span>
                  <i aria-hidden="true"><ArrowRight size={20} /></i>
                </button>
              )}
            </div>
            {overview && !showSample && !movil && (
              <NextStep
                overview={overview}
                task={next}
                who={next ? whoFor(next) : ""}
                onOpenTask={onOpenTask}
                onReviewTask={onReviewTask}
                onOpenTasksView={onOpenTasksView}
                onOpenChat={onOpenChat}
              />
            )}
          </header>

          {notice && <Notice text={notice} onClose={() => setNotice(null)} />}
          {error && overview && <ErrorState message={error} retainingData onRetry={onRefresh} />}

          {loading && !overview ? (
            <LoadingState />
          ) : !overview ? (
            <ErrorState message={error ?? txt("No se pudo cargar el estado de la empresa.")} onRetry={onRefresh} />
          ) : showSample ? (
            <SampleDashboardLegacy {...(onOpenChat ? { onOpenChat } : {})} />
          ) : (
            <>
              {!movil && cuadros(overview)}

              {movil && <>
                <InicioBloques overview={overview} atencion={next ? [next, ...attention.filter((task) => task.id !== next.id)] : []} marcha={running} feed={feed} hechas={done} whoFor={whoFor}
                  abre={filter === "todo" ? null : filter} onCerrado={() => setFilter("todo")}
                  cuadros={cuadros(overview)} onOpenTask={onOpenTask} onReviewTask={onReviewTask} onOpenTeamView={onOpenTeamView} onOpenAgentsView={onOpenAgentsView} onOpenChat={onOpenChat} onOpenTasksView={onOpenTasksView} onAddAgent={overview.canManageMembers ? () => setAgentModal(true) : undefined} />
                {overview.canManageMembers && <div className="cms-manage">
                  <button type="button" className="cce-btn" onClick={() => setMemberModal(true)}><UserPlus size={18} aria-hidden="true" />{" "}{txt("Añadir persona")}</button>
                  <button type="button" className="cce-btn" onClick={() => setAgentModal(true)}><Bot size={18} aria-hidden="true" />{" "}{txt("Añadir agente")}</button>
                </div>}
              </>}
              {!movil && all && <TeamToday />}

              {!movil && <div className="cms-detail" ref={detail} tabIndex={-1}>
                {!all && (
                  <button type="button" className="cms-reset" onClick={() => setFilter("todo")}>
                    <Check size={18} aria-hidden="true" /> {" "}{txt("Solo")}{" "}{tiles.find((tile) => tile.id === filter)?.label} {" "}{txt("· ver todo")}</button>
                )}

                {(filter === "aprobaciones" || (all && listed.length > 0)) && (
                  <EditorialAttention
                    tasks={listed}
                    totalAttention={overview.tasks.waiting + overview.tasks.failed}
                    whoFor={whoFor}
                    onOpenTask={onOpenTask}
                    onReviewTask={onReviewTask}
                  />
                )}
                {(filter === "en-marcha" || (all && running.length > 0)) && (
                  <EditorialRunning tasks={running} whoFor={whoFor} onOpenTask={onOpenTask} />
                )}
                {all && <EditorialFeed tasks={feed} whoFor={whoFor} onOpenTask={onOpenTask} />}
                {all && <CompanyChanges />}
                {(filter === "agentes" || (all && done.length > 0)) && (
                  <EditorialDone tasks={done} whoFor={whoFor} onOpenTask={onOpenTask} />
                )}
                {(all || filter === "agentes" || filter === "equipo") && (
                  <>
                    <EditorialPanels
                      members={overview.members}
                      agents={overview.agents}
                      showTeam={all || filter === "equipo"}
                      showAgents
                      canManageMembers={overview.canManageMembers}
                      onOpenTeam={onOpenTeamView}
                      onOpenAgents={onOpenAgentsView}
                      onAddAgent={() => setAgentModal(true)}
                    />
                    {overview.canManageMembers && (
                      <div className="cms-manage">
                        <button type="button" className="cce-btn" onClick={() => setMemberModal(true)}>
                          <UserPlus size={18} aria-hidden="true" /> {" "}{txt("Añadir persona")}</button>
                        <button type="button" className="cce-btn" onClick={() => setAgentModal(true)}>
                          <Bot size={18} aria-hidden="true" /> {" "}{txt("Añadir agente")}</button>
                      </div>
                    )}
                  </>
                )}
              </div>}

              <div className="cms-drawers">
                <Drawer title={txt("Estado operativo")} hint={txt("Agentes, aprobaciones, incidencias y actividad")}>
                  <EditorialOperational
                    overview={overview}
                    onOpenTasks={onOpenTasksView}
                    onOpenAgents={onOpenAgentsView}
                    onOpenTeam={onOpenTeamView}
                  />
                </Drawer>
                {!demoSession && (
                  <Drawer title={txt("Revisiones de seguridad")} hint={txt("Operaciones que necesitan un control adicional")}>
                    <GovernedReviewInbox />
                  </Drawer>
                )}
              </div>
            </>
          )}

          {!demoSession && (
            <div className="cms-drawers">
              <Drawer title={txt("Ideas para avanzar")} hint={txt("Actividades guiadas; no crean tareas")}>
                <RealityJourney onOpenChat={onOpenChat} />
              </Drawer>
            </div>
          )}

          {overview && (
            <footer className="cms-foot">
              <button
                type="button"
                className="cms-refresh"
                onClick={() => { if (!refreshing) onRefresh(); }}
                aria-disabled={refreshing}
              >
                <RefreshCw size={17} className={refreshing ? "cce-spin" : undefined} aria-hidden="true" />
                {refreshing ? txt("Actualizando") : txt("Actualizar")}
              </button>
              {age && <span>{txt("Actualizado")}{" "}{age === "ahora" ? txt("ahora") : txt("hace {tiempo}", { tiempo: age })}.</span>}
              {demoSession ? (
                <>
                  <span>{txt("Estás viendo datos de demostración.")}</span>
                  <button type="button" onClick={() => setShowSample((value) => !value)}>
                    {showSample ? txt("Volver a la demo actual") : txt("Ver el ejemplo anterior")}
                  </button>
                </>
              ) : (
                <span>{txt("El resumen cuenta como máximo las 500 tareas más recientes de")}{" "}{overview.tenant.name}.</span>
              )}
            </footer>
          )}
        </div>
      </PresentationChanges>

      {agentModal && (
        <AgentCreateModal
          onClose={() => setAgentModal(false)}
          onCreated={async (agent) => {
            setAgentModal(false);
            setNotice(txt("Agente \"{nombre}\" creado. Ya aparece en la empresa.", { nombre: agent.name }));
            await onReload();
          }}
        />
      )}
      {memberModal && (
        <AddMemberModal
          isOwner={overview?.role === "owner"}
          onClose={() => setMemberModal(false)}
          onCreated={async (result) => {
            setMemberModal(false);
            const company = overview?.tenant.name ?? txt("la empresa");
            const role = ROLE_LABEL[result.role];
            setNotice(
              result.created
                ? txt("{nombre} tiene cuenta nueva y ya forma parte de {empresa} como {rol}. Puede entrar con su email y contraseña; más adelante con Google o GitHub usando el mismo email.", { nombre: result.user.name, empresa: company, rol: role })
                : txt("{nombre} ya tenía cuenta; se ha añadido a {empresa} como {rol}.", { nombre: result.user.name, empresa: company, rol: role }),
            );
            await onReload();
          }}
        />
      )}
    </EditorialFrame>
  );
}

export default CommandCenterSpatial;
