// COMUNICACION_V1 - escribir un correo. Se guarda solo; sale cuando la persona toca Enviar.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CalendarClock, FileText, Image, LoaderCircle, Paperclip, Send, Trash2, X } from "lucide-react";
import { createDraft, discardDraft, editDraft, listTemplates, prepareNew, sendDraft, uploadFile, type MailContent, type MailDraft, type MailFile, type MailHome, type MailTemplate, type MailThread } from "../../api/correo";
import { ApiError } from "../../api/client";
import { BackButton } from "./MailThread";
import { Moments } from "./Mail";
import { readAddresses, REWRITE, REWRITE_MAX, rewriteOrder, size } from "./model";
import { Avatar, BoxFace, message, Sheet } from "./parts";

export interface Writing { box: string; draft?: MailDraft; reply?: { thread: MailThread; mode: "responder" | "reenviar"; to: string[]; cc: string[]; subject: string; text?: string; attachments?: MailFile[] } }
type Fields = Pick<MailContent, "to" | "cc" | "bcc" | "subject" | "text">;
interface Props { home: MailHome; writing: Writing; onClose: () => void; onSent: (d: MailDraft, box: string, later: boolean) => void; say: (t: string, undo?: () => void) => void }

export default function Composer({ home, writing, onClose, onSent, say }: Props) {
  const r = writing.reply, first = writing.draft;
  const [box, setBox] = useState(writing.box), [f, setF] = useState<Fields>({ to: first?.to ?? r?.to ?? [], cc: first?.cc ?? r?.cc ?? [], bcc: first?.bcc ?? [], subject: first?.subject ?? r?.subject ?? "", text: first?.text ?? r?.text ?? "" });
  const [files, setFiles] = useState<MailFile[]>(() => r?.attachments ?? first?.attachments.map((id, i) => ({ id, name: `Adjunto ${i + 1}`, type: "", size: 0 })) ?? []), [copy, setCopy] = useState(f.cc.length + f.bcc.length > 0);
  const [state, setState] = useState<"" | "Guardando…" | "Guardado" | "Sin guardar">(""), [error, setError] = useState(first?.error ?? ""), [busy, setBusy] = useState(false), [helping, setHelping] = useState(""), [sheet, setSheet] = useState<"box" | "later" | "templates" | null>(null), [remind, setRemind] = useState(false), [templates, setTemplates] = useState<MailTemplate[]>([]);
  const sender = home.boxes.find((b) => b.id === box), helper = home.agents.find((a) => a.id === (sender?.agent ?? home.assistant)), canSend = first && first.canSend === false ? false : sender?.canSend !== false;

  // ───────── Guardado: un cambio detrás de otro, siempre sobre la última versión ─────────
  const kept = useRef<MailDraft | null>(first ?? null), now = useRef({ f, files, box }), chain = useRef<Promise<void>>(Promise.resolve()), dirty = useRef(false), closed = useRef(false), timer = useRef(0);
  now.current = { f, files, box };
  const save = useCallback((): Promise<MailDraft> => {
    window.clearTimeout(timer.current);
    const work = chain.current.then(async () => {
      if (kept.current && !dirty.current) return kept.current;
      const { f: x, files: a, box: b } = now.current, content = { ...x, attachments: a.map((i) => i.id) }; dirty.current = false; setState("Guardando…");
      try {
        kept.current = kept.current ? await editDraft(b, kept.current.id, kept.current.version, content) : await createDraft(b, { id: crypto.randomUUID(), mode: r?.mode ?? "nuevo", threadId: r?.thread.id ?? null, ...content });
        if (!dirty.current) setState("Guardado"); return kept.current;
      } catch (e) { dirty.current = true; setState("Sin guardar"); throw e instanceof ApiError && e.status === 409 ? new Error("Este borrador ha cambiado en otro sitio. Ciérralo y vuelve a abrirlo.") : e; }
    });
    chain.current = work.then(() => undefined, () => undefined); return work;
  }, [r]);
  const edit = (p: Partial<Fields>) => { setF((v) => ({ ...v, ...p })); setError(""); touch(); };
  const touch = () => { dirty.current = true; setState(""); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => void save().catch((e) => setError(message(e))), 1200); };
  useEffect(() => () => { window.clearTimeout(timer.current); }, []);
  const empty = () => !f.text.trim() && !files.length && !(f.subject.trim() && !r);
  const close = async () => { if (closed.current) return; closed.current = true; try { if (dirty.current && !(empty() && !kept.current)) await save(); onClose(); } catch (e) { closed.current = false; setError(message(e)); } };
  const discard = async () => { if (!empty() && !window.confirm("¿Descartar este correo?")) return; closed.current = true; window.clearTimeout(timer.current); dirty.current = false; await chain.current; try { if (kept.current) await discardDraft(box, kept.current.id); onClose(); } catch (e) { closed.current = false; setError(message(e)); } };
  const send = async (cuando?: Date) => {
    if (busy) return; if (!f.to.length) { setError("Escribe a quién va."); return; } if (!f.text.trim() && !files.length && !window.confirm("El correo está vacío. ¿Lo envías igual?")) return; if (!f.subject.trim() && !window.confirm("No tiene asunto. ¿Lo envías igual?")) return;
    setBusy(true); setError("");
    try { dirty.current ||= !kept.current; const d = await save(); closed.current = true; onSent(await sendDraft(box, d.id, d.version, { ...(cuando ? { cuando: cuando.toISOString() } : {}), ...(remind ? { avisarSiNoContestanEnDias: 3 } : {}) }), box, Boolean(cuando)); }
    catch (e) { closed.current = false; setError(message(e)); setBusy(false); }
  };
  const attach = async (list: FileList | null) => { for (const file of list ?? []) { if (file.size > 10 * 1024 * 1024) { setError(`${file.name} pesa más de 10 MB.`); continue; } setState("Guardando…"); try { const up = await uploadFile(box, file); setFiles((v) => [...v, up]); touch(); } catch (e) { setState(""); setError(message(e)); } } };
  /** El asistente reescribe lo que hay; se puede volver a lo de antes. No envía nada. */
  const improve = async (how: keyof typeof REWRITE) => {
    if (helping) return; const before = f.text; if (!before.trim()) { setError("Escribe algo primero."); return; } if (before.length > REWRITE_MAX) { setError("Es demasiado largo para arreglarlo de una vez."); return; }
    setHelping(how); setError("");
    try { const { borrador } = await prepareNew(box, rewriteOrder(how, before)); void discardDraft(box, borrador.id).catch(() => undefined); if (closed.current) return; if (now.current.f.text !== before) { say("Has seguido escribiendo: dejo tu texto"); return; } edit({ text: borrador.text }); say("Texto cambiado", () => edit({ text: before })); }
    catch (e) { if (!closed.current) setError(message(e)); } finally { setHelping(""); }
  };
  const area = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { const el = area.current; if (el) { el.style.height = "auto"; el.style.height = `${el.scrollHeight}px`; } }, [f.text]);
  useEffect(() => { if (r?.mode === "responder") { area.current?.focus({ preventScroll: true }); area.current?.setSelectionRange(0, 0); } }, [r]);

  return (
    <section className="co-detail co-composer" aria-label={r ? "Responder" : "Nuevo correo"} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void send(); } else if (e.key === "Escape" && !sheet) { e.stopPropagation(); void close(); } }}>
      <BackButton onClick={() => void close()} label="Guardar y volver" />
      <header className="co-title"><h1>{first?.state === "por_aprobar" ? "Por aprobar" : r?.mode === "responder" ? "Responder" : r ? "Reenviar" : "Nuevo correo"}</h1><small role="status">{state}</small></header>
      <div className="co-fields">
        <div className="co-line-field"><span>De</span><button type="button" className="co-sender" disabled={Boolean(kept.current || r)} onClick={() => setSheet("box")}>{sender && <BoxFace box={sender} size={34} />}<b>{box}</b></button></div>
        <Addresses label="Para" value={f.to} onChange={(to) => edit({ to })} extra={!copy && <button type="button" className="co-link" onClick={() => setCopy(true)}>Copia</button>} />
        {copy && <><Addresses label="Cc" value={f.cc} onChange={(cc) => edit({ cc })} /><Addresses label="Cco" value={f.bcc} onChange={(bcc) => edit({ bcc })} /></>}
        <label className="co-line-field"><span>Asunto</span><input value={f.subject} maxLength={300} onChange={(e) => edit({ subject: e.target.value })} /></label>
      </div>
      <textarea ref={area} className="co-area" value={f.text} rows={8} placeholder="Escribe aquí…" aria-label="Texto del correo" onChange={(e) => edit({ text: e.target.value })} />
      {files.map((x) => <div key={x.id} className="co-file"><FileText size={20} /><span><b>{x.name}</b>{x.size > 0 && <small>{size(x.size)}</small>}</span><button type="button" className="co-icon" aria-label={`Quitar ${x.name}`} onClick={() => { setFiles((v) => v.filter((y) => y.id !== x.id)); touch(); }}><X size={18} /></button></div>)}
      {error && <p className="co-problem" role="alert">{error}</p>}
      {helper && <section className="co-help"><Avatar name={helper.name} email={`${helper.direccion}@${home.domain}`} home={home} size={44} /><div><b>{helper.name} puede mejorar este correo</b><div>{(Object.keys(REWRITE) as (keyof typeof REWRITE)[]).map((k) => <button key={k} type="button" disabled={helping !== ""} onClick={() => void improve(k)}>{helping === k ? "Un momento…" : k}</button>)}</div></div></section>}
      <footer className="co-bar">
        <label className="co-icon" title="Adjuntar un archivo"><Paperclip size={22} /><input type="file" multiple aria-label="Adjuntar archivos" onChange={(e) => { void attach(e.target.files); e.target.value = ""; }} /></label>
        <label className="co-icon" title="Añadir una foto"><Image size={22} /><input type="file" accept="image/*" multiple aria-label="Añadir fotos" onChange={(e) => { void attach(e.target.files); e.target.value = ""; }} /></label>
        <button type="button" className="co-icon" aria-label="Descartar" onClick={() => void discard()}><Trash2 size={21} /></button>
        {canSend && <button type="button" className="co-icon" aria-label="Enviar más tarde" onClick={() => setSheet("later")}><CalendarClock size={22} /></button>}
        {canSend ? <button type="button" className="co-main" disabled={busy} onClick={() => void send()}>{busy ? <LoaderCircle size={20} className="co-spin" /> : <>Enviar<Send size={19} /></>}</button> : <p className="co-note">Lo envía quien dirige la empresa</p>}
      </footer>
      <button type="button" className="co-link co-template" onClick={() => { setSheet("templates"); void listTemplates().then((x) => setTemplates(x.items), (e) => setError(message(e))); }}>Usar una plantilla</button>
      {sheet === "box" && <Sheet title="Desde qué buzón" onClose={() => setSheet(null)}><div className="co-options">{home.boxes.filter((b) => b.active).map((b) => <button key={b.id} type="button" aria-pressed={b.id === box} onClick={() => { setBox(b.id); setSheet(null); }}><BoxFace box={b} size={44} /><span><b>{b.name}</b><small>{b.id}</small></span></button>)}</div></Sheet>}
      {sheet === "later" && <Sheet title="Enviar más tarde" onClose={() => setSheet(null)}><Moments onPick={(at) => { setSheet(null); void send(at); }} /><button type="button" className="co-check" aria-pressed={remind} onClick={() => setRemind(!remind)}><i />Avísame si no contestan en 3 días</button></Sheet>}
      {sheet === "templates" && <Sheet title="Plantillas" onClose={() => setSheet(null)}>{templates.length ? <div className="co-options">{templates.map((x) => <button key={x.id} type="button" onClick={() => { edit({ text: f.text.trim() ? `${x.text}\n\n${f.text}` : x.text, ...(x.subject && !f.subject ? { subject: x.subject } : {}) }); setSheet(null); }}><span><b>{x.name}</b><small>{x.text.slice(0, 80)}</small></span></button>)}</div> : <p className="co-note">Todavía no hay plantillas.</p>}</Sheet>}
    </section>
  );
}

function Addresses({ label, value, onChange, extra }: { label: string; value: string[]; onChange: (v: string[]) => void; extra?: React.ReactNode }) {
  const [text, setText] = useState(""), [bad, setBad] = useState(false);
  const take = (t: string, all: boolean) => { const { good, rest } = readAddresses(t); if (good.length) onChange([...new Set([...value, ...good])]); setText(rest); setBad(all && Boolean(rest)); };
  return <div className="co-line-field" data-bad={bad || undefined}><span>{label}</span><div className="co-people">{value.map((v) => <span key={v} className="co-chip">{v}<button type="button" aria-label={`Quitar ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}><X size={15} /></button></span>)}
    <input inputMode="email" autoCapitalize="none" autoComplete="off" spellCheck={false} value={text} aria-label={label} aria-invalid={bad} onChange={(e) => { setBad(false); if (/[\s,;]$/.test(e.target.value)) take(e.target.value, false); else setText(e.target.value); }} onPaste={(e) => { const t = e.clipboardData.getData("text"); if (/[@]/.test(t)) { e.preventDefault(); take(`${text} ${t}`, true); } }} onBlur={() => text.trim() && take(text, true)}
      onKeyDown={(e) => { if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); take(text, true); } if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1)); }} /></div>{extra}</div>;
}
