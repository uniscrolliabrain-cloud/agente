// Estado operativo: seis bloques con el mismo contenido que producción
// (agentes, en marcha, aprobaciones, equipo, incidencias, actividad). El detalle
// es inline en escritorio y hoja inferior en móvil; la acción solo existe si hay
// callback real.
import { ChangeMark } from "../PresentationChanges";
import { txt } from "../../../i18n";
import { useEffect, useState, type ReactNode } from "react";
import { Activity, AlertTriangle, Bot, CheckCircle2, Play, Users } from "lucide-react";
import type { CompanyOverview } from "../../../api/company";
import { EditorialSheet } from "./EditorialSheet";
import { SectionHeader } from "./EditorialStates";

interface Block {
  id: string;
  icon: ReactNode;
  title: string;
  desc: string;
  num: string;
  detail: string;
  action?: { label: string; run: () => void };
}

function useNarrow(breakpoint = 620): boolean {
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.matchMedia(`(max-width: ${breakpoint}px)`).matches,
  );
  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [breakpoint]);
  return narrow;
}

export function EditorialOperational({
  overview,
  onOpenTasks,
  onOpenAgents,
  onOpenTeam,
}: {
  overview: CompanyOverview;
  onOpenTasks?: (() => void) | undefined;
  onOpenAgents?: (() => void) | undefined;
  onOpenTeam?: (() => void) | undefined;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const narrow = useNarrow();
  const activeAgents = overview.agents.filter((agent) => agent.active).length;
  const { waiting, failed, running, total, succeeded } = overview.tasks;

  const blocks: Block[] = [
    {
      id: "agentes",
      icon: <Bot size={16} aria-hidden="true" />,
      title: txt("Agentes"),
      desc: txt("Quién trabaja y quién está en pausa"),
      num: txt("{n} activos", { n: activeAgents }),
      detail: txt("{activos} de {total} agentes están activos en {empresa}. Los que están en pausa no reciben trabajo nuevo.", { activos: activeAgents, total: overview.agents.length, empresa: overview.tenant.name }),
      ...(onOpenAgents ? { action: { label: txt("Abrir agentes"), run: onOpenAgents } } : {}),
    },
    {
      id: "en-marcha",
      icon: <Play size={16} aria-hidden="true" />,
      title: txt("En marcha"),
      desc: txt("Trabajo ejecutándose ahora"),
      num: txt("{n} tareas", { n: running }),
      detail: txt("{enmarcha} tareas en ejecución de {total} registradas. {cerradas} cerradas hasta ahora.", { enmarcha: running, total, cerradas: succeeded }),
      ...(onOpenTasks ? { action: { label: txt("Abrir tareas"), run: onOpenTasks } } : {}),
    },
    {
      id: "aprobaciones",
      icon: <CheckCircle2 size={16} aria-hidden="true" />,
      title: txt("Aprobaciones"),
      desc: txt("Decisiones pendientes del owner"),
      num: waiting === 0 ? txt("Sin pendientes") : txt("{n} pendientes", { n: waiting }),
      detail:
        waiting === 0
          ? txt("No hay tareas esperando tu autorización.")
          : txt("{n} tareas esperan una decisión o información. Se revisan desde «Requiere tu atención» o desde Tareas.", { n: waiting }),
      ...(onOpenTasks ? { action: { label: txt("Ver pendientes"), run: onOpenTasks } } : {}),
    },
    {
      id: "equipo",
      icon: <Users size={16} aria-hidden="true" />,
      title: txt("Equipo"),
      desc: txt("Personas con acceso a la empresa"),
      num: txt("{n} personas", { n: overview.members.length }),
      detail: txt("{n} personas tienen acceso a {empresa}. El alta de personas la gestiona el owner.", { n: overview.members.length, empresa: overview.tenant.name }),
      ...(onOpenTeam ? { action: { label: txt("Abrir equipo"), run: onOpenTeam } } : {}),
    },
    {
      id: "incidencias",
      icon: <AlertTriangle size={16} aria-hidden="true" />,
      title: txt("Incidencias"),
      desc: txt("Tareas fallidas o bloqueadas"),
      num: failed === 0 ? txt("Sin incidencias") : txt("{n} con error", { n: failed }),
      detail:
        failed === 0
          ? txt("Ninguna tarea ha fallado.")
          : txt("{n} tareas han fallado. Ábrelas para ver el error y volver a lanzarlas.", { n: failed }),
      ...(onOpenTasks ? { action: { label: txt("Revisar fallos"), run: onOpenTasks } } : {}),
    },
    {
      id: "actividad",
      icon: <Activity size={16} aria-hidden="true" />,
      title: txt("Actividad"),
      desc: txt("Tareas registradas en la empresa"),
      num: txt("{n} en total", { n: total }),
      detail: txt("{total} tareas registradas: {enmarcha} en marcha, {esperando} esperando decisión, {cerradas} cerradas y {conerror} con error.", { total, enmarcha: running, esperando: waiting, cerradas: succeeded, conerror: failed }),
      ...(onOpenTasks ? { action: { label: txt("Abrir tareas"), run: onOpenTasks } } : {}),
    },
  ];

  const current = blocks.find((block) => block.id === selected) ?? null;

  const detail = current ? (
    <>
      <h3 className="cce-block-detail-title">
        {current.title} · {current.num}
      </h3>
      <p>{current.detail}</p>
      {current.action && (
        <button type="button" className="cce-btn cce-btn--primary cce-btn--small" onClick={current.action.run}>
          {current.action.label}
        </button>
      )}
    </>
  ) : null;

  return (
    <section className="cce-section" aria-labelledby="cce-operational-title">
      <SectionHeader
        id="cce-operational-title"
        title={txt("Estado operativo de la empresa")}
        sub={txt("Toda la empresa, no solo correo y calendario")}
      />

      <div className="cce-blocks">
        {blocks.map((block) => {
          const expanded = selected === block.id;
          return (
            <button
              key={block.id}
              type="button"
              className="cce-block"
              data-tone={block.id === "incidencias" && failed > 0 ? "failed" : block.id === "aprobaciones" && waiting > 0 ? "waiting" : undefined}
              aria-expanded={expanded}
              aria-controls={expanded ? "cce-block-detail" : undefined}
              onClick={() => setSelected(expanded ? null : block.id)}
            >
              <span className="cce-block-icon">{block.icon}</span>
              <span className="cce-block-title">{block.title}<ChangeMark observation={`block:${block.id}`} /></span>
              <span className="cce-block-desc">{block.desc}</span>
              <span className="cce-block-num">{block.num}</span>
            </button>
          );
        })}
      </div>

      {current && !narrow && (
        <div className="cce-block-detail" id="cce-block-detail" role="region" aria-live="polite">
          {detail}
        </div>
      )}

      {current && narrow && (
        <EditorialSheet title={`${current.title} · ${current.num}`} onClose={() => setSelected(null)}>
          <div className="cce-block-detail cce-sheet-content" id="cce-block-detail" style={{ border: 0, padding: 0, background: "transparent" }}>
            <p>{current.detail}</p>
            {current.action && (
              <button
                type="button"
                className="cce-btn cce-btn--primary"
                onClick={() => {
                  current.action?.run();
                  setSelected(null);
                }}
              >
                {current.action.label}
              </button>
            )}
          </div>
        </EditorialSheet>
      )}
    </section>
  );
}
