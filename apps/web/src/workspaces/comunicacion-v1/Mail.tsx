// COMUNICACION_V1 - la bandeja de correo. Todo sale de api/correo.ts: aquí solo se enseña y se elige.
import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent as Ptr, type ReactNode } from "react";
import { Archive, Clock3, Inbox, Paperclip, PenLine, Search, Star, Undo2, X } from "lucide-react";
import { changeThreads, chooseAssistant, listDrafts, listThreads, mailHome, prepareBoxes, sendDraft, undoSend, type AgentId, type MailDraft, type MailHome, type MailThread, type ThreadChange } from "../../api/correo";
import { ApiError } from "../../api/client";
import { grouped, moments, MORE, nameOf, peopleOf, placeOf, shortTime, TABS, writingBox } from "./model";
import { Avatar, BoxFace, Empty, message, Sheet } from "./parts";
import MailThreadView from "./MailThread";
import Composer, { type Writing } from "./Composer";

interface Toast { text: string; undo?: () => void; n: number; ms: number }
let kept = { place: "importante", box: null as string | null };

export default function Mail({ channels }: { channels: ReactNode }) {
  const [home, setHome] = useState<MailHome | null>(null), [off, setOff] = useState("");
  const [place, setPlace] = useState(kept.place), [box, setBox] = useState<string | null>(kept.box);
  const [query, setQuery] = useState(""), [search, setSearch] = useState("");
  const [threads, setThreads] = useState<MailThread[] | null>(null), [drafts, setDrafts] = useState<MailDraft[] | null>(null), [next, setNext] = useState<string | null>(null), [error, setError] = useState("");
  const [open, setOpen] = useState<{ box: string; id: string } | null>(null), [writing, setWriting] = useState<Writing | null>(null);
  const [sheet, setSheet] = useState<"boxes" | "assistant" | { snooze: MailThread } | null>(null), [toast, setToast] = useState<Toast | null>(null);
  const view = placeOf(place).view, looking = search.length > 1;
  useEffect(() => { kept = { place, box }; }, [place, box]);
  const say = useCallback((text: string, undo?: () => void, ms = 5000) => setToast((t) => ({ text, n: (t?.n ?? 0) + 1, ms, ...(undo ? { undo } : {}) })), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), toast.ms); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const t = setTimeout(() => setSearch(query.trim()), 280); return () => clearTimeout(t); }, [query]);

  const refreshHome = useCallback(async () => { try { setHome(await mailHome()); setOff(""); } catch (e) { if (e instanceof ApiError && [404, 503].includes(e.status)) setOff("El correo aún no está encendido en tu servidor."); else setOff(message(e)); } }, []);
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
  const sending = (d: MailDraft, from: string, later: boolean) => {
    setWriting(null); again();
    if (later) { say(`Saldrá el ${new Date(d.sendAt!).toLocaleString("es-ES", { weekday: "long", hour: "2-digit", minute: "2-digit" })}`, () => void undoSend(from, d.id).then(again, (e) => say(message(e)))); return; }
    const wait = Math.max(3000, Date.parse(d.sendAt ?? "") - Date.now() || 10_000);
    say("Enviando…", () => void undoSend(from, d.id).then((back) => { again(); setWriting({ box: from, draft: back }); }, (e) => say(message(e))), wait);
    setTimeout(() => { void load(true); void refreshHome(); }, wait + 1500);
  };
  const approve = async (d: MailDraft) => { const from = d.box!; try { sending(await sendDraft(from, d.id, d.version), from, false); } catch (e) { say(message(e)); void load(true); } };

  // Teclado en el ordenador, como en Superhuman.
  const detail = Boolean(open || writing);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || writing || sheet || (e.target as Element).closest("input,textarea,select,[contenteditable],[role=dialog]")) return;
      const at = threads?.findIndex((t) => t.id === open?.id) ?? -1, t = threads?.[at];
      if (e.key === "c") { e.preventDefault(); compose(); } else if (e.key === "/") { e.preventDefault(); document.querySelector<HTMLInputElement>(".co-search input")?.focus(); }
      else if ((e.key === "j" || e.key === "k") && threads?.length) { const n = threads[Math.min(threads.length - 1, Math.max(0, at + (e.key === "j" ? 1 : -1)))]!; setOpen({ box: n.box, id: n.id }); }
      else if (e.key === "e" && t) leave(t, { place: "archivo" }, "Archivado", true); else if (e.key === "h" && t) setSheet({ snooze: t }); else if (e.key === "Escape" && open) setOpen(null);
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  });

  const compose = () => { const from = home && writingBox(home, box); if (from) setWriting({ box: from.id }); };
  const all = home?.boxes.filter((b) => b.active) ?? [], current = all.find((b) => b.id === box), waiting = (current ? [current] : all).reduce((n, b) => n + b.counts.porAprobar, 0);
  const sorted = threads?.length ? grouped(threads, (t) => t.lastAt) : [];
  const custom = MORE.find((m) => m.id === place);

  if (home && !all.length) return <div className="co-root"><div className="co-list">{channels}{home.owner ? <FirstBox domain={home.domain} onDone={again} /> : <Empty title="Todavía no tienes buzón"><p>Pídele a quien dirige la empresa que te cree una dirección.</p></Empty>}</div></div>;
  return (
    <div className="co-root" data-detail={detail || undefined}>
      <div className="co-list" {...(detail ? { "data-behind": "" } : {})}>
        {channels}
        {off && !home ? <Empty title={off}><p>En cuanto esté listo, aquí tendrás tu bandeja y la de tu equipo.</p><button type="button" className="co-soft" onClick={again}>Volver a mirar</button></Empty> : <>
          <div className="co-find">
            <label className="co-search"><Search size={21} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar en el correo…" aria-label="Buscar en el correo" />{query && <button type="button" aria-label="Borrar la búsqueda" onClick={() => setQuery("")}><X size={18} /></button>}</label>
            <button type="button" className="co-box" aria-label={`Buzones. Ahora: ${current?.name ?? "todos"}`} onClick={() => setSheet("boxes")}>{current ? <BoxFace box={current} size={48} /> : <Inbox size={22} />}</button>
          </div>
          {!looking && <div className="co-tabs" role="group" aria-label="Bandeja">{custom && <button type="button" aria-pressed="true">{custom.label}</button>}{TABS.map((t) => <button key={t.id} type="button" aria-pressed={t.id === place} onClick={() => setPlace(t.id)}>{t.label}{t.id === "aprobar" && waiting > 0 && <i>{waiting}</i>}</button>)}</div>}
          {error ? <Empty title="No he podido traer el correo"><p>{error}</p><button type="button" className="co-soft" onClick={() => void load()}>Reintentar</button></Empty>
            : view.kind === "drafts" && !looking ? (!drafts ? <Loading /> : !drafts.length ? <Empty title={place === "aprobar" ? "Nada por aprobar" : `Sin ${custom?.label.toLowerCase() ?? "borradores"}`}>{place === "aprobar" && <p>Aquí verás lo que tu equipo te deja escrito. Nada sale sin tu permiso.</p>}</Empty>
              : <div className="co-cards">{drafts.map((d) => <DraftCard key={d.id} draft={d} home={home} onOpen={() => d.box && setWriting({ box: d.box, draft: d })} onApprove={() => void approve(d)} />)}</div>)
            : !threads ? <Loading /> : !threads.length ? <Empty title={looking ? "No encuentro nada con eso" : place === "importante" ? "Todo al día" : "Aquí no hay nada"}>{place === "importante" && !looking && <p>No tienes correo importante por leer.</p>}</Empty>
            : <>{sorted.map((g) => <section key={g.name} className="co-group"><h2>{g.name}</h2>{g.items.map((t) => <Row key={t.id} t={t} home={home} sent={view.kind === "threads" && view.folder === "enviados"} many={!box && all.length > 1} on={t.id === open?.id} onOpen={() => { setWriting(null); setOpen({ box: t.box, id: t.id }); if (t.unread) void change(t, { unread: false }, false); }}
                {...(t.place === "recibidos" && !looking ? { onArchive: () => leave(t, { place: "archivo" }, "Archivado"), onSnooze: () => setSheet({ snooze: t }) } : {})} />)}</section>)}
              {next && <button type="button" className="co-soft co-more" onClick={() => void more()}>Ver más</button>}</>}
          {home && place !== "aprobar" && <button type="button" className="co-write" aria-label="Escribir un correo" onClick={compose}><PenLine size={24} /><span>Escribir</span></button>}
        </>}
      </div>

      <div className="co-detail-slot">
        {writing && home ? <Composer key={writing.draft?.id ?? writing.reply?.thread.id ?? "nuevo"} home={home} writing={writing} onClose={() => { setWriting(null); again(); }} onSent={sending} say={say} />
          : open && home ? <MailThreadView key={open.id} home={home} at={open} onBack={() => setOpen(null)} onLeave={(t, c, text) => leave(t, c, text, true)} onSnooze={(t) => setSheet({ snooze: t })} onStar={(t) => void change(t, { starred: !t.starred }, false)} onWrite={setWriting} onApprove={(d) => void approve(d)} say={say} />
          : <div className="co-nothing"><Inbox size={34} strokeWidth={1.5} aria-hidden="true" /><p>Elige una conversación</p></div>}
      </div>

      {sheet === "boxes" && home && <Sheet title="Buzones" onClose={() => setSheet(null)}>
        <div className="co-options">
          <button type="button" aria-pressed={!box} onClick={() => { setBox(null); setSheet(null); }}><span className="co-all"><Inbox size={22} /></span><b>Todos</b><em>{all.reduce((n, b) => n + b.counts.sinLeer, 0) || ""}</em></button>
          {all.map((b) => <button key={b.id} type="button" aria-pressed={b.id === box} onClick={() => { setBox(b.id); setSheet(null); }}><BoxFace box={b} size={44} /><span><b>{b.name}</b><small>{b.id}</small></span><em>{b.counts.sinLeer || ""}</em></button>)}
        </div>
        <h3>Más carpetas</h3>
        <div className="co-chips">{MORE.map((m) => <button key={m.id} type="button" aria-pressed={m.id === place} onClick={() => { setPlace(m.id); setSheet(null); }}>{m.label}</button>)}</div>
        <button type="button" className="co-soft" onClick={() => setSheet("assistant")}>Quién te ayuda: {home.agents.find((a) => a.id === home.assistant)?.name ?? "nadie"}</button>
      </Sheet>}
      {sheet === "assistant" && home && <Sheet title="Quién te ayuda" onClose={() => setSheet(null)}>
        <p className="co-note">Te resume los correos y te deja respuestas escritas. Enviar, solo tú.</p>
        <div className="co-options">{home.agents.map((a) => <button key={a.id} type="button" aria-pressed={a.id === home.assistant} onClick={() => { setSheet(null); void chooseAssistant(a.id as AgentId).then(() => { say(`${a.name} te ayuda con el correo`); void refreshHome(); }, (e) => say(message(e))); }}><Avatar name={a.name} email={`${a.direccion}@${home.domain}`} home={home} size={44} /><b>{a.name}</b></button>)}</div>
      </Sheet>}
      {typeof sheet === "object" && sheet && <Sheet title="Volver a verlo" onClose={() => setSheet(null)}><Moments onPick={(at) => { const t = sheet.snooze; setSheet(null); leave(t, { snoozeUntil: at.toISOString() }, "Pospuesto", open?.id === t.id); }} /></Sheet>}
      {toast && <div className="co-toast" role="status" key={toast.n}><span>{toast.text}</span>{toast.undo && <button type="button" onClick={() => { toast.undo?.(); setToast(null); }}><Undo2 size={17} />Deshacer</button>}</div>}
    </div>
  );
}

const Loading = () => <div className="co-loading" role="status" aria-label="Cargando el correo">{[0, 1, 2, 3, 4].map((i) => <div key={i}><i /><span><b /><b /></span></div>)}</div>;

export function Moments({ onPick }: { onPick: (at: Date) => void }) {
  const [at, setAt] = useState("");
  return <><div className="co-options">{moments().map((m) => <button key={m.label} type="button" onClick={() => onPick(m.at)}><b>{m.label}</b><em>{m.hint}</em></button>)}</div>
    <label className="ag-field"><span>Otro momento</span><input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} /></label>
    {at && Date.parse(at) > Date.now() && <button type="button" className="co-main" onClick={() => onPick(new Date(at))}>Elegir</button>}</>;
}

/** Tocar abre. Deslizar a la derecha archiva; a la izquierda pospone. */
function Row({ t, home, sent, many, on, onOpen, onArchive, onSnooze }: { t: MailThread; home: MailHome | null; sent: boolean; many: boolean; on: boolean; onOpen: () => void; onArchive?: () => void; onSnooze?: () => void }) {
  const from = useRef<{ id: number; x: number; y: number; go: boolean } | null>(null), slide = useRef<HTMLButtonElement>(null), moved = useRef(false), [side, setSide] = useState(0);
  const put = (x: number, animate = false) => { const el = slide.current; if (el) { el.style.transition = animate ? "" : "none"; el.style.transform = x ? `translateX(${x}px)` : ""; } };
  const end = (e: Ptr) => { const f = from.current; from.current = null; if (!f?.go) return; const dx = e.clientX - f.x, act = dx > 96 ? onArchive : dx < -96 ? onSnooze : undefined; if (act && dx > 0) { put(480, true); setTimeout(act, 150); } else { put(0, true); setSide(0); act?.(); } };
  const who = t.people[0], box = many && home?.boxes.find((b) => b.id === t.box)?.kind !== "persona" ? home?.boxes.find((b) => b.id === t.box) : undefined;
  return (
    <div className="co-swipe" data-side={side || undefined}>
      {side !== 0 && <span className="co-under" aria-hidden="true">{side > 0 ? <><Archive size={22} />Archivar</> : <>Posponer<Clock3 size={22} /></>}</span>}
      <button ref={slide} type="button" className="co-row" data-unread={t.unread || undefined} aria-current={on || undefined}
        onPointerDown={(e) => { moved.current = false; if (e.button === 0 && onArchive && (e.pointerType === "mouse" || e.clientX > 32)) from.current = { id: e.pointerId, x: e.clientX, y: e.clientY, go: false }; }}
        onPointerMove={(e) => { const f = from.current; if (f?.id !== e.pointerId) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; if (!f.go) { if (Math.hypot(dx, dy) < 12) return; if (Math.abs(dy) > Math.abs(dx)) { from.current = null; return; } f.go = true; moved.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); } put(dx); setSide(Math.sign(dx)); }}
        onPointerUp={end} onPointerCancel={() => { from.current = null; put(0, true); setSide(0); }} onClick={() => { if (moved.current) { moved.current = false; return; } onOpen(); }}>
        <Avatar name={nameOf(who)} email={who?.email ?? ""} home={home} />
        <span className="co-text">
          <span className="co-who"><b>{sent ? `Para ${peopleOf(t)}` : peopleOf(t)}</b>{t.starred && <Star size={15} fill="currentColor" aria-label="Destacado" />}<time dateTime={t.lastAt}>{shortTime(t.lastAt)}</time></span>
          <span className="co-subject"><span>{t.subject || "Sin asunto"}</span>{t.attachments > 0 && <Paperclip size={15} aria-label="Con adjuntos" />}{t.unread && <i aria-label="Sin leer" />}</span>
          <span className="co-snippet">{t.snippet}</span>
          {(t.aviso || box) && <span className="co-tags">{t.aviso && <em>{t.aviso === "pospuesto" ? "Ha vuelto" : "No han contestado"}</em>}{box && <small>{box.name}</small>}</span>}
        </span>
      </button>
    </div>
  );
}

const LONG = 420;
export function DraftCard({ draft: d, home, onOpen, onApprove }: { draft: MailDraft; home: MailHome | null; onOpen: () => void; onApprove: () => void }) {
  const by = d.author.kind === "agente" ? home?.agents.find((a) => a.id === d.author.id) : undefined, waits = d.state === "por_aprobar", long = d.text.length > LONG || d.text.split("\n").length > 12, ready = d.to.length > 0;
  return (
    <article className="co-card">
      <header><Avatar name={by?.name ?? d.author.name} email={by && home ? `${by.direccion}@${home.domain}` : d.box ?? ""} home={home} /><div><h3>{d.subject || "Sin asunto"}</h3><p>{ready ? `Para ${d.to.join(", ")}` : "Falta a quién va"}</p></div></header>
      {d.error && <p className="co-problem" role="alert">{d.error}</p>}
      {d.state === "programado" && d.sendAt && <p className="co-when"><Clock3 size={17} />{new Date(d.sendAt).toLocaleString("es-ES", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>}
      <p className="co-body" data-long={long || undefined}>{d.text || "Sin texto"}</p>
      {/* Se aprueba lo que se ha leído: si no cabe entero o lleva algo más, primero se abre. */}
      <footer>{waits && d.canSend !== false && ready && !long && !d.attachments.length && !d.html && !d.cc.length && !d.bcc.length ? <><button type="button" className="co-main" onClick={onApprove}>Aprobar</button><button type="button" className="co-line" onClick={onOpen}>Editar</button></> : <button type="button" className={waits ? "co-main" : "co-line"} onClick={onOpen}>{waits ? "Leer entero" : "Abrir"}</button>}</footer>
    </article>
  );
}

function FirstBox({ domain, onDone }: { domain: string; onDone: () => void }) {
  const [name, setName] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const go = async (e: FormEvent) => { e.preventDefault(); const mia = name.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""); if (!mia || busy) return; setBusy(true); setError(""); try { await prepareBoxes(mia); onDone(); } catch (x) { setError(message(x)); setBusy(false); } };
  return <form className="co-empty" onSubmit={(e) => void go(e)}><h2>Tu correo propio</h2><p>Elige tu dirección. También se crean hola@{domain} y una para cada persona de tu equipo digital.</p>
    <label className="co-address"><input value={name} autoCapitalize="none" spellCheck={false} placeholder="tu nombre" aria-label="Tu dirección" onChange={(e) => setName(e.target.value)} /><span>@{domain}</span></label>{error && <p className="co-problem" role="alert">{error}</p>}
    <button type="submit" className="co-main" disabled={busy || !name.trim()}>{busy ? "Un momento…" : "Crear"}</button></form>;
}
