// PERSONA_CHAT_SELECT_V1 - elige con que profesional digital hablas (LAIA,
// Marcos, Pedro, Antonio, Juan). Solo lista las personas gobernadas que el
// servidor marca como activadas para ti; el runtime vuelve a autorizar en cada
// turno, asi que este control es de presentacion, no un permiso.
import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";

interface PersonaEntry {
  personaId: string;
  displayName: string;
  role: string;
  chatSelectable?: boolean;
}

interface Props {
  value?: string;
  onChange?: (id: string | undefined) => void;
}

export default function PersonaSelector({ value, onChange }: Props) {
  const [personas, setPersonas] = useState<PersonaEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await apiFetch<{ personas: PersonaEntry[] }>("/api/agent-personas");
        if (!cancelled) setPersonas((res.personas ?? []).filter((p) => p.chatSelectable === true));
      } catch {
        /* sin personas gobernadas: el chat sigue como siempre */
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (personas.length === 0) return null;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, flexWrap: "wrap" }} aria-label="Profesional digital">
      <span style={{ fontSize: 11, color: "var(--v2-text-3)" }}>Hablar con:</span>
      <button
        type="button"
        className="v2-pill"
        aria-pressed={!value}
        onClick={() => onChange?.(undefined)}
        style={{ padding: "4px 10px", fontSize: 12, fontWeight: value ? 400 : 600 }}
      >
        Asistente
      </button>
      {personas.map((p) => (
        <button
          key={p.personaId}
          type="button"
          className="v2-pill"
          aria-pressed={value === p.personaId}
          title={p.role}
          onClick={() => onChange?.(p.personaId)}
          style={{ padding: "4px 10px", fontSize: 12, fontWeight: value === p.personaId ? 600 : 400 }}
        >
          {p.displayName}
        </button>
      ))}
    </div>
  );
}
