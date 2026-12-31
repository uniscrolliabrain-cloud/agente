// Equipo y agentes: mismos datos, mismos permisos y mismos enlaces de salida
// que la vista original. El alta solo aparece cuando `canManageMembers`.
import { txt } from "../../../i18n";
import { ChangeMark } from "../PresentationChanges";
import { ArrowUpRight, Bot, Plus, Users } from "lucide-react";
import type { CompanyAgent, CompanyMember } from "../../../api/company";
import { ROLE_LABEL } from "../../../components/command-center/labels";

export function EditorialPanels({
  members,
  agents,
  showTeam,
  showAgents,
  canManageMembers,
  onOpenTeam,
  onOpenAgents,
  onAddAgent,
}: {
  members: CompanyMember[];
  agents: CompanyAgent[];
  showTeam: boolean;
  showAgents: boolean;
  canManageMembers: boolean;
  onOpenTeam?: (() => void) | undefined;
  onOpenAgents?: (() => void) | undefined;
  onAddAgent: () => void;
}) {
  return (
    <div className="cce-panels">
      {showTeam && (
        <section className="cce-panel" aria-labelledby="cce-team-title">
          <div className="cce-panel-head">
            <h2 className="cce-panel-title" id="cce-team-title">
              <Users size={16} aria-hidden="true" /> {" "}{txt("Equipo")}</h2>
            {onOpenTeam && (
              <button type="button" className="cce-volumen" onClick={onOpenTeam} aria-label={txt("Ver el equipo")} title={txt("Ver el equipo")}>
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          {members.length === 0 ? (
            <div className="cce-empty">{txt("Sin personas todavía.")}</div>
          ) : (
            members.map((member) => (
              <div key={member.userId} className="cce-person">
                <span className="cce-avatar" aria-hidden="true">
                  {member.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="cce-row-body">
                  <span className="cce-person-name">{member.name}<ChangeMark observation={`member:${member.userId}`} /></span>
                  <span className="cce-person-meta">{member.email}</span>
                </span>
                <span className={`cce-tag ${member.role === "owner" ? "cce-tag--info" : ""}`.trim()}>
                  {ROLE_LABEL[member.role]}
                </span>
              </div>
            ))
          )}
        </section>
      )}

      {showAgents && (
        <section className="cce-panel" aria-labelledby="cce-agents-title">
          <div className="cce-panel-head">
            <h2 className="cce-panel-title" id="cce-agents-title">
              <Bot size={16} aria-hidden="true" /> {" "}{txt("Agentes")}</h2>
            {onOpenAgents && (
              <button type="button" className="cce-volumen" onClick={onOpenAgents} aria-label={txt("Ver los agentes")} title={txt("Ver los agentes")}>
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          {agents.length === 0 ? (
            <div className="cce-empty" style={{ flexDirection: "column", alignItems: "flex-start" }}>
              <span>{txt("Sin agentes todavía.")}</span>
              {canManageMembers && (
                <button type="button" className="cce-btn cce-btn--small cce-crear" onClick={onAddAgent}>
                  <i className="cce-volumen" aria-hidden="true"><Plus size={18} /></i>{" "}{txt("Crear el primero")}
                </button>
              )}
            </div>
          ) : (
            agents.map((agent) => (
              <div key={agent.id} className="cce-person">
                <span className="cce-avatar cce-avatar--agent" aria-hidden="true">
                  {agent.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="cce-row-body">
                  <span className="cce-person-name">{agent.name}<ChangeMark observation={`agent:${agent.id}`} /></span>
                  <span className="cce-person-meta">{agent.active ? txt("Activo") : txt("En pausa")}</span>
                </span>
                <span
                  className={`cce-state-dot ${agent.active ? "cce-state-dot--on" : ""}`.trim()}
                  role="img"
                  aria-label={agent.active ? txt("Activo") : txt("En pausa")}
                />
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
