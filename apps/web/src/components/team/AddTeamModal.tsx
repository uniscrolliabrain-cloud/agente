// TEAM_ADD_MODAL_V1 - alta de una persona o activacion de un agente.
// En una sesion real la persona se crea con POST /api/company/members y el
// agente con el formulario de POST /api/agent/roles; en el tenant demo ambos
// se anaden a la lista local de ejemplo.
import { useState } from "react";
import { txt } from "../../i18n";
import { AlertCircle, Bot, UserPlus, X } from "lucide-react";
import { initialsOf, type TeamMember } from "./data";

interface Props {
  demo: boolean;
  availableAgents: TeamMember[];
  onClose: () => void;
  onAddPerson: (person: { name: string; email: string; roleLabel: string; role: "admin" | "member" }) => Promise<void>;
  onActivateAgent: (member: TeamMember) => void;
  onCreateAgent: () => void;
}

type Step = "choose" | "invite" | "agent";

export function AddTeamModal({
  demo,
  availableAgents,
  onClose,
  onAddPerson,
  onActivateAgent,
  onCreateAgent,
}: Props) {
  const [step, setStep] = useState<Step>("choose");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleLabel, setRoleLabel] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitPerson = async () => {
    if (!email.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onAddPerson({
        name: name.trim(),
        email: email.trim(),
        roleLabel: roleLabel.trim(),
        role,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : txt("No se pudo añadir a la persona"));
      setBusy(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="team-modal" onClick={(event) => event.stopPropagation()}>
        <div className="team-modal-head">
          <div>
            <h3>{txt("Añadir al equipo")}</h3>
            <p>{txt("Elige cómo quieres hacer crecer tu equipo.")}</p>
          </div>
          <button type="button" className="ghost-icon-button" onClick={onClose} aria-label={txt("Cerrar")}>
            <X size={17} />
          </button>
        </div>

        {error && (
          <div className="chat-error" style={{ marginBottom: 10 }}>
            <AlertCircle size={13} /> {error}
          </div>
        )}

        {step === "choose" && (
          <>
            <button type="button" className="team-opt" onClick={() => setStep("invite")}>
              <UserPlus size={16} />
              <span>
                <b>{txt("Invitar persona")}</b>
                <small>{txt("Da de alta a alguien del equipo con su correo")}</small>
              </span>
            </button>
            <button type="button" className="team-opt" onClick={() => setStep("agent")}>
              <Bot size={16} />
              <span>
                <b>{txt("Activar agente")}</b>
                <small>{txt("Elige y configura un agente de AgntiaPro")}</small>
              </span>
            </button>
            <div className="team-modal-row">
              <button type="button" className="team-btn" onClick={onClose}>
                {txt("Cerrar")}</button>
            </div>
          </>
        )}

        {step === "invite" && (
          <div className="team-form">
            <label htmlFor="team-name">{txt("Nombre completo")}</label>
            <input
              id="team-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={txt("Ej. Marta García")}
              autoFocus
            />

            <label htmlFor="team-email">{txt("Correo")}</label>
            <input
              id="team-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="marta@empresa.com"
            />

            {demo ? (
              <>
                <label htmlFor="team-role">{txt("Rol")}</label>
                <input
                  id="team-role"
                  value={roleLabel}
                  onChange={(event) => setRoleLabel(event.target.value)}
                  placeholder={txt("Ej. Diseñadora")}
                />
              </>
            ) : (
              <>
                <label htmlFor="team-role">{txt("Rol en la empresa")}</label>
                <select
                  id="team-role"
                  value={role}
                  onChange={(event) => setRole(event.target.value as "admin" | "member")}
                >
                  <option value="member">{txt("Miembro · trabaja, no aprueba")}</option>
                  <option value="admin">{txt("Admin · trabaja y aprueba")}</option>
                </select>
              </>
            )}

            <div className="team-modal-row">
              <button type="button" className="team-btn" onClick={() => setStep("choose")} disabled={busy}>
                {txt("Atrás")}</button>
              <button
                type="button"
                className="team-btn primary"
                onClick={() => void submitPerson()}
                disabled={busy || !email.trim()}
              >
                {busy ? txt("Añadiendo…") : demo ? txt("Añadir al equipo") : txt("Enviar invitación")}
              </button>
            </div>
            {!demo && (
              <p className="team-modal-hint">
                {txt("Si el correo ya tiene cuenta, solo se le añade a esta empresa. Si no, se crea la cuenta con estos datos.")}</p>
            )}
          </div>
        )}

        {step === "agent" && (
          <div className="team-form">
            {demo ? (
              availableAgents.length > 0 ? (
                <>
                  <p className="team-modal-hint">{txt("Agentes de AgntiaPro listos para trabajar en tu equipo.")}</p>
                  {availableAgents.map((agent) => (
                    <button
                      key={agent.id}
                      type="button"
                      className="team-opt"
                      onClick={() => {
                        onActivateAgent(agent);
                        onClose();
                      }}
                    >
                      <span className="team-opt-avatar">{initialsOf(agent.name)}</span>
                      <span>
                        <b>
                          {agent.name} — {agent.role}
                        </b>
                        <small>{agent.objetivo ?? txt("Agente de AgntiaPro")}</small>
                      </span>
                    </button>
                  ))}
                </>
              ) : (
                <p className="team-modal-hint">
                  {txt("Todos los agentes del catálogo ya están en el equipo de ejemplo.")}</p>
              )
            ) : (
              <>
                <p className="team-modal-hint">
                  {txt("El agente se crea con la ficha completa: nombre, tono, objetivo, SOPs y memoria.")}</p>
                <button type="button" className="team-opt" onClick={onCreateAgent}>
                  <Bot size={16} />
                  <span>
                    <b>{txt("Nuevo agente")}</b>
                    <small>{txt("Configurar nombre, objetivo y SOPs")}</small>
                  </span>
                </button>
              </>
            )}

            <div className="team-modal-row">
              <button type="button" className="team-btn" onClick={() => setStep("choose")}>
                {txt("Atrás")}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
