// AGENDA_PIEZAS_V1 - la cara y la tarea de la agenda. El chat usa estas mismas piezas en sus tarjetas.
import { useId, useState } from "react";
import { AlarmClock, Check, Repeat } from "lucide-react";
import type { Despertar } from "../../api/agenda";
import { local, txt } from "../../i18n";
import { label, personOf, span, type Entry, type Person } from "./model";

export function Face({ person, size = 40 }: { person: Person; size?: number }) {
  return (
    <span className="ag-face" style={{ width: size, height: size, ["--tone" as string]: person.tone, fontSize: size * 0.4 }}>
      {person.photo ? <img src={`${import.meta.env.BASE_URL}equipo/${person.photo}.webp`} alt="" width={size} height={size} draggable={false} /> : person.name[0]}
    </span>
  );
}

const ESTADOS: Record<Despertar["estado"], string> = { despierto: txt("Despierto, trabajando"), terminado: txt("Dice que ha terminado"), tiempo: txt("Se le acabó el tiempo"), fallo: txt("No pudo terminar"), parado: txt("Lo paraste") };
const hora = (at: string) => new Date(at).toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" });
/** Lo que pasó al despertarle. Lo guardado lo dice GitHub, no el agente. */
function Wake({ d }: { d: Despertar }) {
  return <div className="ag-wake" data-estado={d.estado}>
    <strong>{ESTADOS[d.estado]}</strong><span>{d.fin ? txt("{desde} a {fin}", { desde: hora(d.desde), fin: hora(d.fin) }) : txt("{desde}, como mucho hasta las {hasta}", { desde: hora(d.desde), hasta: hora(d.hasta) })}{d.motivo ? ` · ${d.motivo}` : ""}</span>
    {d.guardado.map((g) => <a key={g.commit + g.archivo} href={`https://github.com/${g.repo}/commit/${g.commit}`} target="_blank" rel="noreferrer">{g.archivo}</a>)}
    {d.estado !== "despierto" && !d.guardado.length && <span>{txt("No ha guardado nada en GitHub.")}</span>}
  </div>;
}

/** El título abre su descripción ahí mismo; cambiar la tarea es otro botón. */
export function Task({ entry, showFace, busy, onOpen, onToggle, showDay, wake, onWake }: { wake?: Despertar | undefined; /** Despertarle sin esperar a su hora. */ onWake?: (() => void) | undefined; entry: Entry; showFace: boolean; busy: boolean; onOpen: () => void; onToggle: () => void; showDay?: boolean }) {
  const [open, setOpen] = useState(false), id = useId();
  const p = personOf(entry.person);
  const meta = [showDay && entry.date ? label(entry.date, { weekday: "short", day: "numeric" }) : "", entry.time, entry.minutes ? span(entry.minutes) : "", entry.category].filter(Boolean).join(" · ");
  const body = <>
    {showFace && <Face person={p} size={34} />}
    <span className="ag-task-text"><strong>{entry.title}</strong><span>{meta}{entry.item && entry.item.repeat !== "no" && <Repeat size={11} aria-label={txt("Se repite")} />}{entry.item?.despierta && <AlarmClock size={12} aria-label={txt("Con alarma")} />}</span></span>
  </>;
  return (
    <article className="ag-task" data-done={entry.done || undefined} data-priority={entry.priority} data-open={open || undefined} style={{ ["--tone" as string]: p.tone }}>
      {entry.item
        ? <button type="button" className="ag-task-open" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} aria-label={txt("{titulo}, {persona}{meta}{prioridad}", { titulo: entry.title, persona: p.name, meta: meta ? `, ${meta}` : "", prioridad: entry.priority === "alta" ? txt(", prioridad alta") : "" })}>{body}</button>
        : <div className="ag-task-open">{body}</div>}
      {entry.item && <button type="button" className="ag-check" aria-pressed={entry.done} aria-label={txt("{accion}: {titulo}", { accion: entry.done ? txt("Volver a dejar pendiente") : txt("Marcar hecha"), titulo: entry.title })} disabled={busy} onClick={onToggle}><Check size={15} strokeWidth={3} /></button>}
      {entry.item && <div id={id} className="ag-more" hidden={!open}>
        <p>{entry.notes || txt("Todavía no tiene descripción.")}</p>
        {wake && <Wake d={wake} />}
        {onWake && <button type="button" className="ag-soft" disabled={busy || wake?.estado === "despierto"} onClick={onWake}>{txt("Despertar ahora")}</button>}
        <button type="button" className="ag-soft" onClick={onOpen} aria-label={txt("Cambiar: {titulo}", { titulo: entry.title })}>{txt("Cambiar")}</button>
      </div>}
    </article>
  );
}
