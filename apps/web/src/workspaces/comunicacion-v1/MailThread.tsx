// COMUNICACION_V1 - una conversación de correo: leer, resumir y contestar.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { txt } from "../../i18n";
import { createPortal } from "react-dom";
import { Archive, ArrowLeft, Clock3, Download, Ellipsis, Forward, ReplyAll, Reply, Sparkles, Star } from "lucide-react";
import { createDraft, downloadFile, eraseThread, hasRemoteImages, openThread, prepareReply, safeHtml, summarize, type MailDraft, type MailHome, type MailMessage, type MailOpen, type MailThread as Thread, type ThreadChange } from "../../api/correo";
import { useHueco, useVuelve } from "../../lib/pulgar-sitio";
import { DraftCard } from "./DraftCard";
import { fullTime, nameOf, shortTime, size } from "./model";
import { Avatar, Empty, message, Sheet } from "./parts";

/** En el móvil ocupa el sitio del menú, que vuelve al salir. */
export function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  const [main] = useState(() => document.querySelector(".shell__main")), button = <button type="button" className="co-back" aria-label={label} onClick={onClick}><ArrowLeft size={23} /></button>;
  const abajo = useHueco("acciones"); useVuelve(onClick);
  if (abajo) return <button type="button" className="pa-volver" aria-label={txt("Volver")} onClick={onClick} />;
  return main ? createPortal(button, main) : button;
}
interface Props { home: MailHome; at: { box: string; id: string }; onBack: () => void; onLeave: (t: Thread, c: ThreadChange, text: string) => void; onSnooze: (t: Thread) => void; onStar: (t: Thread) => void; onWrite: (draftId: string) => void; onApprove: (d: MailDraft) => void; say: (text: string) => void }
export default function MailThread({ home, at, onBack, onLeave, onSnooze, onStar, onWrite, onApprove, say }: Props) {
  const [data, setData] = useState<MailOpen | null>(null), [error, setError] = useState(""), [summary, setSummary] = useState<string | null>(null), [busy, setBusy] = useState<"resumen" | "respuesta" | "abrir" | null>(null), [menu, setMenu] = useState(false), [star, setStar] = useState(false);
  const load = useCallback(async (signal?: AbortSignal) => { try { const d = await openThread(at.box, at.id, signal); setData(d); setStar(d.thread.starred); setError(""); } catch (e) { if (!signal?.aborted) setError(message(e)); } }, [at.box, at.id]);
  useEffect(() => { const stop = new AbortController(); void load(stop.signal); return () => stop.abort(); }, [load]);
  const stopAsk = useRef(new AbortController()); useEffect(() => { const c = (stopAsk.current = new AbortController()); return () => c.abort(); }, []);
  const box = home.boxes.find((b) => b.id === at.box), helper = home.agents.find((a) => a.id === (box?.agent ?? home.assistant)), t = data?.thread;
  const ask = async (what: "resumen" | "respuesta") => { if (busy) return; setBusy(what); try { if (what === "resumen") setSummary((await summarize(at.box, at.id, {}, stopAsk.current.signal)).resumen); else { const { borrador } = await prepareReply(at.box, at.id, {}, stopAsk.current.signal); onWrite(borrador.id); } } catch (e) { if (!stopAsk.current.signal.aborted) say(message(e)); } finally { if (!stopAsk.current.signal.aborted) setBusy(null); } };
  /** La respuesta nace como borrador y se escribe en «Nuevo correo». */
  const start = async (mode: "responder" | "reenviar", content: { to: string[]; cc: string[]; subject: string; text: string; attachments?: string[] }) => { if (busy) return; setBusy("abrir"); try { onWrite((await createDraft(at.box, { id: crypto.randomUUID(), mode, threadId: at.id, ...content })).id); } catch (e) { say(message(e)); } finally { setBusy(null); } };
  const reply = (all: boolean) => { if (!data) return; const mine = data.drafts.find((d) => d.state === "borrador" && d.mode === "responder"); if (mine && !all) onWrite(mine.id); else void start("responder", { to: all ? data.reply.all.to : data.reply.to, cc: all ? data.reply.all.cc : [], subject: data.reply.subject, text: "" }); };
  const forward = () => { const m = data?.messages.at(-1); if (m) void start("reenviar", { to: [], cc: [], subject: /^(rv|fwd?):/i.test(data!.thread.subject) ? data!.thread.subject : `Rv: ${data!.thread.subject}`, text: `\n\n---------- Mensaje reenviado ----------\nDe: ${nameOf(m.from)} <${m.from.email}>\nFecha: ${new Date(m.at).toLocaleString("es-ES", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}\nAsunto: ${m.subject}\n\n${m.text}`, attachments: m.attachments.map((a) => a.id) }); };
  const many = data ? data.reply.all.to.length + data.reply.all.cc.length > data.reply.to.length : false;
  if (error) return <div className="co-detail"><BackButton onClick={onBack} label={txt("Volver a la bandeja")} /><Empty title={txt("No he podido abrirlo")}><p>{error}</p><button type="button" className="co-soft" onClick={() => void load()}>{txt("Reintentar")}</button></Empty></div>;
  return (
    <article className="co-detail" aria-busy={!data}>
      <BackButton onClick={onBack} label={txt("Volver a la bandeja")} />
      {!data || !t ? <p className="co-wait" role="status">{txt("Abriendo…")}</p> : <>
        <header className="co-title"><h1>{t.subject || txt("Sin asunto")}</h1><button type="button" className="co-icon" aria-label={star ? txt("Quitar de destacados") : txt("Destacar")} aria-pressed={star} onClick={() => { onStar({ ...t, starred: star }); setStar(!star); }}><Star size={23} {...(star ? { fill: "currentColor" } : {})} /></button></header>
        {helper && <section className="co-help"><Avatar name={helper.name} email={`${helper.direccion}@${home.domain}`} home={home} size={44} /><div>{summary ? <p>{summary}</p> : <><b>{helper.name} {" "}{txt("te ayuda con esto")}</b><div><button type="button" disabled={busy !== null} onClick={() => void ask("resumen")}>{busy === "resumen" ? txt("Leyendo…") : txt("Resumir")}</button><button type="button" disabled={busy !== null} onClick={() => void ask("respuesta")}>{busy === "respuesta" ? txt("Escribiendo…") : txt("Prepara la respuesta")}</button></div></>}</div></section>}
        <div className="co-messages">{data.messages.map((m, i) => <Message key={m.id} m={m} home={home} box={at.box} start={i === data.messages.length - 1} say={say} />)}</div>
        {data.drafts.filter((d) => d.state !== "enviando").map((d) => <DraftCard key={d.id} draft={{ ...d, box: at.box, canSend: data.canSend }} home={home} onOpen={() => onWrite(d.id)} onApprove={() => onApprove({ ...d, box: at.box })} />)}
        <footer className="co-bar"><button type="button" className="co-main" onClick={() => reply(false)}><Reply size={20} />{txt("Responder")}</button>
          <button type="button" className="co-icon" aria-label={t.place === "archivo" ? txt("Devolver a la bandeja") : txt("Archivar")} onClick={() => onLeave(t, { place: t.place === "archivo" ? "recibidos" : "archivo" }, t.place === "archivo" ? txt("De vuelta en la bandeja") : txt("Archivado"))}><Archive size={22} /></button>
          <button type="button" className="co-icon" aria-label={txt("Posponer")} onClick={() => onSnooze(t)}><Clock3 size={22} /></button><button type="button" className="co-icon" aria-label={txt("Más acciones")} onClick={() => setMenu(true)}><Ellipsis size={22} /></button></footer>
        {menu && <Sheet title={txt("Más acciones")} onClose={() => setMenu(false)}><div className="co-options">
          {many && <button type="button" onClick={() => { setMenu(false); reply(true); }}><ReplyAll size={21} /><b>{txt("Responder a todos")}</b></button>}
          <button type="button" onClick={() => { setMenu(false); forward(); }}><Forward size={21} /><b>{txt("Reenviar")}</b></button>
          <button type="button" onClick={() => { setMenu(false); onLeave(t, { unread: true }, txt("Marcado como no leído")); }}><b>{txt("Dejar como no leído")}</b></button>
          <button type="button" onClick={() => { setMenu(false); onLeave(t, { split: t.split === "otros" ? "importante" : "otros" }, t.split === "otros" ? txt("Pasa a Importante") : txt("Pasa a Otros")); }}><b>{t.split === "otros" ? txt("Pasar a Importante") : txt("Pasar a Otros")}</b></button>
          <button type="button" onClick={() => { setMenu(false); onLeave(t, { place: t.place === "spam" ? "recibidos" : "spam" }, t.place === "spam" ? txt("Ya no es spam") : txt("Marcado como spam")); }}><b>{t.place === "spam" ? txt("No es spam") : txt("Es spam")}</b></button>
          {t.place !== "papelera" ? <button type="button" className="co-danger" onClick={() => { setMenu(false); onLeave(t, { place: "papelera" }, txt("En la papelera")); }}><b>{txt("Mover a la papelera")}</b></button>
            : <button type="button" className="co-danger" onClick={() => { if (!window.confirm(txt("¿Borrar esta conversación para siempre? No se puede recuperar."))) return; setMenu(false); void eraseThread(t.box, t.id).then(() => { say(txt("Borrada para siempre")); onBack(); }, (e) => say(message(e))); }}><b>{txt("Borrar para siempre")}</b></button>}
        </div></Sheet>}
      </>}
    </article>
  );
}

function Message({ m, home, box, start, say }: { m: MailMessage; home: MailHome; box: string; start: boolean; say: (t: string) => void }) {
  const [open, setOpen] = useState(start), [images, setImages] = useState(false), [inline, setInline] = useState<Record<string, string>>({}), [tall, setTall] = useState(360), mine = m.direction === "sale";
  const doc = useMemo(() => (m.html ? safeHtml(m, { images, inline }) : ""), [m, images, inline]), name = mine ? home.boxes.find((b) => b.id === m.from.email)?.name ?? nameOf(m.from) : nameOf(m.from);
  // Las imágenes que vienen dentro del correo se ponen al abrirlo; las de internet, solo si se piden.
  useEffect(() => {
    if (!open || !m.html) return; let alive = true;
    void Promise.all(m.attachments.filter((a) => a.cid && /^image\/(png|jpe?g|gif|webp)$/.test(a.type) && a.size < 3_000_000).slice(0, 12).map(async (a) => { const blob = await downloadFile(box, a.id), url = await new Promise<string>((done, fail) => { const r = new FileReader(); r.onload = () => done(String(r.result)); r.onerror = () => fail(r.error ?? new Error("lectura")); r.readAsDataURL(blob); }); return [a.cid!, url] as const; })).then((all) => { if (alive && all.length) setInline(Object.fromEntries(all)); }).catch(() => undefined);
    return () => { alive = false; };
  }, [open, m, box]);
  const save = async (id: string, file: string) => { try { const url = URL.createObjectURL(await downloadFile(box, id)), a = document.createElement("a"); a.href = url; a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30_000); } catch (e) { say(message(e)); } };
  const files = m.attachments.filter((a) => !a.cid || !m.html.includes(a.cid));
  return (
    <section className="co-message" data-open={open || undefined}>
      <button type="button" className="co-from" aria-expanded={open} onClick={() => setOpen(!open)}><Avatar name={name} email={m.from.email} home={home} size={44} /><span><b>{name}</b><small>{open ? (() => { const destinatarios = m.to.map(nameOf).join(", ") || txt("nadie"); const copia = m.cc.length ? txt(" y {n} en copia", { n: m.cc.length }) : ""; return txt("Para {destinatarios}{copia}", { destinatarios, copia }); })() : m.text.replace(/\s+/g, " ").slice(0, 90)}</small></span><time dateTime={m.at} title={fullTime(m.at)}>{shortTime(m.at)}</time></button>
      {open && <div className="co-content">
        {m.html ? <>{!images && hasRemoteImages(m.html) && <button type="button" className="co-soft" onClick={() => setImages(true)}>{txt("Mostrar imágenes")}</button>}
          <iframe title={m.subject || txt("Correo")} sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={doc} style={{ height: tall }} />
          <button type="button" className="co-link" onClick={() => setTall((h) => (h < 700 ? 1100 : 360))}>{tall < 700 ? txt("Ver más alto") : txt("Ver más bajo")}</button></> : <p>{m.text}</p>}
        {files.map((f) => <button key={f.id} type="button" className="co-file" onClick={() => void save(f.id, f.name)}><Download size={20} /><span><b>{f.name}</b><small>{size(f.size)}</small></span></button>)}
        {m.author?.kind === "agente" && <p className="co-note"><Sparkles size={15} aria-hidden="true" /> {" "}{txt("Lo escribió")}{" "}{m.author.name}{m.approvedBy ? " " + txt("y lo aprobó una persona") : ""}</p>}
        {m.unsubscribe && /^https:\/\//.test(m.unsubscribe) && <a className="co-link" href={m.unsubscribe} target="_blank" rel="noopener noreferrer">{txt("Darme de baja de estos correos")}</a>}
      </div>}
    </section>
  );
}
