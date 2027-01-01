// COMMAND_CENTER_BRIEFING_V1 - resumen de la jornada.
//
// El texto se calcula con los datos del tenant (GET /api/company); no hay
// todavia endpoint de briefing del LLM ni audio, asi que no se simula ninguna
// de las dos cosas. Cuando exista se sustituye solo este componente.
import { MessageSquare, Sparkles } from "lucide-react";
import { txt, txtN } from "../../i18n";
import type { CompanyOverview } from "../../api/company";

export function briefingText(overview: CompanyOverview): string {
  const { tasks, agents, members, tenant } = overview;
  if (tasks.total === 0) {
    return txt("No hay tareas en la consulta disponible de {empresa}. No acredita ausencia de actividad empresarial.", { empresa: tenant.name });
  }

  const head: string[] = [];
  if (tasks.running > 0) {
    head.push(txtN(tasks.running, "{n} tarea sigue en marcha", "{n} tareas siguen en marcha"));
  }
  if (tasks.waiting > 0) {
    head.push(txtN(tasks.waiting, "{n} espera una decisión o información", "{n} esperan una decisión o información"));
  }
  if (tasks.failed > 0) {
    head.push(txtN(tasks.failed, "{n} ha fallado", "{n} han fallado"));
  }

  const done =
    tasks.succeeded > 0
      ? txtN(tasks.succeeded, "Se ha cerrado {n} tarea.", "Se han cerrado {n} tareas.")
      : "";
  const activeAgents = agents.filter((agent) => agent.active).length;

  return [
    head.length > 0 ? `${head.join(", ")}.` : "",
    done,
    txt("{agentes} y {personas} en {empresa}.", {
      agentes: txtN(activeAgents, "{n} agente habilitado", "{n} agentes habilitados"),
      personas: txtN(members.length, "{n} persona", "{n} personas"),
      empresa: tenant.name,
    }),
  ]
    .filter(Boolean)
    .join(" ");
}

interface Props {
  overview: CompanyOverview;
  hasFinishedWork: boolean;
  onSeeWork: () => void;
  onOpenChat?: () => void;
}

export function BriefingCard({ overview, hasFinishedWork, onSeeWork, onOpenChat }: Props) {
  return (
    <section className="cc-briefing" aria-label={txt("Briefing de LAIA")}>
      <div className="cc-briefing-head">
        <Sparkles size={14} />
        {txt("Briefing de LAIA")}</div>
      <p className="cc-briefing-text">{briefingText(overview)}</p>
      <div className="cc-briefing-actions">
        {onOpenChat && (
          <button type="button" className="cc-btn primary" onClick={onOpenChat}>
            <MessageSquare size={14} /> {" "}{txt("Preguntar a LAIA")}</button>
        )}
        {hasFinishedWork && (
          <button type="button" className="cc-btn" onClick={onSeeWork}>
            {txt("Ver qué hizo")}</button>
        )}
      </div>
    </section>
  );
}
