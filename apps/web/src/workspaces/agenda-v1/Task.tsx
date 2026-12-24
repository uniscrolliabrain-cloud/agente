// AGENDA_PIEZAS_V1 - la cara y la tarea de la agenda. El chat usa estas mismas piezas en sus tarjetas.
import { useId, useState } from "react";
import { Check, Repeat } from "lucide-react";
import { label, personOf, span, type Entry, type Person } from "./model";

export function Face({ person, size = 40 }: { person: Person; size?: number }) {
  return (
    <span className="ag-face" style={{ width: size, height: size, ["--tone" as string]: person.tone, fontSize: size * 0.4 }}>
      {person.photo ? <img src={`${import.meta.env.BASE_URL}equipo/${person.photo}.webp`} alt="" width={size} height={size} draggable={false} /> : person.name[0]}
    </span>
  );
}

/** El título abre su descripción ahí mismo; cambiar la tarea es otro botón. */
export function Task({ entry, showFace, busy, onOpen, onToggle, showDay }: { entry: Entry; showFace: boolean; busy: boolean; onOpen: () => void; onToggle: () => void; showDay?: boolean }) {
  const [open, setOpen] = useState(false), id = useId();
  const p = personOf(entry.person);
  const meta = [showDay && entry.date ? label(entry.date, { weekday: "short", day: "numeric" }) : "", entry.time, entry.minutes ? span(entry.minutes) : "", entry.category].filter(Boolean).join(" · ");
  const body = <>
    {showFace && <Face person={p} size={34} />}
    <span className="ag-task-text"><strong>{entry.title}</strong><span>{meta}{entry.item && entry.item.repeat !== "no" && <Repeat size={11} aria-label="Se repite" />}</span></span>
  </>;
  return (
    <article className="ag-task" data-done={entry.done || undefined} data-priority={entry.priority} data-open={open || undefined} style={{ ["--tone" as string]: p.tone }}>
      {entry.item
        ? <button type="button" className="ag-task-open" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} aria-label={`${entry.title}, ${p.name}${meta ? `, ${meta}` : ""}${entry.priority === "alta" ? ", prioridad alta" : ""}`}>{body}</button>
        : <div className="ag-task-open">{body}</div>}
      {entry.item && <button type="button" className="ag-check" aria-pressed={entry.done} aria-label={`${entry.done ? "Volver a dejar pendiente" : "Marcar hecha"}: ${entry.title}`} disabled={busy} onClick={onToggle}><Check size={15} strokeWidth={3} /></button>}
      {entry.item && <div id={id} className="ag-more" hidden={!open}>
        <p>{entry.notes || "Todavía no tiene descripción."}</p>
        <button type="button" className="ag-soft" onClick={onOpen} aria-label={`Cambiar: ${entry.title}`}>Cambiar</button>
      </div>}
    </article>
  );
}
