// EQUIPO_HOY_V1 - qué busca hoy cada profesional y qué tiene previsto, con acceso a su ficha.
import { useEffect, useState } from "react";
import { captureSession } from "../../api/client";
import { readTeamToday, type TeamToday as Today } from "../../api/professionals";
import { Face } from "../../workspaces/agenda-v1/AgendaWorkspace";
import { ProfessionalSheet } from "../../workspaces/agenda-v1/ProfessionalSheet";
import { label, personOf, type Person } from "../../workspaces/agenda-v1/model";
import "./team-today.css";

type Row = Today["team"][number];
export function teamLine({ journey, next, planned, done }: Row): string {
  if (journey?.title && journey.day <= journey.of) return journey.day === 0 ? `Empieza el ${label(journey.start, { day: "numeric", month: "long" })}: ${journey.title}` : journey.title;
  if (next) return `${next.time} · ${next.title}`;
  return planned && planned === done ? "Todo lo de hoy, hecho" : "Sin plan para hoy";
}
const plan = ({ planned, done }: Row) => (planned ? `${done} de ${planned}` : "");

export default function TeamToday() {
  const [session] = useState(captureSession);
  const [team, setTeam] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<Person | null>(null);
  useEffect(() => {
    const c = new AbortController();
    readTeamToday(c.signal).then((r) => { if (session.isCurrent()) setTeam(r.team); }, () => { if (!c.signal.aborted) setFailed(true); });
    return () => c.abort();
  }, [session]);
  if (!team) return failed ? <p className="tt-note" role="status">Ahora mismo no puedo leer el plan del equipo.</p> : null;
  return (
    <section className="tt" aria-label="Tu equipo hoy">
      <h2>Tu equipo hoy</h2>
      <ul>{team.map((row) => { const person = personOf(row.person); return (
        <li key={row.person}><button type="button" onClick={() => setOpen(person)}>
          <Face person={person} size={44} />
          <span><strong>{person.name}</strong><em>{teamLine(row)}</em></span>
          {plan(row) && <small aria-label={`${row.done} de ${row.planned} tareas de hoy marcadas como hechas`}>{plan(row)}</small>}
        </button></li>); })}</ul>
      {open && <ProfessionalSheet person={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
