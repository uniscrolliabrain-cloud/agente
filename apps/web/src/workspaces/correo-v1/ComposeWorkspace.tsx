// CORREO_V1 - «Nuevo correo»: redactar y revisar. El agente propone; enviar es siempre de una persona.
import { useCallback, useEffect, useRef, useState } from "react";
import { txt, local } from "../../i18n";
import { Bold, ChevronDown, FileText, ImageIcon, Italic, List, Paperclip, Send, Settings, X } from "lucide-react";
import { BrandMark } from "../../components/BrandMark";
import { useAppBridge } from "../../lib/app-bridge";
import { ApiError } from "../../api/client";
import { chooseAssistant, createDraft, discardDraft, editBox, editDraft, improveText, listDrafts, listThreads, mailHome, prepareBoxes, sendDraft, undoSend, uploadFile, type AgentId, type MailBox, type MailContent, type MailDraft, type MailHome, type MailPerson } from "../../api/correo";
import { Cabecera, Foto, Hoja, Pantalla, type Saving } from "../piel-v1/Piel";
import { addressIn, clean, fromText, localInput, richOrNothing } from "./texto";
import "./correo.css";

type Known = { id: string; version: number; state: MailDraft["state"]; fixed: boolean };
type Attached = { id: string; name: string };
const EMPTY: MailContent = { to: [], cc: [], bcc: [], subject: "", text: "", html: "", attachments: [] };
const TONES: [string, string][] = [["Cercano", txt("Hazlo más cercano y cálido, sin ser informal.")], ["Formal", txt("Hazlo más formal y respetuoso.")], ["Directo", txt("Hazlo más directo y claro, sin rodeos.")]];
const said = (e: unknown) => e instanceof ApiError || e instanceof Error ? e.message : txt("No se pudo completar.");
const when = (iso: string) => new Date(iso).toLocaleString(local(), { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

function People({ label, value, names, contacts, onChange }: { label: string; value: string[]; names: Map<string, string>; contacts: MailPerson[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(""), [bad, setBad] = useState(false);
  const take = (raw: string) => { const all = raw.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean), good = all.map(addressIn); if (!all.length) return true; if (good.some((x) => !x)) { setBad(true); return false; } onChange([...new Set([...value, ...good as string[]])].slice(0, 50)); setText(""); setBad(false); return true; };
  const q = text.trim().toLowerCase(), hits = q.length < 1 ? [] : contacts.filter((p) => !value.includes(p.email) && `${p.name} ${p.email}`.toLowerCase().includes(q)).slice(0, 4);
  return (
    <div className="cor-row cor-people" data-bad={bad || undefined}>
      <label htmlFor={`cor-${label}`}>{label}:</label>
      <div>
        {value.map((email) => <span className="cor-chip" key={email}><Foto name={names.get(email) || email} size={26} /><b title={email}>{names.get(email) || email}</b><button type="button" aria-label={txt("Quitar {nombre}", { nombre: names.get(email) || email })} onClick={() => onChange(value.filter((x) => x !== email))}><X size={16} /></button></span>)}
        <input id={`cor-${label}`} type="email" multiple inputMode="email" autoCapitalize="none" autoComplete="off" spellCheck={false} value={text} aria-invalid={bad}
          onChange={(e) => { setBad(false); if (/[,;]$/.test(e.target.value)) { setText(e.target.value); take(e.target.value); } else setText(e.target.value); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); take(text); } else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1)); }}
          onBlur={() => take(text)} />
        {hits.length > 0 && <div className="cor-hits">{hits.map((p) => <button type="button" key={p.email} onPointerDown={(e) => e.preventDefault()} onClick={() => take(p.email)}><Foto name={p.name || p.email} size={32} /><span><b>{p.name || p.email}</b>{p.name && <small>{p.email}</small>}</span></button>)}</div>}
        {bad && <small role="alert">{txt("Escribe una dirección completa, como nombre@empresa.com")}</small>}
      </div>
    </div>
  );
}

function Start({ home, onDone }: { home: MailHome; onDone: () => void }) {
  const [mine, setMine] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  if (!home.owner) return <div className="pz-empty"><p>{txt("Todavía no tienes ninguna dirección de correo. Te la da quien dirige la empresa.")}</p></div>;
  return (
    <form className="pz-empty" onSubmit={(e) => { e.preventDefault(); setBusy(true); prepareBoxes(mine).then(onDone, (x) => { setError(said(x)); setBusy(false); }); }}>
      <h2>{txt("Tu correo propio")}</h2><p>{txt("Elige tu dirección. También se crea una para cada agente.")}</p>
      <label className="cor-mine"><input aria-label={txt("Tu dirección")} placeholder={txt("tu nombre")} autoCapitalize="none" spellCheck={false} value={mine} onChange={(e) => setMine(e.target.value.trim().toLowerCase())} /><span>@{home.domain}</span></label>
      {error && <p className="pz-error" role="alert">{error}</p>}
      <button className="pz-main" disabled={!mine || busy}>{busy ? txt("Un momento…") : txt("Crear")}</button>
    </form>
  );
}

export default function ComposeWorkspace() {
  const bridge = useAppBridge();
  const [home, setHome] = useState<MailHome | null>(null), [failed, setFailed] = useState(""), [boxId, setBoxId] = useState(""), [content, setContent] = useState<MailContent>(EMPTY), [files, setFiles] = useState<Attached[]>([]);
  const [known, setKnown] = useState<Known | null>(null), [saving, setSaving] = useState<Saving>("guardado"), [notice, setNotice] = useState(""), [before, setBefore] = useState<{ html: string } | null>(null);
  const [sheet, setSheet] = useState<"de" | "ajustes" | "tono" | null>(null), [format, setFormat] = useState(false), [busy, setBusy] = useState(""), [sent, setSent] = useState<{ box: string; id: string; at: string; left: number; done: boolean } | null>(null);
  const [contacts, setContacts] = useState<MailPerson[]>([]), [waiting, setWaiting] = useState<MailDraft[]>([]);
  const body = useRef<HTMLDivElement>(null), pick = useRef<HTMLInputElement>(null), pickImage = useRef<HTMLInputElement>(null);
  const live = useRef({ content, known, boxId }); live.current = { content, known, boxId };
  const chain = useRef<Promise<unknown>>(Promise.resolve()), dirty = useRef(0), epoch = useRef(0), alive = useRef(true);
  const box = home?.boxes.find((b) => b.id === boxId), names = new Map(contacts.filter((p) => p.name).map((p) => [p.email, p.name]));
  const helper = home?.agents.find((a) => a.id === (box?.agent ?? home.assistant ?? "laia"));

  const paint = useCallback((html: string) => { if (body.current) body.current.innerHTML = html; }, []);
  const touch = useCallback((change: Partial<MailContent>) => { dirty.current++; setSaving("sin_guardar"); setContent((c) => ({ ...c, ...change })); }, []);
  const read = useCallback(() => { const el = body.current; if (el) touch({ text: el.innerText.replace(/\u00a0/g, " ").replace(/\n+$/, ""), html: richOrNothing(el.innerHTML) }); }, [touch]);

  const blank = useCallback((b: MailBox | undefined) => {
    epoch.current++; dirty.current = 0; setKnown(null); setFiles([]); setSent(null); setNotice(""); setBefore(null); setSaving("guardado");
    const text = b?.signature ? `\n\n${b.signature}` : ""; setContent({ ...EMPTY, text }); setBoxId(b?.id ?? ""); paint(text ? fromText(text) : "");
  }, [paint]);
  const open = useCallback((d: MailDraft) => {
    epoch.current++; dirty.current = 0; setKnown({ id: d.id, version: d.version, state: d.state, fixed: d.threadId !== null }); setBoxId(d.box!); setSent(null); setNotice(d.error); setBefore(null); setSaving("guardado");
    setContent({ to: d.to, cc: d.cc, bcc: d.bcc, subject: d.subject, text: d.text, html: d.html, attachments: d.attachments }); setFiles(d.attachments.map((id, i) => ({ id, name: `Adjunto ${i + 1}` })));
    paint(d.html ? clean(d.html) : fromText(d.text));
  }, [paint]);
  const load = useCallback(async () => {
    try {
      const h = await mailHome(); if (!alive.current) return; setHome(h); setFailed("");
      const [t, d] = await Promise.all([listThreads({ carpeta: "todo", limite: 100 }), listDrafts()]); if (!alive.current) return;
      const seen = new Map<string, MailPerson>(); for (const p of t.items.flatMap((x) => x.people)) if (!seen.get(p.email)?.name) seen.set(p.email, p); setContacts([...seen.values()]);
      setWaiting(d.items.filter((x) => x.state !== "programado" && x.state !== "enviando")); return { h, drafts: d.items };
    } catch (e) { if (alive.current) setFailed(e instanceof ApiError && e.status === 404 ? txt("El correo todavía no está encendido en esta empresa.") : said(e)); }
    return undefined;
  }, []);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const target = bridge?.target?.view === "correo" ? bridge.target.id : "";
  useEffect(() => { void load().then((r) => { if (!r || !alive.current) return; const d = target ? r.drafts.find((x) => x.id === target) : undefined; if (d) open(d); else blank(r.h.boxes.find((b) => b.canSend && b.kind === "persona") ?? r.h.boxes[0]); }); }, [load, blank, open, target]);

  /** Guarda en orden: cada cambio usa la versión que devolvió el anterior. */
  const save = useCallback((): Promise<Known | null> => {
    const mark = dirty.current, turn = epoch.current;
    const next = chain.current.then(async () => {
      const now = live.current; if (turn !== epoch.current) return null;
      if (!mark && now.known) return now.known;
      setSaving("guardando");
      const d = now.known ? await editDraft(now.boxId, now.known.id, now.known.version, now.content) : await createDraft(now.boxId, { id: crypto.randomUUID(), ...now.content });
      if (turn !== epoch.current) return null;
      const k = { id: d.id, version: d.version, state: d.state, fixed: d.threadId !== null }; live.current.known = k; setKnown(k); setNotice("");
      if (dirty.current === mark) { dirty.current = 0; setSaving("guardado"); } else setSaving("sin_guardar");
      return k;
    });
    chain.current = next.catch(() => undefined); return next;
  }, []);
  const worth = content.to.length > 0 || content.subject.trim() !== "" || content.attachments.length > 0 || content.text.replace(box?.signature ?? "", "").trim() !== "";
  useEffect(() => {
    if (!dirty.current || !boxId || sent || (!known && !worth)) return;
    const t = setTimeout(() => { save().catch((e) => { setSaving("sin_guardar"); setNotice(said(e)); }); }, 900);
    return () => clearTimeout(t);
  }, [content, boxId, sent, known, worth, save]);
  // Al salir, lo último escrito también se guarda.
  const keep = useRef(false); keep.current = !sent && (known !== null || worth);
  useEffect(() => () => { if (dirty.current && keep.current) void save().catch(() => undefined); }, [save]);

  const changeBox = async (b: MailBox) => {
    setSheet(null); if (b.id === boxId) return;
    if (known?.fixed) { setNotice(txt("Una respuesta sale desde la dirección que recibió el correo.")); return; }
    if (files.length) { setNotice(txt("Quita los adjuntos para cambiar de dirección.")); return; }
    setBusy("de");
    try {
      await chain.current; const old = live.current.known, from = live.current.boxId, el = body.current;
      const mine = box?.signature ?? "", swap = (v: string) => mine && v.includes(mine) ? v.replace(mine, b.signature) : v; const text = swap(live.current.content.text);
      epoch.current++; live.current.known = null; live.current.boxId = b.id; setKnown(null); setBoxId(b.id); if (el && text !== live.current.content.text && !live.current.content.html) paint(fromText(text));
      touch({ text }); if (old) await discardDraft(from, old.id);
    } catch (e) { setNotice(said(e)); } finally { setBusy(""); }
  };
  const attach = async (list: FileList | null) => {
    if (!list?.length || !boxId) return; setBusy("archivo"); setNotice("");
    try { for (const f of [...list]) { const up = await uploadFile(boxId, f); setFiles((all) => [...all, { id: up.id, name: up.name }]); touch({ attachments: [...live.current.content.attachments, up.id] }); live.current.content = { ...live.current.content, attachments: [...live.current.content.attachments, up.id] }; } }
    catch (e) { setNotice(said(e)); } finally { setBusy(""); }
  };
  const improve = async (how: string, order: string) => {
    setSheet(null); const el = body.current; if (!el || !content.text.trim()) { setNotice(txt("Escribe algo antes.")); return; }
    const turn = epoch.current, mark = dirty.current; setBusy(how); setNotice("");
    try {
      const r = await improveText(boxId, content.text, order); if (turn !== epoch.current || !alive.current) return;
      if (dirty.current > mark) { setNotice(txt("Has seguido escribiendo: no he cambiado nada.")); return; }
      if (r.texto === content.text.trim()) { setNotice(txt("No hace falta cambiar nada.")); return; }
      setBefore({ html: clean(el.innerHTML) }); paint(fromText(r.texto)); read();
    } catch (e) { setNotice(said(e)); } finally { setBusy(""); }
  };
  const send = async (cuando?: string) => {
    if (!box) return; setSheet(null); setBusy("enviar"); setNotice("");
    try {
      await new Promise((r) => setTimeout(r)); // el campo que tenía el foco termina de entregar su dirección
      const now = live.current.content; if (!now.to.length) throw new Error(txt("Escribe a quién va dirigido.")); if (!now.subject.trim()) throw new Error(txt("Escribe el asunto."));
      const k = await save(); if (!k) return;
      if (!box.canSend) { setNotice(""); setSent({ box: box.id, id: "", at: "", left: 0, done: true }); return; }
      const d = await sendDraft(box.id, k.id, k.version, cuando ? { cuando } : {}); setSent({ box: box.id, id: d.id, at: d.sendAt!, left: Math.max(0, Math.ceil((Date.parse(d.sendAt!) - Date.now()) / 1000)), done: false });
    } catch (e) { setNotice(said(e)); } finally { setBusy(""); }
  };
  const later = sent && !sent.done && sent.left > 60;
  useEffect(() => {
    if (!sent || sent.done || later) return;
    const t = setTimeout(() => {
      const left = Math.ceil((Date.parse(sent.at) - Date.now()) / 1000);
      if (left > 0) { setSent({ ...sent, left }); return; }
      listDrafts({ buzon: sent.box }).then(({ items }) => {
        const d = items.find((x) => x.id === sent.id); if (!alive.current) return;
        if (!d) setSent({ ...sent, left: 0, done: true }); else if (d.state === "error") { open(d); void load(); } else setSent({ ...sent, left: 0 });
      }, () => setSent({ ...sent, left: 0 }));
    }, sent.left > 0 ? 250 : 1500);
    return () => clearTimeout(t);
  }, [sent, later, open, load]);
  const undo = async () => { if (!sent) return; try { const d = await undoSend(sent.box, sent.id); open({ ...d, box: sent.box }); } catch (e) { setNotice(said(e)); } };
  const style = (c: "bold" | "italic" | "insertUnorderedList") => { body.current?.focus(); document.execCommand(c); read(); };

  const back = () => bridge?.go("whatsapp");
  if (failed || !home || !home.boxes.length) return (
    <Pantalla className="cor-root"><Cabecera title={txt("Nuevo correo")} onBack={back} action={null} />
      {failed ? <div className="pz-empty"><p>{failed}</p></div> : !home ? <div className="pz-empty"><p>{txt("Abriendo el correo…")}</p></div> : <Start home={home} onDone={() => { void load().then((r) => r && blank(r.h.boxes[0])); }} />}
    </Pantalla>
  );
  return (
    <Pantalla className="cor-root">
      <Cabecera title={txt("Nuevo correo")} saving={saving} onBack={back} action={<button type="button" className="pz-round" aria-label={txt("Ajustes del correo")} onClick={() => { setSheet("ajustes"); void load(); }}><Settings size={21} /></button>} />
      <fieldset className="cor-mail" disabled={sent !== null || busy === "de"}>
        <button type="button" className="cor-row cor-from" onClick={() => setSheet("de")} aria-label={txt("De: {buzon}. Cambiar", { buzon: boxId })}><span>{txt("De:")}</span><Foto agent={box?.agent} name={box?.name ?? ""} /><b>{boxId}</b><ChevronDown size={18} /></button>
        <People label={txt("Para")} value={content.to} names={names} contacts={contacts} onChange={(to) => { live.current.content = { ...live.current.content, to }; touch({ to }); }} />
        <People label={txt("Cc")} value={content.cc} names={names} contacts={contacts} onChange={(cc) => { live.current.content = { ...live.current.content, cc }; touch({ cc }); }} />
        <label className="cor-row cor-subject"><span>{txt("Asunto:")}</span><textarea rows={1} maxLength={300} value={content.subject} onChange={(e) => touch({ subject: e.target.value.replace(/[\r\n]+/g, " ") })} /></label>
        <div className="cor-body" ref={body} contentEditable={!sent && busy !== "de"} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={txt("Mensaje")} data-empty={!content.text.trim() || undefined} onInput={() => { setBefore(null); read(); }}
          onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }} onDrop={(e) => e.preventDefault()} />
        {files.length > 0 && <div className="cor-files">{files.map((f) => <span className="cor-chip" key={f.id}><FileText size={16} /><b>{f.name}</b><button type="button" aria-label={txt("Quitar {nombre}", { nombre: f.name })} onClick={() => { setFiles(files.filter((x) => x.id !== f.id)); touch({ attachments: content.attachments.filter((x) => x !== f.id) }); }}><X size={16} /></button></span>)}</div>}
      </fieldset>
      <div className="cor-foot">
        {notice && <p className="pz-note" role="alert">{notice}</p>}
        {sent ? (
          <section className="pz-bar cor-bar" role="status">
            <span className="cor-logo"><BrandMark size={28} /></span>
            <strong>{sent.done ? sent.id ? txt("Enviado") : txt("Listo. Lo envía quien dirige la empresa.") : later ? txt("Saldrá el {fecha}", { fecha: when(sent.at) }) : sent.left > 0 ? txt("Se envía en {segundos} s", { segundos: sent.left }) : txt("Enviando…")}</strong>
            <div>{sent.done || later ? <button type="button" className="pz-second" onClick={() => { blank(box); void load(); }}>{txt("Escribir otro")}</button> : null}{!sent.done && (sent.left > 0) && <button type="button" className="pz-second" onClick={undo}>{txt("Deshacer")}</button>}</div>
          </section>
        ) : (
          <section className="pz-bar cor-bar" aria-busy={["Acortar", "Tono", "Corregir"].includes(busy)}>
            <span className="cor-logo"><BrandMark size={28} /></span>
            <strong>{["Acortar", "Tono", "Corregir"].includes(busy) ? txt("{nombre} lo está mejorando…", { nombre: helper?.name ?? "" }) : before ? txt("Correo mejorado. Revísalo.") : txt("{nombre} puede mejorar este correo", { nombre: helper?.id === "laia" ? "LAIA" : (helper?.name ?? "") })}</strong>
            <div>
              {before ? <><button type="button" className="pz-second" onClick={() => { paint(before.html); setBefore(null); read(); }}>{txt("Deshacer")}</button><button type="button" className="pz-second" onClick={() => setBefore(null)}>{txt("Me gusta así")}</button></> : <>
              <button type="button" className="pz-second" disabled={!!busy} onClick={() => void improve("Acortar", txt("Hazlo más corto y breve, con lo esencial."))}>{txt("Acortar")}</button>
              <button type="button" className="pz-second" disabled={!!busy} onClick={() => setSheet("tono")}>{txt("Tono")}</button>
              <button type="button" className="pz-second" disabled={!!busy} onClick={() => void improve("Corregir", txt("Corrige la ortografía y la puntuación sin cambiar el estilo."))}>{txt("Corregir")}</button></>}
            </div>
          </section>
        )}
        {format && !sent && <div className="cor-format" role="toolbar" aria-label={txt("Formato")} onPointerDown={(e) => e.preventDefault()}><button type="button" aria-label={txt("Negrita")} onClick={() => style("bold")}><Bold size={20} /></button><button type="button" aria-label={txt("Cursiva")} onClick={() => style("italic")}><Italic size={20} /></button><button type="button" aria-label={txt("Lista")} onClick={() => style("insertUnorderedList")}><List size={20} /></button></div>}
        <div className="cor-actions">
          <button type="button" aria-label={txt("Adjuntar archivo")} disabled={!!sent || !!busy} onClick={() => pick.current?.click()}><Paperclip size={23} /></button>
          <button type="button" aria-label={txt("Añadir imagen")} disabled={!!sent || !!busy} onClick={() => pickImage.current?.click()}><ImageIcon size={23} /></button>
          <button type="button" className="cor-aa" aria-label={txt("Formato")} aria-pressed={format} disabled={!!sent} onClick={() => setFormat(!format)}>{txt("Aa")}</button>
          <button type="button" className="pz-main" disabled={!!sent || !!busy} onClick={() => void send()}><Send size={20} />{box?.canSend === false ? txt("Pedir visto bueno") : txt("Enviar")}</button>
        </div>
        <input ref={pick} type="file" multiple hidden onChange={(e) => { void attach(e.target.files).finally(() => { if (pick.current) pick.current.value = ""; }); }} /><input ref={pickImage} type="file" accept="image/*" multiple hidden onChange={(e) => { void attach(e.target.files).finally(() => { if (pickImage.current) pickImage.current.value = ""; }); }} />
      </div>
      {sheet === "de" && <Hoja title={txt("Enviar desde")} onClose={() => setSheet(null)}><div className="pz-list">{home.boxes.filter((b) => b.active).map((b) => <button type="button" key={b.id} aria-current={b.id === boxId} onClick={() => void changeBox(b)}><Foto agent={b.agent} name={b.name} size={40} /><span><b>{b.name}</b><small>{b.id}</small></span></button>)}</div></Hoja>}
      {sheet === "tono" && <Hoja title={txt("Tono")} onClose={() => setSheet(null)}><div className="pz-wrap">{TONES.map(([name, order]) => <button type="button" className="pz-second" key={name} onClick={() => void improve("Tono", order)}>{name}</button>)}</div></Hoja>}
      {sheet === "ajustes" && box && <MailSettings key={box.id} home={home} box={box} waiting={waiting.filter((d) => d.id !== known?.id)} onClose={() => setSheet(null)} onOpen={(d) => { setSheet(null); void (dirty.current && worth ? save() : Promise.resolve()).catch(() => undefined).then(() => open(d)); }} onNew={() => { setSheet(null); void (dirty.current && worth ? save() : Promise.resolve()).catch(() => undefined).then(() => blank(box)); }}
        onLater={box.canSend && !sent ? (d) => void send(d) : undefined} onDiscard={known && !sent ? () => { setSheet(null); void chain.current.then(() => { const k = live.current.known; epoch.current++; return k ? discardDraft(box.id, k.id) : null; }).then(() => { blank(box); void load(); }, (e) => setNotice(said(e))); } : undefined} onChanged={(h) => { setHome({ ...home, ...h }); }} />}
    </Pantalla>
  );
}

function MailSettings({ home, box, waiting, onClose, onOpen, onNew, onLater, onDiscard, onChanged }: { home: MailHome; box: MailBox; waiting: MailDraft[]; onClose: () => void; onOpen: (d: MailDraft) => void; onNew: () => void; onLater?: ((iso: string) => void) | undefined; onDiscard?: (() => void) | undefined; onChanged: (h: Partial<MailHome>) => void }) {
  const [signature, setSignature] = useState(box.signature), [date, setDate] = useState(() => { const d = new Date(Date.now() + 86_400_000); d.setHours(9, 0, 0, 0); return localInput(d); }), [error, setError] = useState("");
  const mayEdit = box.kind === "persona" || home.owner, ask = waiting.filter((d) => d.state === "por_aprobar"), mine = waiting.filter((d) => d.state !== "por_aprobar");
  const group = (title: string, list: MailDraft[]) => list.length > 0 && <div className="pz-field"><span>{title}</span><div className="pz-list">{list.slice(0, 20).map((d) => { const from = home.boxes.find((b) => b.id === d.box); return <button type="button" key={d.id} onClick={() => onOpen(d)}><Foto agent={d.author.kind === "agente" ? d.author.id : from?.agent} name={d.author.name || from?.name || ""} size={40} /><span><b>{d.subject || txt("Sin asunto")}</b><small>{d.to.join(", ") || txt("Sin destinatario")}</small></span></button>; })}</div></div>;
  return (
    <Hoja title={txt("Correo")} onClose={onClose}>
      {group(txt("Por aprobar"), ask)}{group(txt("Borradores"), mine)}
      {!box.agent && <div className="pz-field"><span>{txt("Quién te ayuda a escribir")}</span><div className="pz-wrap">{home.agents.map((a) => <button type="button" className="pz-second" key={a.id} aria-pressed={(home.assistant ?? "laia") === a.id} onClick={() => { chooseAssistant(a.id as AgentId).then(({ assistant }) => onChanged({ assistant }), (e) => setError(said(e))); }}>{a.name}</button>)}</div></div>}
      {mayEdit && <div className="pz-field"><span>{txt("Firma de")}{" "}{box.id}</span><textarea aria-label={txt("Firma")} rows={3} maxLength={4000} value={signature} onChange={(e) => setSignature(e.target.value)} />{signature !== box.signature && <button type="button" className="pz-second" onClick={() => { editBox(box.id, box.version, { signature }).then((b) => onChanged({ boxes: home.boxes.map((x) => x.id === b.id ? { ...x, signature: b.signature, version: b.version } : x) }), (e) => setError(said(e))); }}>{txt("Guardar firma")}</button>}</div>}
      {onLater && <div className="pz-field"><span>{txt("Enviar más tarde")}</span><input type="datetime-local" aria-label={txt("Día y hora")} value={date} min={localInput(new Date())} onChange={(e) => setDate(e.target.value)} /><button type="button" className="pz-second" disabled={!date} onClick={() => { const at = new Date(date); if (at.getTime() < Date.now()) { setError(txt("Esa hora ya ha pasado.")); return; } onLater(at.toISOString()); }}>{txt("Programar envío")}</button></div>}
      {error && <p role="alert">{error}</p>}
      <div className="pz-wrap"><button type="button" className="pz-second" onClick={onNew}>{txt("Correo en blanco")}</button>{onDiscard && <button type="button" className="pz-second" onClick={onDiscard}>{txt("Descartar este")}</button>}</div>
    </Hoja>
  );
}
