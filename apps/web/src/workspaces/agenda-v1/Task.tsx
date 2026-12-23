// AGENDA_PIEZAS_V1 - la cara y la tarea de la agenda. El chat usa estas mismas piezas en sus tarjetas.
import { Check, Repeat } from "lucide-react";
import { label, personOf, span, type Entry, type Person } from "./model";

export function Face({ person, size = 40 }: { person: Person; size?: number }) {
  return (
    <span className="ag-face" style={{ width: size, height: size, ["--tone" as string]: person.tone, fontSize: size * 0.4 }}>
      {person.photo ? <img src={`${import.meta.env.BASE_URL}equipo/${person.photo}.webp`} alt="" width={size} height={size} draggable={false} /> : person.name[0]}
    </span>
  );
}

export function Task({ entry, showFace, busy, onOpen, onToggle, showDay }: { entry: Entry; showFace: boolean; busy: boolean; onOpen: () => void; onToggle: () => void; showDay?: boolean }) {
  const p = personOf(entry.person);
  const meta = [showDay ? label(entry.date, { weekday: "short", day: "numeric" }) : "", entry.time, entry.minutes ? span(entry.minutes) : "", entry.category].filter(Boolean).join(" · ");
  const body = <>
    {showFace && <Face person={p} size={34} />}
    <span className="ag-task-text"><strong>{entry.title}</strong><span>{meta}{entry.item && entry.item.repeat !== "no" && <Repeat size={11} aria-label="Se repite" />}</span></span>
  </>;
  return (
    <article className="ag-task" data-done={entry.done || undefined} data-priority={entry.priority} style={{ ["--tone" as string]: p.tone }}>
      {entry.item
        ? <button type="button" className="ag-task-open" onClick={onOpen} aria-label={`${entry.title}, ${p.name}, ${meta}${entry.priority === "alta" ? ", prioridad alta" : ""}`}>{body}</button>
        : <div className="ag-task-open">{body}</div>}
      {entry.item && <button type="button" className="ag-check" aria-pressed={entry.done} aria-label={`${entry.done ? "Volver a dejar pendiente" : "Marcar hecha"}: ${entry.title}`} disabled={busy} onClick={onToggle}><Check size={15} strokeWidth={3} /></button>}
    </article>
  );
}
