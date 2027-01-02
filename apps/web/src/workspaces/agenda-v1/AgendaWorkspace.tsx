// AGENDA_V1 - la semana del equipo, uno a uno, y el tablero de quien dirige la empresa.
import Acciones from "../piel-v1/Acciones";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight, MessageCircle, Plus } from "lucide-react";
import InkTitle from "../../components/InkTitle";
import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { refreshTeam } from "../../hooks/useTalkTo";
import { getSessionRevision, subscribeToSessionChanges } from "../../api/client";
import { addPreparedIdeas, createAgendaItem, markAgendaItem, readAgenda, removeAgendaItem, updateAgendaItem, type AgendaDraft, type AgendaItem, type AgendaWeek, type PersonId, wakeNow } from "../../api/agenda";
import { withSceneTransition } from "../../design-system/motion-director";
import { COLUMNS, ME, PEOPLE, addDays, boardOf, entriesFor, keyOf, label, mondayOf, personOf, progress, rotaFor, setMyPhoto, span, weekFrom, weekLabel, type Entry } from "./model";
import { ProfessionalSheet } from "./ProfessionalSheet";
import { AgendaSheet } from "./AgendaSheet";
import { Face, Task } from "./Task";
import { txt, txtN } from "../../i18n";
import "./agenda.css";
import { Abajo } from "../piel-v1/Abajo";

type Tab = "tablero" | "semana" | "pendientes";
const messageOf = (e: unknown) => (e instanceof Error && e.message ? e.message : txt("No se ha podido completar. Inténtalo otra vez."));
export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); // sin https no existe randomUUID
  b[6] = (b[6]! & 15) | 64; b[8] = (b[8]! & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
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
      if (alive.current && !signal?.aborted && before === edits.current) { setMyPhoto(next.me?.photo); setData(next); setFailed(""); }
    } catch (e) { if (alive.current && !signal?.aborted) setFailed(messageOf(e)); }
  }, [monday]);
  useEffect(() => { const c = new AbortController(); void load(c.signal); return () => c.abort(); }, [load]);

  useLiveRefresh(() => { if (data && !busy && !sheet) return load(); });

  /** Cambio de pestaña, persona o día: la parte de abajo se va y llega en cascada. */
  const change = (apply: () => void) => withSceneTransition(() => flushSync(apply), body.current);
  const put = (item: AgendaItem) => { edits.current++; void refreshTeam(); setData((d) => d && { ...d, items: [...d.items.filter((i) => i.id !== item.id), { ...item, about: d.items.find((i) => i.id === item.id)?.about }] }); };

  const all = useMemo(() => (data ? entriesFor(data.items, data.routines, days, null) : []), [data, days]);
  const shown = person ? all.filter((e) => e.person === person) : all;
  const current = person ? personOf(person) : null;
  const goal = progress(shown);
  const pending = shown.filter((e) => e.item && !e.done);
  const loads = PEOPLE.map((p) => ({ p, ...progress(all.filter((e) => e.person === p.id)) }));
  const most = Math.max(1, ...loads.map((l) => l.minutes));
  const board = useMemo(() => boardOf(data?.items ?? []), [data]);
  const mine = person === "yo";
  /** Lo propio se abre en su tablero; lo de los demás, en la semana. */
  const choose = (next: PersonId | null) => change(() => { setPerson(next); setTab((t) => next === "yo" ? "tablero" : t === "tablero" ? "semana" : t); });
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
  async function fill() {
    setBusy("ideas"); setNotice("");
    try { await addPreparedIdeas(); } catch (e) { if (alive.current) setNotice(messageOf(e)); }
    if (alive.current) { await load(); setBusy(null); }
  }
  const add = (priority: AgendaDraft["priority"] = "media") => {
    const date = tab === "tablero" ? "" : day;
    setSheet({ date, draft: { id: newId(), person: person ?? "laia", title: "", notes: "", date, time: "10:00", minutes: 60, category: "", priority, repeat: "no" } });
  };
  const open = (entry: Entry) => {
    const i = entry.item!;
    setSheet({ date: entry.date, item: i, draft: { id: i.id, person: i.person, title: i.title, date: i.date, time: i.time, minutes: i.minutes, category: i.category, priority: i.priority, repeat: i.repeat, notes: i.notes ?? i.about ?? "", ...(i.despierta ? { despierta: true } : {}) } });
  };
  async function save(draft: AgendaDraft) {
    const { id, ...patch } = draft;
    // Lo que dice el plan no se copia: solo se guarda si se ha escrito otra cosa.
    if (sheet?.item && !sheet.item.notes && patch.notes === sheet.item.about?.trim()) delete patch.notes;
    put(sheet?.item ? await updateAgendaItem(id, sheet.item.version, patch) : await createAgendaItem(draft));
    setSheet(null);
  }
  async function wake(e: Entry) {
    if (busy) return; setBusy(e.key); setNotice("");
    try { await wakeNow(e.item!.id, e.date); if (alive.current) await load(); } catch (x) { if (alive.current) setNotice(messageOf(x)); } finally { if (alive.current) setBusy(null); }
  }
  const row = (e: Entry, showDay = false) => <Task key={e.key} entry={e} wake={data?.despertares?.find((d) => d.tarea === e.item?.id && d.dia === e.date)} onWake={data?.despertares && e.item?.despierta ? () => void wake(e) : undefined} showFace={!person} showDay={showDay} busy={busy !== null} onOpen={() => open(e)} onToggle={() => void toggle(e)} />;

  return (
    <main className="ag-root">
      <header className="ag-head">
        <div>
          <h1><InkTitle>{mine ? txt("Tu agenda") : current ? txt("La semana de {nombre}", { nombre: current.name }) : txt("La semana del equipo")}</InkTitle></h1>
          <p>{tab === "tablero" ? txt("Tus ideas y lo que tienes por hacer") : weekLabel(monday)}</p>
        </div>
        <div className="ag-head-actions">
          {tab !== "tablero" && <div className="ag-week">
            <button type="button" aria-label={txt("Semana anterior")} onClick={() => change(() => setDay(addDays(day, -7)))}><ChevronLeft size={19} /></button>
            <button type="button" className="ag-today" disabled={day === today} onClick={() => change(() => setDay(today))}>{txt("Hoy")}</button>
            <button type="button" aria-label={txt("Semana siguiente")} onClick={() => change(() => setDay(addDays(day, 7)))}><ChevronRight size={19} /></button>
          </div>}
          <button type="button" className="ag-main" onClick={() => add()}><Plus size={18} />{tab === "tablero" ? txt("Añadir ficha") : txt("Añadir tarea")}</button>
        </div>
      </header>

      <div className="ag-people" role="group" aria-label={txt("Elegir de quién es la agenda")}>
        <button type="button" aria-pressed={mine} onClick={() => !mine && choose("yo")}><Face person={ME} size={58} /><span>{ME.name}</span></button>
        <button type="button" aria-pressed={!person} onClick={() => person && choose(null)}><span className="ag-face ag-face-all" aria-hidden="true">{PEOPLE.length}</span><span>{txt("Todos")}</span></button>
        {PEOPLE.map((p) => <button key={p.id} type="button" aria-pressed={person === p.id} onClick={() => person !== p.id && choose(p.id)}><Face person={p} size={58} /><span>{p.name}</span></button>)}
      </div>

      <Abajo><div className="ag-tabs" role="group" aria-label={txt("Vista")}>
        {mine && <button type="button" aria-pressed={tab === "tablero"} onClick={() => tab !== "tablero" && change(() => setTab("tablero"))}>{txt("Tablero")}</button>}
        <button type="button" aria-pressed={tab === "semana"} onClick={() => tab !== "semana" && change(() => setTab("semana"))}>{txt("Semana")}</button>
        <button type="button" aria-pressed={tab === "pendientes"} onClick={() => tab !== "pendientes" && change(() => setTab("pendientes"))}>{txt("Pendientes{cuenta}", { cuenta: pending.length ? ` · ${pending.length}` : "" })}</button>
      </div></Abajo>

      {notice && <p className="ag-notice" role="alert">{notice}</p>}
      <div className="ag-stage">
        <div ref={body} className="ag-body" key={`${tab}-${person ?? "todos"}`}>
          {failed && <section className="ag-empty"><h2>{txt("No se ha podido abrir la agenda")}</h2><p>{failed}</p><button type="button" className="ag-soft" onClick={() => void load()}>{txt("Reintentar")}</button></section>}
          {!data && !failed && <p className="ag-wait">{txt("Abriendo la agenda…")}</p>}

          {data && without.length > 0 && (
            <section className="ag-start">
              {!person && <img src={`${import.meta.env.BASE_URL}equipo/equipo.webp`} alt={txt("El equipo de AgntiaPro en la oficina")} width={1280} height={720} />}
              <div>
                <h2>{current ? txt("Prepara la semana de {nombre}", { nombre: current.name }) : txt("Empieza con una semana preparada")}</h2>
                <p>{txt("Una propuesta según sus responsabilidades. Después cambias, mueves o borras lo que quieras.")}</p>
                <button type="button" className={data.items.length ? "ag-soft" : "ag-main"} disabled={busy !== null} onClick={() => void prepare()}>{busy === "rota" ? txt("Preparando…") : current || without.length === PEOPLE.length ? txt("Preparar la semana") : txt("Preparar la de {nombres}", { nombres: without.map((p) => p.name).join(", ") })}</button>
              </div>
            </section>
          )}

          {data && tab === "tablero" && Boolean(data.me?.ideas) && (
            <section className="ag-empty">
              <h2>{txtN(data.me!.ideas, "Tienes {n} idea nueva para tu tablero", "Tienes {n} ideas nuevas para tu tablero")}</h2>
              <p>{txt("En fichas con su descripción. Lo que ya tienes no se toca; después las cambias, las mueves o las borras.")}</p>
              <button type="button" className="ag-main" disabled={busy !== null} onClick={() => void fill()}>{busy === "ideas" ? txt("Poniéndolas…") : txt("Poner mis ideas")}</button>
            </section>
          )}
          {data && tab === "tablero" && (
            <div className="ag-lists">
              {COLUMNS.map(([id, name]) => (
                <section key={id} aria-label={name}>
                  <h2>{name} <span>{board[id].length}</span></h2>
                  {board[id].map((e) => row(e, true))}
                  {id !== "hecho" ? <button type="button" className="ag-add" onClick={() => add(id)}><Plus size={16} />{txt("Añadir ficha")}</button> : !board.hecho.length && <p className="ag-free">{txt("Aquí irá lo que termines")}</p>}
                </section>
              ))}
            </div>
          )}

          {data && current && !mine && (
            <section className="ag-person">
              <Face person={current} size={84} />
              <div><h2>{current.name}</h2><p>{current.area}</p>
                <div className="ag-person-actions">
                  <button type="button" className="ag-soft" onClick={() => setFile(true)}>{txt("Abrir ficha")}</button>
                  {data.available[current.id] && <button type="button" className="ag-soft" onClick={() => onTalk(data.available[current.id]!)}><MessageCircle size={16} />{txt("Hablar")}</button>}
                </div>
              </div>
              {goal.total > 0 && <div className="ag-goal">
                <p>{txt("Esta semana")}</p><p className="ag-goal-n"><strong>{goal.done}</strong> {txt("de {total} tareas", { total: goal.total })}</p>
                <progress max={goal.total} value={goal.done} aria-label={txt("Tareas hechas esta semana")} /><small>{txt("{tiempo} previstas", { tiempo: span(goal.minutes) })}</small>
              </div>}
            </section>
          )}

          {data && tab === "semana" && (all.length > 0 || without.length === 0) && <>
            <div className="ag-days" role="group" aria-label={txt("Día")}>
              {days.map((d) => { const n = shown.filter((e) => e.date === d && !e.late).length; return (
                <button key={d} type="button" aria-pressed={d === day} aria-current={d === today ? "date" : undefined} aria-label={txtN(n, "{dia}, {n} tarea", "{dia}, {n} tareas", { dia: label(d, { weekday: "long", day: "numeric", month: "long" }) })} onClick={() => setDay(d)}>
                  <span>{label(d, { weekday: "short" }).slice(0, 3)}</span><strong>{Number(d.slice(8))}</strong><i data-on={n > 0 || undefined} />
                </button>); })}
            </div>
            <div className="ag-board">
              {days.map((d) => { const list = shown.filter((e) => e.date === d && !e.late); return (
                <section key={d} className="ag-col" data-on={d === day || undefined} data-today={d === today || undefined}>
                  <h2>{label(d, { weekday: "long" })} <span>{Number(d.slice(8))}</span></h2>
                  {list.map((e) => row(e))}
                  {!list.length && <p className="ag-free">{txt("Sin tareas previstas")}</p>}
                </section>); })}
            </div>
            {!person && goal.total > 0 && (
              <section className="ag-load">
                <h2>{txt("Carga del equipo")}</h2>
                {loads.map(({ p, total, done, minutes }) => (
                  <button key={p.id} type="button" onClick={() => choose(p.id)}>
                    <Face person={p} size={36} /><span className="ag-load-name">{p.name}</span>
                    <span className="ag-bar" aria-hidden="true"><i style={{ width: `${(minutes / most) * 100}%`, background: p.tone }} /></span>
                    <span className="ag-load-n">{total ? txt("{hechas} de {total} · {tiempo}", { hechas: done, total, tiempo: span(minutes) }) : txt("Libre")}</span>
                  </button>
                ))}
              </section>
            )}
          </>}

          {data && tab === "pendientes" && (
            <div className="ag-pending">
              {([[txt("Atrasadas"), pending.filter((e) => e.date < today)], [txt("Hoy"), pending.filter((e) => e.date === today)], [txt("Próximos días"), pending.filter((e) => e.date > today)]] as const).map(([title, list]) =>
                list.length > 0 && <section key={title}><h2>{title} <span>{list.length}</span></h2>{list.map((e) => row(e, true))}</section>)}
              {!pending.length && without.length === 0 && <section className="ag-empty"><h2>{txt("Todo al día")}</h2><p>{txt("No queda nada pendiente esta semana.")}</p></section>}
            </div>
          )}
        </div>
      </div>

      {data && <Acciones nombre={txt("tu agenda")} crear={{ dice: tab === "tablero" ? txt("Añadir ficha") : txt("Añadir tarea"), haz: () => add() }}
        cosas={[...new Map((tab === "tablero" ? COLUMNS.flatMap(([id]) => board[id]) : shown).flatMap((e) => e.item ? [[e.item.id, e] as const] : [])).values()].map((e) => ({ id: e.item!.id, nombre: e.title, detalle: [personOf(e.person).name, e.date && label(e.date, { weekday: "short", day: "numeric" }), e.date && e.time].filter(Boolean).join(" · ") }))}
        editar={(id) => { const e = [...shown, ...COLUMNS.flatMap(([c]) => board[c])].find((x) => x.item?.id === id); if (e) open(e); }}
        borrar={{ aviso: () => txt("Se quita de la agenda, también si se repite. No se puede recuperar."), haz: async (id) => { await removeAgendaItem(id); edits.current++; setData((d) => d && { ...d, items: d.items.filter((i) => i.id !== id) }); } }}
        enviar={(id) => { const i = data.items.find((x) => x.id === id)!; return { titulo: i.title, texto: [i.date && `${label(i.date, { weekday: "long", day: "numeric", month: "long" })}${i.time ? `, ${i.time}` : ""}.`, txt("La lleva {nombre}.", { nombre: personOf(i.person).name }), i.notes ?? i.about].filter(Boolean).join("\n") }; }} />}
      {file && current && !mine && <ProfessionalSheet person={current} onClose={() => setFile(false)} />}
      {sheet && <AgendaSheet key={sheet.draft.id} draft={sheet.draft} editing={Boolean(sheet.item)} done={sheet.item?.done.includes(sheet.date) ?? false}
        onClose={() => setSheet(null)} onSave={save}
        onToggle={async () => { put(await markAgendaItem(sheet.item!.id, sheet.item!.version, sheet.date, !sheet.item!.done.includes(sheet.date))); setSheet(null); }}
        onDelete={async () => { await removeAgendaItem(sheet.draft.id); setData((d) => d && { ...d, items: d.items.filter((i) => i.id !== sheet.draft.id) }); setSheet(null); }} />}
    </main>
  );
}
