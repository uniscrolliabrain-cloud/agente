// PERSONA_CHAT_SELECT_V1 - elige con que profesional digital hablas (LAIA,
// Marcos, Pedro, Antonio, Juan). Solo lista las personas gobernadas que el
// servidor marca como activadas para ti; el runtime vuelve a autorizar en cada
// turno, asi que este control es de presentacion, no un permiso.
import { useEffect, useState, useSyncExternalStore } from "react";
import { txt } from "../i18n";
import { apiFetch, captureSession, getSessionRevision, subscribeToSessionChanges } from "../api/client";

interface PersonaEntry {
  personaId: string;
  displayName: string;
  role: string;
  chatSelectable?: boolean;
  avatar?: { kind: string; url?: string } | null;
}

function PersonaPortrait({ persona }: { persona: PersonaEntry }) {
  const raw = persona.avatar?.url;
  let src: string | undefined;
  if (raw && (persona.avatar?.kind === "image" || persona.avatar?.kind === "generated-portrait")) {
    try { const url = new URL(raw); if (url.protocol === "https:" && !url.username && !url.password) src = url.href; } catch { /* no published usable portrait */ }
  }
  const [failed, setFailed] = useState<string>();
  const initials = persona.displayName.trim().split(/\s+/).slice(0,2).map(s => s[0]).join("").toUpperCase();
  return <span aria-hidden="true" style={{display:"inline-flex",width:24,height:24,borderRadius:"50%",overflow:"hidden",alignItems:"center",justifyContent:"center",background:"var(--v2-bg-soft)",verticalAlign:"middle",marginRight:6}}>{src && failed !== src ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(src)} style={{width:"100%",height:"100%",objectFit:"cover"}} /> : initials}</span>;
}

interface Props {
  value?: string;
  onChange?: (id: string | undefined) => void;
  /** TRANSVERSAL_V3 - siempre hay alguien al habla: no se ofrece «Asistente» sin nombre. */
  governed?: boolean;
}

export default function PersonaSelector({ value, onChange, governed }: Props) {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  const [loadedRevision, setLoadedRevision] = useState<number | null>(null);
  const [personas, setPersonas] = useState<PersonaEntry[]>([]);
  const [failedRevision, setFailedRevision] = useState<number | null>(null);

  useEffect(() => {
    const session = captureSession();
    const controller = new AbortController();
    let cancelled = false;
    setLoadedRevision(null);
    setFailedRevision(null);
    setPersonas([]);
    void (async () => {
      try {
        const res = await apiFetch<{ personas: PersonaEntry[] }>("/api/agent-personas", {signal:controller.signal});
        if (!cancelled && session.isCurrent()) { setPersonas((res.personas ?? []).filter((p) => p.chatSelectable === true)); setLoadedRevision(revision); }
      } catch {
        if (!cancelled && session.isCurrent()) setFailedRevision(revision);
      }
    })();
    return () => { cancelled = true; controller.abort(); };
  }, [revision]);

  if (failedRevision === revision) return <div role="status">{txt("No se pudo consultar la lista de profesionales.")}</div>;
  if (loadedRevision !== revision) return null;
  if (personas.length === 0 && !value) return null;
  const selected = personas.find((p) => p.personaId === value);
  const labelFor = (p: PersonaEntry) => {
    const base = `${p.displayName} · ${p.role}`;
    return personas.some((other) => other.personaId !== p.personaId && other.displayName === p.displayName && other.role === p.role)
      ? `${base} (${p.personaId})` : base;
  };
  const selectionLabel = value
    ? governed && selected ? txt("Hablas con {nombre}. También puedes pedirlo con tus palabras: «pásame con…».", { nombre: selected.displayName })
      : selected ? txt("Interlocutor seleccionado: {persona}. La autorización se comprueba al enviar.", { persona: labelFor(selected) }) : txt("La selección actual no figura en el catálogo disponible.")
    : txt("Asistente seleccionado.");

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, flexWrap: "wrap" }} aria-label={txt("Profesional digital")}>
      <span style={{ fontSize: 11, color: "var(--v2-text-3)" }}>{txt("Hablar con:")}</span>
      <span role="status" style={{ flexBasis: "100%", fontSize: 11, color: "var(--v2-text-3)" }}>{selectionLabel}</span>
      {!governed && <button
        type="button"
        className="v2-pill"
        aria-pressed={!value}
        onClick={() => onChange?.(undefined)}
        style={{ padding: "4px 10px", fontSize: 12, fontWeight: value ? 400 : 600 }}
      >
        {txt("Asistente")}</button>}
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
          <PersonaPortrait persona={p} />{labelFor(p)}
        </button>
      ))}
    </div>
  );
}
