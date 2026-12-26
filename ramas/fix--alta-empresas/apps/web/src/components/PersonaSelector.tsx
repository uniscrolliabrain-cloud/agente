// PERSONA_CHAT_SELECT_V1 - elige con que profesional digital hablas (LAIA,
// Marcos, Pedro, Antonio, Juan). Solo lista las personas gobernadas que el
// servidor marca como activadas para ti; el runtime vuelve a autorizar en cada
// turno, asi que este control es de presentacion, no un permiso.
import { useEffect, useState, useSyncExternalStore } from "react";
import { apiFetch, captureSession, getSessionRevision, subscribeToSessionChanges } from "../api/client";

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
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  const [loadedRevision, setLoadedRevision] = useState<number | null>(null);
  const [personas, setPersonas] = useState<PersonaEntry[]>([]);
  const [rosterRevision, setRosterRevision] = useState(0);

  useEffect(() => {
    const refresh = () => setRosterRevision(current => current + 1);
    window.addEventListener("agntia:actor-activation-changed", refresh);
    return () => window.removeEventListener("agntia:actor-activation-changed", refresh);
  }, []);

  useEffect(() => {
    const session = captureSession();
    const controller = new AbortController();
    let cancelled = false;
    setLoadedRevision(null);
    setPersonas([]);
    void (async () => {
      try {
        const res = await apiFetch<{ personas: PersonaEntry[] }>("/api/agent-personas", {signal:controller.signal});
        if (!cancelled && session.isCurrent()) { setPersonas((res.personas ?? []).filter((p) => p.chatSelectable === true)); setLoadedRevision(revision); }
      } catch {
        /* sin personas gobernadas: el chat sigue como siempre */
      }
    })();
    return () => { cancelled = true; controller.abort(); };
  }, [revision, rosterRevision]);

  if (loadedRevision !== revision || personas.length === 0) return null;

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
