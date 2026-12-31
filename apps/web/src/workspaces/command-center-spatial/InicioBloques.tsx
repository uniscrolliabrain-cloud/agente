// El Inicio del móvil: cada parte es un bloque como una notificación, con su mazo detrás.
//
// BLOQUES_V1 - los mismos datos y permisos que el Inicio de siempre. Aquí no se aprueba nada: cada botón abre el sitio donde se decide.
import { txt } from "../../i18n";
import { useEffect, useState, type ReactNode } from "react";
import { Bot, CheckCircle2, CircleAlert, CircleHelp, FileText, FolderKanban, Play, UserRound } from "lucide-react";
import type { CompanyOverview, CompanyTask } from "../../api/company";
import { getTaskDetail } from "../../api/tasks";
import type { TaskDetail } from "../../types/api";
import CompanyChanges from "../../components/command-center/CompanyChanges";
import { ROLE_LABEL, humanKind, statusLabel, statusTone } from "../../components/command-center/labels";
import { teamLine } from "../../components/command-center/TeamToday";
import { useTeamToday } from "../../hooks/useTalkTo";
import { useAppBridge } from "../../lib/app-bridge";
import { relativeTime } from "../../lib/format";
import { Dato } from "../bloques-v1/Cortina";
import { Mazo, type Carta } from "../bloques-v1/Mazo";
import { personOf } from "../agenda-v1/model";
import { Foto } from "../piel-v1/Piel";

export type Grupo = "aprobaciones" | "en-marcha" | "agentes" | "equipo";
const TONO = { live: "bien", waiting: "mira", failed: "mal", done: "bien", idle: undefined } as const;
const hace = (iso: string) => { const r = relativeTime(iso); return !r ? undefined : r === "ahora" ? txt("Ahora mismo") : txt("Hace {tiempo}", { tiempo: r }); };

/** Lo que consta de esa tarea. Se pide al abrir la cortina, no antes. */
function Tarea({ id }: { id: string }) {
  const [d, setD] = useState<TaskDetail | null>(null), [mal, setMal] = useState(false);
  useEffect(() => { let vivo = true; getTaskDetail(id).then((x) => { if (vivo) setD(x); }, () => { if (vivo) setMal(true); }); return () => { vivo = false; }; }, [id]);
  if (mal) return <p className="pz-quiet">{txt("No he podido leer el resto. Ábrela para verla entera.")}</p>;
  if (!d) return <p className="pz-quiet" role="status">{txt("Leyendo…")}</p>;
  const { task: t, events, artifacts } = d;
  return <>
    {t.question && <Dato titulo={txt("Lo que te pregunta")}><p>{t.question}</p></Dato>}
    {t.error && <Dato titulo={txt("Qué ha fallado")}><p>{t.error}</p></Dato>}
    {t.result && <Dato titulo={txt("Resultado")}><p>{t.result}</p></Dato>}
    {t.prompt && t.prompt.trim() !== t.title.trim() && <Dato titulo={txt("Lo que se pidió")}><p>{t.prompt}</p></Dato>}
    {artifacts.length > 0 && <Dato titulo={txt("Lo que ha preparado")}><ul>{artifacts.slice(0, 6).map((a) => <li key={a.id}>{a.title}</li>)}</ul></Dato>}
    {events.length > 0 && <Dato titulo={txt("Lo último")}><ul>{[...events].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((e) => <li key={e.id}>{e.title}</li>)}</ul></Dato>}
  </>;
}

export function InicioBloques({ overview, atencion, marcha, feed, hechas, cuadros, whoFor, abre, onCerrado, onOpenTask, onReviewTask, onOpenTeamView, onOpenAgentsView, onOpenChat, onOpenTasksView, onAddAgent }: {
  overview: CompanyOverview; atencion: CompanyTask[]; marcha: CompanyTask[]; feed: CompanyTask[]; hechas: CompanyTask[]; /** Las cuatro cifras. */ cuadros: ReactNode; whoFor: (t: CompanyTask) => string;
  /** El cuadro de arriba que se ha tocado: abre su cortina. */ abre: Grupo | null; onCerrado: () => void;
  onOpenTask?: ((id: string) => void) | undefined; onReviewTask?: ((id: string) => void) | undefined; onOpenTeamView?: (() => void) | undefined; onOpenAgentsView?: (() => void) | undefined; onOpenChat?: (() => void) | undefined; onOpenTasksView?: (() => void) | undefined; /** Solo si puede dar de alta. */ onAddAgent?: (() => void) | undefined;
}) {
  const { data: equipo } = useTeamToday(), bridge = useAppBridge();
  const carta = (t: CompanyTask): Carta => {
    const decide = t.status === "waiting_approval" && onReviewTask, tono = statusTone(t.status);
    return { id: t.id, titulo: t.title, texto: `${humanKind(t.kind)} · ${whoFor(t)}`, icono: tono === "waiting" ? CircleHelp : tono === "failed" ? CircleAlert : tono === "done" ? CheckCircle2 : Play, marca: statusLabel(t.status, t.state), tono: TONO[tono], cuando: hace(t.updatedAt),
      detalle: () => <Tarea key={t.id} id={t.id} />,
      hacer: decide ? { texto: txt("Revisar y decidir"), abre: () => onReviewTask(t.id) } : onOpenTask ? { texto: txt("Abrir la tarea"), abre: () => onOpenTask(t.id) } : undefined };
  };
  const fuera = overview.tasks.waiting + overview.tasks.failed;
  const pendiente: Carta[] = atencion.length ? atencion.map(carta) : [fuera > 0
    ? { id: "fuera", titulo: txt("Hay asuntos pendientes en Tareas"), texto: txt("{n} no caben en esta lista.", { n: fuera }), icono: CircleHelp, hacer: onOpenTasksView ? { texto: txt("Abrir Tareas"), abre: onOpenTasksView } : undefined }
    : { id: "nada", titulo: overview.tasks.total ? txt("No hay decisiones pendientes") : txt("Empieza tu primera tarea"), texto: txt("Cuéntale a LAIA qué quieres resolver."), icono: CheckCircle2, hacer: onOpenChat ? { texto: txt("Hablar con LAIA"), abre: onOpenChat } : undefined }];
  const agentes = overview.agents.map((a): Carta => ({ id: a.id, titulo: a.name, texto: a.active ? txt("Trabajando para tu empresa") : txt("Parado"), icono: Bot, hacer: onOpenAgentsView ? { texto: txt("Abrir Equipo"), abre: onOpenAgentsView } : undefined }));
  if (!agentes.length) agentes.push({ id: "ninguno", titulo: txt("Sin agentes todavía"), texto: txt("Crea el primero y dile a qué se dedica."), icono: Bot, hacer: onAddAgent ? { texto: txt("Crear el primero"), abre: onAddAgent } : undefined });
  const personas = overview.members.map((m): Carta => ({ id: m.userId, titulo: m.name, texto: `${ROLE_LABEL[m.role]}${m.active ? "" : txt(" · cuenta apagada")}`, icono: UserRound, hacer: onOpenTeamView ? { texto: txt("Abrir Equipo"), abre: onOpenTeamView } : undefined }));
  return <div className="cms-bloques">
    <Mazo nombre="decidir" titulo={txt("Tu próximo paso")} cartas={pendiente} abierta={abre === "aprobaciones"} onCerrada={onCerrado} />
    {cuadros}
    {(marcha.length > 0 || abre === "en-marcha") && <Mazo nombre="marcha" titulo={txt("En marcha")} cartas={marcha.map(carta)} vacio={txt("Nadie está trabajando en nada ahora mismo.")} abierta={abre === "en-marcha"} onCerrada={onCerrado} />}
    {!!equipo?.length && <Mazo nombre="equipo-hoy" titulo={txt("Tu equipo hoy")} cartas={equipo.map((r): Carta => { const x = personOf(r.person); return { id: r.person, titulo: x.name, texto: teamLine(r), foto: <Foto agent={x.id} name={x.name} size={44} />, cuando: r.planned ? txt("{hechas} de {total} hechas hoy", { hechas: r.done, total: r.planned }) : x.area, hacer: bridge?.agente ? { texto: txt("Ver su perfil"), abre: () => bridge.agente!(r.person) } : undefined }; })} />}
    <Mazo nombre="perdido" titulo={txt("Lo que te has perdido")} cartas={feed.map(carta)} />
    <CompanyChanges pinta={(cambios, ir) => <Mazo nombre="novedades" titulo={txt("Novedades de la empresa")} cartas={cambios.map((c): Carta => ({ id: `${c.view}:${c.id}`, titulo: c.title, texto: c.kind, icono: c.view === "documents" ? FileText : FolderKanban, cuando: hace(c.at), hacer: { texto: c.view === "documents" ? txt("Abrir Archivos") : txt("Abrir Proyectos"), abre: () => ir(c) } }))} />} />
    <Mazo nombre="hecho" titulo={txt("Lo que ha hecho tu equipo")} cartas={hechas.map(carta)} />
    <Mazo nombre="agentes" titulo={txt("Agentes")} cartas={agentes} ver={onOpenAgentsView && { texto: txt("Ver los agentes"), abre: onOpenAgentsView }} abierta={abre === "agentes"} onCerrada={onCerrado} />
    <Mazo nombre="personas" titulo={txt("Equipo")} cartas={personas} vacio={txt("Todavía estás a solas en tu empresa.")} ver={onOpenTeamView && { texto: txt("Ver el equipo"), abre: onOpenTeamView }} abierta={abre === "equipo"} onCerrada={onCerrado} />
  </div>;
}
