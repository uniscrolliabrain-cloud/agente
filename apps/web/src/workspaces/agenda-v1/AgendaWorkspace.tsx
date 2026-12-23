// AGENDA_V1 - la semana de los siete profesionales: equipo, uno a uno y pendientes.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Check, ChevronLeft, ChevronRight, MessageCircle, Plus, Repeat } from "lucide-react";
import InkTitle from "../../components/InkTitle";
import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { refreshTeam } from "../../hooks/useTalkTo";
import { getSessionRevision, subscribeToSessionChanges } from "../../api/client";
import { createAgendaItem, markAgendaItem, readAgenda, removeAgendaItem, updateAgendaItem, type AgendaDraft, type AgendaItem, type AgendaWeek, type PersonId } from "../../api/agenda";
import { withSceneTransition } from "../../design-system/motion-director";
import { PEOPLE, addDays, entriesFor, keyOf, label, mondayOf, personOf, progress, rotaFor, span, weekFrom, weekLabel, type Entry, type Person } from "./model";
import { ProfessionalSheet } from "./ProfessionalSheet";
import { AgendaSheet } from "./AgendaSheet";
import "./agenda.css";

type Tab = "semana" | "pendientes";
const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : "No se ha podido completar. Inténtalo otra vez.");
export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); // sin https no existe randomUUID
  b[6] = (b[6]! & 15) | 64; b[8] = (b[8]! & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function Face({ person, size = 40 }: { person: Person; size?: number }) {
  return (
    <span className="ag-face" style={{ width: size, height: size, ["--tone" as string]: person.tone, fontSize: size * 0.4 }}>
      {person.photo ? <img src={`${import.meta.env.BASE_URL}equipo/${person.photo}.webp`} alt="" width={size} height={size} draggable={false} /> : person.name[0]}
    </span>
  );
}

function Task({ entry, showFace, busy, onOpen, onToggle, showDay }: { entry: Entry; showFace: boolean; busy: boolean; onOpen: () => void; onToggle: () => void; showDay?: boolean }) {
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

export default function AgendaWorkspace(props: { onTalk: (person: string) => void }) {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  return <Agenda key={revision} {...props} />;
}

function Agenda({ onTalk }: { onTalk: (person: string) => void }) {
  const [today, setToday] = useState(() => keyOf(new Date()));
  const [day, setDay] = useState(today);
  const [person, setPerson] = useState<PersonId | null>(null);
  const [tab, setTab] = useState<Tab>("semana");
  const [data, setData] = useState<AgendaWeek | null>(null);
  const [failed, setFailed] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [sheet, setSheet] = useState<{ draft: AgendaDraft; item?: AgendaItem; date: string } | null>(null);
  const [file, setFile] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const monday = mondayOf(day);
  const days = useMemo(() => weekFrom(monday), [monday]);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { const t = setInterval(() => setToday(keyOf(new Date())), 60_000); return () => clearInterval(t); }, []);
  const edits = useRef(0);
  const load = useCallback(async (signal?: AbortSignal) => {
    const before = edits.current;
    try {
      const next = await readAgenda(monday, addDays(monday, 6), signal);
      // Una lectura empezada antes de guardar un cambio ya no vale.
      if (alive.current && !signal?.aborted && before === edits.current) { setData(next); setFailed(""); }
    } catch (e) { if (alive.current && !signal?.aborted) setFailed(messageOf(e)); }
  }, [monday]);
  useEffect(() => { const c = new AbortController(); void load(c.signal); return () => c.abort(); }, [load]);

  useLiveRefresh(() => { if (data && !busy && !sheet) return load(); });

  /** Cambio de pestaña, persona o día: la parte de abajo se va y llega en cascada. */
  const change = (apply: () => void) => withSceneTransition(() => flushSync(apply), body.current);
  const put = (item: AgendaItem) => { edits.current++; void refreshTeam(); setData((d) => d && { ...d, items: [...d.items.filter((i) => i.id !== item.id), item] }); };

  const all = useMemo(() => (data ? entriesFor(data.items, data.routines, days, null) : []), [data, days]);
  const shown = person ? all.filter((e) => e.person === person) : all;
  const current = person ? personOf(person) : null;
  const goal = progress(shown);
  const pending = shown.filter((e) => e.item && !e.done);
  const loads = PEOPLE.map((p) => ({ p, ...progress(all.filter((e) => e.person === p.id)) }));
  const most = Math.max(1, ...loads.map((l) => l.minutes));
  const without = data ? PEOPLE.filter((p) => (!person || p.id === person) && !data.items.some((i) => i.person === p.id)) : [];

  async function toggle(entry: Entry) {
    if (!entry.item || busy) return;
    setBusy(entry.key); setNotice("");
    try { const saved = await markAgendaItem(entry.item.id, entry.item.version, entry.date, !entry.done); if (alive.current) put(saved); }
    catch (e) { if (alive.current) { setNotice(messageOf(e)); await load(); } }
    finally { if (alive.current) setBusy(null); }
  }
  async function prepare() {
    setBusy("rota"); setNotice("");
    try {
      for (const p of without) for (const d of rotaFor(p.id, monday)) await createAgendaItem({ id: newId(), ...d });
    } catch (e) { if (alive.current) setNotice(messageOf(e)); }
    if (alive.current) { await load(); setBusy(null); }
  }
  const add = (date = day) => setSheet({ date, draft: { id: newId(), person: person ?? "laia", title: "", date, time: "10:00", minutes: 60, category: "", priority: "media", repeat: "no" } });
  const open = (entry: Entry) => {
    const i = entry.item!;
    setSheet({ date: entry.date, item: i, draft: { id: i.id, person: i.person, title: i.title, date: i.date, time: i.time, minutes: i.minutes, category: i.category, priority: i.priority, repeat: i.repeat } });
  };
  async function save(draft: AgendaDraft) {
    const { id, ...patch } = draft;
    put(sheet?.item ? await updateAgendaItem(id, sheet.item.version, patch) : await createAgendaItem(draft));
    setSheet(null);
  }
  const row = (e: Entry, showDay = false) => <Task key={e.key} entry={e} showFace={!person} showDay={showDay} busy={busy !== null} onOpen={() => open(e)} onToggle={() => void toggle(e)} />;

  return (
    <main className="ag-root">
      <header className="ag-head">
        <div>
          <h1><InkTitle>{current ? `La semana de ${current.name}` : "La semana del equipo"}</InkTitle></h1>
          <p>{weekLabel(monday)}</p>
        </div>
        <div className="ag-head-actions">
          <div className="ag-week">
            <button type="button" aria-label="Semana anterior" onClick={() => change(() => setDay(addDays(day, -7)))}><ChevronLeft size={19} /></button>
            <button type="button" className="ag-today" disabled={day === today} onClick={() => change(() => setDay(today))}>Hoy</button>
            <button type="button" aria-label="Semana siguiente" onClick={() => change(() => setDay(addDays(day, 7)))}><ChevronRight size={19} /></button>
          </div>
          <button type="button" className="ag-main" onClick={() => add()}><Plus size={18} />Añadir tarea</button>
        </div>
      </header>

      <div className="ag-people" role="group" aria-label="Elegir profesional">
        <button type="button" aria-pressed={!person} onClick={() => person && change(() => setPerson(null))}><span className="ag-face ag-face-all" aria-hidden="true">7</span><span>Todos</span></button>
        {PEOPLE.map((p) => <button key={p.id} type="button" aria-pressed={person === p.id} onClick={() => person !== p.id && change(() => setPerson(p.id))}><Face person={p} size={58} /><span>{p.name}</span></button>)}
      </div>

      <div className="ag-tabs" role="group" aria-label="Vista">
        <button type="button" aria-pressed={tab === "semana"} onClick={() => tab !== "semana" && change(() => setTab("semana"))}>Semana</button>
        <button type="button" aria-pressed={tab === "pendientes"} onClick={() => tab !== "pendientes" && change(() => setTab("pendientes"))}>Pendientes{pending.length ? ` · ${pending.length}` : ""}</button>
      </div>

      {notice && <p className="ag-notice" role="alert">{notice}</p>}
      <div className="ag-stage">
        <div ref={body} className="ag-body" key={`${tab}-${person ?? "todos"}`}>
          {failed && <section className="ag-empty"><h2>No se ha podido abrir la agenda</h2><p>{failed}</p><button type="button" className="ag-soft" onClick={() => void load()}>Reintentar</button></section>}
          {!data && !failed && <p className="ag-wait">Abriendo la agenda…</p>}

          {data && without.length > 0 && (
            <section className="ag-start">
              {!person && <img src={`${import.meta.env.BASE_URL}equipo/equipo.webp`} alt="El equipo de AgntiaPro en la oficina" width={1280} height={720} />}
              <div>
                <h2>{current ? `Prepara la semana de ${current.name}` : "Empieza con una semana preparada"}</h2>
                <p>Una propuesta según sus responsabilidades. Después cambias, mueves o borras lo que quieras.</p>
                <button type="button" className={data.items.length ? "ag-soft" : "ag-main"} disabled={busy !== null} onClick={() => void prepare()}>{busy === "rota" ? "Preparando…" : current || without.length === PEOPLE.length ? "Preparar la semana" : `Preparar la de ${without.map((p) => p.name).join(", ")}`}</button>
              </div>
            </section>
          )}

          {data && current && (
            <section className="ag-person">
              <Face person={current} size={84} />
              <div><h2>{current.name}</h2><p>{current.area}</p>
                <div className="ag-person-actions">
                  <button type="button" className="ag-soft" onClick={() => setFile(true)}>Abrir ficha</button>
                  {data.available[current.id] && <button type="button" className="ag-soft" onClick={() => onTalk(data.available[current.id]!)}><MessageCircle size={16} />Hablar</button>}
                </div>
              </div>
              {goal.total > 0 && <div className="ag-goal">
                <p>Esta semana</p><p className="ag-goal-n"><strong>{goal.done}</strong> de {goal.total} tareas</p>
                <progress max={goal.total} value={goal.done} aria-label="Tareas hechas esta semana" /><small>{span(goal.minutes)} previstas</small>
              </div>}
            </section>
          )}

          {data && tab === "semana" && (all.length > 0 || without.length === 0) && <>
            <div className="ag-days" role="group" aria-label="Día">
              {days.map((d) => { const n = shown.filter((e) => e.date === d && !e.late).length; return (
                <button key={d} type="button" aria-pressed={d === day} aria-current={d === today ? "date" : undefined} aria-label={`${label(d, { weekday: "long", day: "numeric", month: "long" })}, ${n} ${n === 1 ? "tarea" : "tareas"}`} onClick={() => setDay(d)}>
                  <span>{label(d, { weekday: "short" }).slice(0, 3)}</span><strong>{Number(d.slice(8))}</strong><i data-on={n > 0 || undefined} />
                </button>); })}
            </div>
            <div className="ag-board">
              {days.map((d) => { const list = shown.filter((e) => e.date === d && !e.late); return (
                <section key={d} className="ag-col" data-on={d === day || undefined} data-today={d === today || undefined}>
                  <h2>{label(d, { weekday: "long" })} <span>{Number(d.slice(8))}</span></h2>
                  {list.map((e) => row(e))}
                  {!list.length && <p className="ag-free">Sin tareas previstas</p>}
                </section>); })}
            </div>
            {!person && goal.total > 0 && (
              <section className="ag-load">
                <h2>Carga del equipo</h2>
                {loads.map(({ p, total, done, minutes }) => (
                  <button key={p.id} type="button" onClick={() => change(() => setPerson(p.id))}>
                    <Face person={p} size={36} /><span className="ag-load-name">{p.name}</span>
                    <span className="ag-bar" aria-hidden="true"><i style={{ width: `${(minutes / most) * 100}%`, background: p.tone }} /></span>
                    <span className="ag-load-n">{total ? `${done} de ${total} · ${span(minutes)}` : "Libre"}</span>
                  </button>
                ))}
              </section>
            )}
          </>}

          {data && tab === "pendientes" && (
            <div className="ag-pending">
              {([["Atrasadas", pending.filter((e) => e.date < today)], ["Hoy", pending.filter((e) => e.date === today)], ["Próximos días", pending.filter((e) => e.date > today)]] as const).map(([title, list]) =>
                list.length > 0 && <section key={title}><h2>{title} <span>{list.length}</span></h2>{list.map((e) => row(e, true))}</section>)}
              {!pending.length && without.length === 0 && <section className="ag-empty"><h2>Todo al día</h2><p>No queda nada pendiente esta semana.</p></section>}
            </div>
          )}
        </div>
      </div>

      {file && current && <ProfessionalSheet person={current} onClose={() => setFile(false)} />}
      {sheet && <AgendaSheet key={sheet.draft.id} draft={sheet.draft} editing={Boolean(sheet.item)} done={sheet.item?.done.includes(sheet.date) ?? false}
        onClose={() => setSheet(null)} onSave={save}
        onToggle={async () => { put(await markAgendaItem(sheet.item!.id, sheet.item!.version, sheet.date, !sheet.item!.done.includes(sheet.date))); setSheet(null); }}
        onDelete={async () => { await removeAgendaItem(sheet.draft.id); setData((d) => d && { ...d, items: d.items.filter((i) => i.id !== sheet.draft.id) }); setSheet(null); }} />}
    </main>
  );
}
