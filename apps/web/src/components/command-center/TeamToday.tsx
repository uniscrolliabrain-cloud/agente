// EQUIPO_HOY_V1 - qué busca hoy cada profesional y qué tiene previsto, con acceso a su ficha.
import { useState } from "react";
import { txt } from "../../i18n";
import type { TeamToday as Today } from "../../api/professionals";
import { useTeamToday } from "../../hooks/useTalkTo";
import { Face } from "../../workspaces/agenda-v1/Task";
import { ProfessionalSheet } from "../../workspaces/agenda-v1/ProfessionalSheet";
import { label, personOf, type Person } from "../../workspaces/agenda-v1/model";
import "./team-today.css";

type Row = Today["team"][number];
export function teamLine({ journey, next, planned, done }: Row): string {
  if (next) return `${next.time} · ${next.title}`;
  if (journey?.title && journey.day <= journey.of) return journey.day === 0 ? txt("Empieza el {fecha}: {titulo}", { fecha: label(journey.start, { day: "numeric", month: "long" }), titulo: journey.title }) : journey.title;
  return planned && planned === done ? txt("Todo lo de hoy, hecho") : txt("Sin plan para hoy");
}
const plan = ({ planned, done }: Row) => (planned ? txt("{hechas} de {total}", { hechas: done, total: planned }) : "");

export default function TeamToday() {
  const { data: team, error } = useTeamToday();
  const [open, setOpen] = useState<Person | null>(null);
  if (!team) return error ? <p className="tt-note" role="status">{txt("Ahora mismo no puedo leer el plan del equipo.")}</p> : null;
  return (
    <section className="tt" aria-label={txt("Tu equipo hoy")}>
      <h2>{txt("Tu equipo hoy")}</h2>
      <ul>{team.map((row) => { const person = personOf(row.person); return (
        <li key={row.person}><button type="button" onClick={() => setOpen(person)}>
          <Face person={person} size={44} />
          <span><strong>{person.name}</strong><em>{teamLine(row)}</em></span>
          {plan(row) && <small aria-label={txt("{hechas} de {total} tareas de hoy marcadas como hechas", { hechas: row.done, total: row.planned })}>{plan(row)}</small>}
        </button></li>); })}</ul>
      {open && <ProfessionalSheet person={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
