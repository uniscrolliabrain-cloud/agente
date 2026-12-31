// COMUNICACION_V1 - la bandeja de correo. Todo sale de api/correo.ts: aquí solo se enseña y se elige.
import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent as Ptr, type ReactNode } from "react";
import { txt } from "../../i18n";
import { Archive, Clock3, Inbox, Paperclip, Search, Star, Undo2, X } from "lucide-react";
import { changeThreads, chooseAssistant, listDrafts, listThreads, mailHome, prepareBoxes, sendDraft, undoSend, type AgentId, type MailDraft, type MailHome, type MailThread, type ThreadChange } from "../../api/correo";
import { ApiError } from "../../api/client";
import { useAppBridge } from "../../lib/app-bridge";
import { grouped, moments, MORE, nameOf, peopleOf, placeOf, shortTime, TABS } from "./model";
import { Avatar, BoxFace, Empty, message, Sheet } from "./parts";
import { DraftCard } from "./DraftCard";
import MailThreadView from "./MailThread";
import Acciones from "../piel-v1/Acciones";

interface Toast { text: string; undo?: () => void; n: number; ms: number }
// Escribir es otra pantalla (correo-v1): al volver, todo sigue donde estaba.
let kept = { place: "importante", box: null as string | null, open: null as { box: string; id: string } | null };

export default function Mail({ channels }: { channels: ReactNode }) {
  const [home, setHome] = useState<MailHome | null>(null), [off, setOff] = useState("");
  const [place, setPlace] = useState(kept.place), [box, setBox] = useState<string | null>(kept.box);
  const [query, setQuery] = useState(""), [search, setSearch] = useState("");
  const [threads, setThreads] = useState<MailThread[] | null>(null), [drafts, setDrafts] = useState<MailDraft[] | null>(null), [next, setNext] = useState<string | null>(null), [error, setError] = useState("");
  const [open, setOpen] = useState(kept.open);
  const bridge = useAppBridge(), write = (id?: string) => bridge?.go("correo", id);
  const [sheet, setSheet] = useState<"boxes" | "assistant" | { snooze: MailThread } | null>(null), [toast, setToast] = useState<Toast | null>(null);
  const view = placeOf(place).view, looking = search.length > 1;
  useEffect(() => { kept = { place, box, open }; }, [place, box, open]);
  const say = useCallback((text: string, undo?: () => void, ms = 5000) => setToast((t) => ({ text, n: (t?.n ?? 0) + 1, ms, ...(undo ? { undo } : {}) })), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), toast.ms); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const t = setTimeout(() => setSearch(query.trim()), 280); return () => clearTimeout(t); }, [query]);

  const refreshHome = useCallback(async () => { try { setHome(await mailHome()); setOff(""); } catch (e) { if (e instanceof ApiError && [404, 503].includes(e.status)) setOff(txt("El correo aún no está encendido en tu servidor.")); else setOff(message(e)); } }, []);
  const turn = useRef(0);
  const load = useCallback(async (quiet = false) => {
    const mine = ++turn.current; if (!quiet) { setThreads(null); setDrafts(null); } setError("");
    try {
      const where = placeOf(place).view, filter = box ? { buzon: box } : {};
      if (looking) { const r = await listThreads({ ...filter, carpeta: "todo", buscar: search }); if (mine === turn.current) { setThreads(r.items); setNext(r.next); } }
      else if (where.kind === "drafts") { const r = await listDrafts({ ...filter, estado: where.state }), failed = where.state === "borrador" ? (await listDrafts({ ...filter, estado: "error" })).items : []; if (mine === turn.current) setDrafts([...failed, ...r.items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))); }
      else { const r = await listThreads({ ...filter, carpeta: where.folder, ...(where.split ? { grupo: where.split } : {}) }); if (mine === turn.current) { setThreads(r.items); setNext(r.next); } }
    } catch (e) { if (mine === turn.current && !quiet) setError(message(e)); }
  }, [place, box, search, looking]);
  useEffect(() => { void refreshHome(); }, [refreshHome]);
  useEffect(() => { void load(); }, [load]);
  const again = useCallback(() => { void load(true); void refreshHome(); }, [load, refreshHome]);
  // Correo nuevo sin tocar nada: cada minuto y al volver a la app.
  useEffect(() => { const see = () => { if (document.visibilityState === "visible") again(); }, t = setInterval(see, 60_000); document.addEventListener("visibilitychange", see); return () => { clearInterval(t); document.removeEventListener("visibilitychange", see); }; }, [again]);
  const more = async () => { const v = placeOf(place).view; if (!next || (v.kind === "drafts" && !looking)) return; try { const r = await listThreads({ ...(box ? { buzon: box } : {}), ...(looking ? { carpeta: "todo" as const, buscar: search } : v.kind === "threads" ? { carpeta: v.folder, ...(v.split ? { grupo: v.split } : {}) } : {}), cursor: next }); setThreads((l) => [...(l ?? []), ...r.items.filter((x) => !l?.some((y) => y.id === x.id))]); setNext(r.next); } catch (e) { say(message(e)); } };

  /** Cambia una conversación al momento; si el servidor no puede, vuelve a como estaba. */
  const change = useCallback(async (t: MailThread, cambio: ThreadChange, leaves: boolean, text?: string) => {
    const before: ThreadChange = { place: t.place, unread: t.unread, starred: t.starred, split: t.split, snoozeUntil: t.snoozeUntil };
    setThreads((l) => l?.flatMap((x) => (x.id !== t.id ? [x] : leaves ? [] : [{ ...x, ...cambio }])) ?? l);
    try {
      await changeThreads(t.box, [t.id], cambio); void refreshHome();
      if (text) say(text, () => void changeThreads(t.box, [t.id], Object.fromEntries(Object.keys(cambio).map((k) => [k, before[k as keyof ThreadChange]])) as ThreadChange).then(again, (e) => say(message(e))));
    } catch (e) { say(message(e)); void load(true); }
  }, [again, load, refreshHome, say]);
  const step = (t: MailThread) => { const i = threads?.findIndex((x) => x.id === t.id) ?? -1, other = i >= 0 ? threads![i + 1] ?? threads![i - 1] : undefined; setOpen(other ? { box: other.box, id: other.id } : null); };
  const leave = (t: MailThread, cambio: ThreadChange, text: string, advance = false) => { if (advance) step(t); void change(t, cambio, true, text); };
  const sending = (d: MailDraft, from: string) => {
    again();
    const wait = Math.max(3000, Date.parse(d.sendAt ?? "") - Date.now() || 10_000);
    say(txt("Enviando…"), () => void undoSend(from, d.id).then(again, (e) => say(message(e))), wait);
    setTimeout(() => { void load(true); void refreshHome(); }, wait + 1500);
  };
  const approve = async (d: MailDraft) => { const from = d.box!; try { sending(await sendDraft(from, d.id, d.version), from); } catch (e) { say(message(e)); void load(true); } };

  // Teclado en el ordenador, como en Superhuman.
  const detail = Boolean(open);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || sheet || (e.target as Element).closest("input,textarea,select,[contenteditable],[role=dialog]")) return;
      const at = threads?.findIndex((t) => t.id === open?.id) ?? -1, t = threads?.[at];
      if (e.key === "c") { e.preventDefault(); write(); } else if (e.key === "/") { e.preventDefault(); document.querySelector<HTMLInputElement>(".co-search input")?.focus(); }
      else if ((e.key === "j" || e.key === "k") && threads?.length) { const n = threads[Math.min(threads.length - 1, Math.max(0, at + (e.key === "j" ? 1 : -1)))]!; setOpen({ box: n.box, id: n.id }); }
      else if (e.key === "e" && t) leave(t, { place: "archivo" }, txt("Archivado"), true); else if (e.key === "h" && t) setSheet({ snooze: t }); else if (e.key === "Escape" && open) setOpen(null);
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  });

  const all = home?.boxes.filter((b) => b.active) ?? [], current = all.find((b) => b.id === box), waiting = (current ? [current] : all).reduce((n, b) => n + b.counts.porAprobar, 0);
  const sorted = threads?.length ? grouped(threads, (t) => t.lastAt) : [];
  const custom = MORE.find((m) => m.id === place);

  if (home && !all.length) return <div className="co-root"><div className="co-list">{channels}{home.owner ? <FirstBox domain={home.domain} onDone={again} /> : <Empty title={txt("Todavía no tienes buzón")}><p>{txt("Pídele a quien dirige la empresa que te cree una dirección.")}</p></Empty>}</div></div>;
  return (
    <div className="co-root" data-detail={detail || undefined}>
      <div className="co-list" {...(detail ? { "data-behind": "" } : {})}>
        {channels}
        {off && !home ? <Empty title={off}><p>{txt("En cuanto esté listo, aquí tendrás tu bandeja y la de tu equipo.")}</p><button type="button" className="co-soft" onClick={again}>{txt("Volver a mirar")}</button></Empty> : <>
          <div className="co-find">
            <label className="co-search"><Search size={21} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={txt("Buscar en el correo…")} aria-label={txt("Buscar en el correo")} />{query && <button type="button" aria-label={txt("Borrar la búsqueda")} onClick={() => setQuery("")}><X size={18} /></button>}</label>
            <button type="button" className="co-box" aria-label={txt("Buzones. Ahora: {buzon}", { buzon: current?.name ?? "todos" })} onClick={() => setSheet("boxes")}>{current ? <BoxFace box={current} size={48} /> : <Inbox size={22} />}</button>
          </div>
          {!looking && <div className="co-tabs" role="group" aria-label={txt("Bandeja")}>{custom && <button type="button" aria-pressed="true">{custom.label}</button>}{TABS.map((t) => <button key={t.id} type="button" aria-pressed={t.id === place} onClick={() => setPlace(t.id)}>{t.label}{t.id === "aprobar" && waiting > 0 && <i>{waiting}</i>}</button>)}</div>}
          {error ? <Empty title={txt("No he podido traer el correo")}><p>{error}</p><button type="button" className="co-soft" onClick={() => void load()}>{txt("Reintentar")}</button></Empty>
            : view.kind === "drafts" && !looking ? (!drafts ? <Loading /> : !drafts.length ? <Empty title={place === "aprobar" ? txt("Nada por aprobar") : txt("Sin {cosas}", { cosas: custom?.label.toLowerCase() ?? "borradores" })}>{place === "aprobar" && <p>{txt("Aquí verás lo que tu equipo te deja escrito. Nada sale sin tu permiso.")}</p>}</Empty>
              : <div className="co-cards">{drafts.map((d) => <DraftCard key={d.id} draft={d} home={home} onOpen={() => write(d.id)} onApprove={() => void approve(d)} />)}</div>)
            : !threads ? <Loading /> : !threads.length ? <Empty title={looking ? txt("No encuentro nada con eso") : place === "importante" ? txt("Todo al día") : txt("Aquí no hay nada")}>{place === "importante" && !looking && <p>{txt("No tienes correo importante por leer.")}</p>}</Empty>
            : <>{sorted.map((g) => <section key={g.name} className="co-group"><h2>{g.name}</h2>{g.items.map((t) => <Row key={t.id} t={t} home={home} sent={view.kind === "threads" && view.folder === "enviados"} many={!box && all.length > 1} on={t.id === open?.id} onOpen={() => { setOpen({ box: t.box, id: t.id }); if (t.unread) void change(t, { unread: false }, false); }}
                {...(t.place === "recibidos" && !looking ? { onArchive: () => leave(t, { place: "archivo" }, txt("Archivado")), onSnooze: () => setSheet({ snooze: t }) } : {})} />)}</section>)}
              {next && <button type="button" className="co-soft co-more" onClick={() => void more()}>{txt("Ver más")}</button>}</>}
          {home && !detail && <Acciones nombre={txt("tu correo")} crear={{ dice: txt("Escribir un correo"), haz: () => write() }}
            cosas={drafts ? drafts.map((d) => ({ id: d.id, nombre: d.subject || txt("Sin asunto"), detalle: d.to.join(", ") })) : (threads ?? []).map((t) => ({ id: t.id, nombre: t.subject || txt("Sin asunto"), detalle: peopleOf(t) }))}
            {...(drafts ? { editar: (id: string) => write(id) } : { borrar: { aviso: () => txt("Va a la papelera del correo. Desde ahí puedes recuperarlo."), haz: async (id: string) => { const t = threads?.find((x) => x.id === id); if (t) { await changeThreads(t.box, [t.id], { place: "papelera" }); setThreads((l) => l?.filter((x) => x.id !== id) ?? l); void refreshHome(); } } } })}
            enviar={(id) => { const d = drafts?.find((x) => x.id === id), t = threads?.find((x) => x.id === id); return d ? { titulo: d.subject || txt("Un borrador"), texto: d.text } : { titulo: t?.subject || txt("Un correo"), texto: t ? txt("De {personas}:\n{extracto}", { personas: peopleOf(t), extracto: t.snippet }) : "" }; }} />}
        </>}
      </div>

      <div className="co-detail-slot">
        {open && home ? <MailThreadView key={open.id} home={home} at={open} onBack={() => setOpen(null)} onLeave={(t, c, text) => leave(t, c, text, true)} onSnooze={(t) => setSheet({ snooze: t })} onStar={(t) => void change(t, { starred: !t.starred }, false)} onWrite={write} onApprove={(d) => void approve(d)} say={say} />
          : <div className="co-nothing"><Inbox size={34} strokeWidth={1.5} aria-hidden="true" /><p>{txt("Elige una conversación")}</p></div>}
      </div>

      {sheet === "boxes" && home && <Sheet title={txt("Buzones")} onClose={() => setSheet(null)}>
        <div className="co-options">
          <button type="button" aria-pressed={!box} onClick={() => { setBox(null); setSheet(null); }}><span className="co-all"><Inbox size={22} /></span><b>{txt("Todos")}</b><em>{all.reduce((n, b) => n + b.counts.sinLeer, 0) || ""}</em></button>
          {all.map((b) => <button key={b.id} type="button" aria-pressed={b.id === box} onClick={() => { setBox(b.id); setSheet(null); }}><BoxFace box={b} size={44} /><span><b>{b.name}</b><small>{b.id}</small></span><em>{b.counts.sinLeer || ""}</em></button>)}
        </div>
        <h3>{txt("Más carpetas")}</h3>
        <div className="co-chips">{MORE.map((m) => <button key={m.id} type="button" aria-pressed={m.id === place} onClick={() => { setPlace(m.id); setSheet(null); }}>{m.label}</button>)}</div>
        <button type="button" className="co-soft" onClick={() => setSheet("assistant")}>{txt("Quién te ayuda:")}{" "}{home.agents.find((a) => a.id === home.assistant)?.name ?? txt("nadie")}</button>
      </Sheet>}
      {sheet === "assistant" && home && <Sheet title={txt("Quién te ayuda")} onClose={() => setSheet(null)}>
        <p className="co-note">{txt("Te resume los correos y te deja respuestas escritas. Enviar, solo tú.")}</p>
        <div className="co-options">{home.agents.map((a) => <button key={a.id} type="button" aria-pressed={a.id === home.assistant} onClick={() => { setSheet(null); void chooseAssistant(a.id as AgentId).then(() => { say(txt("{nombre} te ayuda con el correo", { nombre: a.name })); void refreshHome(); }, (e) => say(message(e))); }}><Avatar name={a.name} email={`${a.direccion}@${home.domain}`} home={home} size={44} /><b>{a.name}</b></button>)}</div>
      </Sheet>}
      {typeof sheet === "object" && sheet && <Sheet title={txt("Volver a verlo")} onClose={() => setSheet(null)}><Moments onPick={(at) => { const t = sheet.snooze; setSheet(null); leave(t, { snoozeUntil: at.toISOString() }, txt("Pospuesto"), open?.id === t.id); }} /></Sheet>}
      {toast && <div className="co-toast" role="status" key={toast.n}><span>{toast.text}</span>{toast.undo && <button type="button" onClick={() => { toast.undo?.(); setToast(null); }}><Undo2 size={17} />{txt("Deshacer")}</button>}</div>}
    </div>
  );
}

const Loading = () => <div className="co-loading" role="status" aria-label={txt("Cargando el correo")}>{[0, 1, 2, 3, 4].map((i) => <div key={i}><i /><span><b /><b /></span></div>)}</div>;

function Moments({ onPick }: { onPick: (at: Date) => void }) {
  const [at, setAt] = useState("");
  return <><div className="co-options">{moments().map((m) => <button key={m.label} type="button" onClick={() => onPick(m.at)}><b>{m.label}</b><em>{m.hint}</em></button>)}</div>
    <label className="ag-field"><span>{txt("Otro momento")}</span><input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} /></label>
    {at && Date.parse(at) > Date.now() && <button type="button" className="co-main" onClick={() => onPick(new Date(at))}>{txt("Elegir")}</button>}</>;
}

/** Tocar abre. Deslizar a la derecha archiva; a la izquierda pospone. */
function Row({ t, home, sent, many, on, onOpen, onArchive, onSnooze }: { t: MailThread; home: MailHome | null; sent: boolean; many: boolean; on: boolean; onOpen: () => void; onArchive?: () => void; onSnooze?: () => void }) {
  const from = useRef<{ id: number; x: number; y: number; go: boolean } | null>(null), slide = useRef<HTMLButtonElement>(null), moved = useRef(false), [side, setSide] = useState(0);
  const put = (x: number, animate = false) => { const el = slide.current; if (el) { el.style.transition = animate ? "" : "none"; el.style.transform = x ? `translateX(${x}px)` : ""; } };
  const end = (e: Ptr) => { const f = from.current; from.current = null; if (!f?.go) return; const dx = e.clientX - f.x, act = dx > 96 ? onArchive : dx < -96 ? onSnooze : undefined; if (act && dx > 0) { put(480, true); setTimeout(act, 150); } else { put(0, true); setSide(0); act?.(); } };
  const who = t.people[0], box = many && home?.boxes.find((b) => b.id === t.box)?.kind !== "persona" ? home?.boxes.find((b) => b.id === t.box) : undefined;
  return (
    <div className="co-swipe" data-side={side || undefined}>
      {side !== 0 && <span className="co-under" aria-hidden="true">{side > 0 ? <><Archive size={22} />{txt("Archivar")}</> : <>{txt("Posponer")}<Clock3 size={22} /></>}</span>}
      <button ref={slide} type="button" className="co-row" data-unread={t.unread || undefined} aria-current={on || undefined}
        onPointerDown={(e) => { moved.current = false; if (e.button === 0 && onArchive && (e.pointerType === "mouse" || e.clientX > 32)) from.current = { id: e.pointerId, x: e.clientX, y: e.clientY, go: false }; }}
        onPointerMove={(e) => { const f = from.current; if (f?.id !== e.pointerId) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; if (!f.go) { if (Math.hypot(dx, dy) < 12) return; if (Math.abs(dy) > Math.abs(dx)) { from.current = null; return; } f.go = true; moved.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); } put(dx); setSide(Math.sign(dx)); }}
        onPointerUp={end} onPointerCancel={() => { from.current = null; put(0, true); setSide(0); }} onClick={() => { if (moved.current) { moved.current = false; return; } onOpen(); }}>
        <Avatar name={nameOf(who)} email={who?.email ?? ""} home={home} />
        <span className="co-text">
          <span className="co-who"><b>{sent ? txt("Para {nombres}", { nombres: peopleOf(t) }) : peopleOf(t)}</b>{t.starred && <Star size={15} fill="currentColor" aria-label={txt("Destacado")} />}<time dateTime={t.lastAt}>{shortTime(t.lastAt)}</time></span>
          <span className="co-subject"><span>{t.subject || txt("Sin asunto")}</span>{t.attachments > 0 && <Paperclip size={15} aria-label={txt("Con adjuntos")} />}{t.unread && <i aria-label={txt("Sin leer")} />}</span>
          <span className="co-snippet">{t.snippet}</span>
          {(t.aviso || box) && <span className="co-tags">{t.aviso && <em>{t.aviso === "pospuesto" ? txt("Ha vuelto") : txt("No han contestado")}</em>}{box && <small>{box.name}</small>}</span>}
        </span>
      </button>
    </div>
  );
}

function FirstBox({ domain, onDone }: { domain: string; onDone: () => void }) {
  const [name, setName] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const go = async (e: FormEvent) => { e.preventDefault(); const mia = name.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""); if (!mia || busy) return; setBusy(true); setError(""); try { await prepareBoxes(mia); onDone(); } catch (x) { setError(message(x)); setBusy(false); } };
  return <form className="co-empty" onSubmit={(e) => void go(e)}><h2>{txt("Tu correo propio")}</h2><p>{txt("Elige tu dirección. También se crean hola@")}{domain} {" "}{txt("y una para cada persona de tu equipo digital.")}</p>
    <label className="co-address"><input value={name} autoCapitalize="none" spellCheck={false} placeholder={txt("tu nombre")} aria-label={txt("Tu dirección")} onChange={(e) => setName(e.target.value)} /><span>@{domain}</span></label>{error && <p className="co-problem" role="alert">{error}</p>}
    <button type="submit" className="co-main" disabled={busy || !name.trim()}>{busy ? txt("Un momento…") : txt("Crear")}</button></form>;
}
