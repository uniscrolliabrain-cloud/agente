// MEMORIA_A_LA_VISTA_V1 - lo que los agentes recuerdan de ti: verlo, corregirlo, tenerlo a mano y olvidarlo.
import { useEffect, useState } from "react";
import { txt } from "../../i18n";
import { Pin, PinOff, Search } from "lucide-react";
import { changeNote, forgetNote, readNotes, type Note } from "../../api/notes";
import { olvidarTodo, readPrivacidad, setPrivacidad, type Privacidad } from "../../api/privacidad";
import { dayOf } from "../drive-v1/modelo";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";

export default function Memoria() {
  const [text, setText] = useState(""), [notes, setNotes] = useState<Note[] | null>(null), [open, setOpen] = useState<Note | null>(null), [bad, setBad] = useState("");
  useEffect(() => {
    const c = new AbortController(), wait = setTimeout(() => { setBad(""); readNotes(text.trim(), c.signal).then((r) => setNotes(r.notes), (e) => { if (!c.signal.aborted) setBad(said(e)); }); }, text ? 300 : 0);
    return () => { clearTimeout(wait); c.abort(); };
  }, [text]);
  return (
    <div className="es-body">
      <p className="pz-quiet">{txt("Esto es lo que tus agentes recuerdan de lo que has hablado con ellos. Solo lo ves tú.")}</p>
      <label className="es-search"><Search size={20} aria-hidden="true" /><input type="search" aria-label={txt("Buscar en la memoria")} placeholder={txt("Buscar")} value={text} maxLength={200} onChange={(e) => setText(e.target.value)} /></label>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      {notes && !notes.length && <p className="pz-empty">{text ? txt("No recuerdan nada de eso.") : txt("Todavía no recuerdan nada. Se irá llenando al hablar con ellos.")}</p>}
      <div className="pz-list">{notes?.map((n) => <button key={n.id} type="button" onClick={() => setOpen(n)}><span><b>{n.title}</b><small>{n.text}</small></span>{n.pinned && <Pin size={16} aria-label={txt("A mano")} />}</button>)}</div>
      <Privada onGone={() => setNotes([])} />
      {open && <Nota note={open} onClose={() => setOpen(null)} onChange={(n) => { setNotes((all) => all?.map((x) => x.id === n.id ? n : x) ?? null); setOpen(null); }} onGone={(id) => { setNotes((all) => all?.filter((x) => x.id !== id) ?? null); setOpen(null); }} />}
    </div>
  );
}
/** PRIVACIDAD_V1 - qué pasa al borrar un chat y el correo de cada semana. */
function Privada({ onGone }: { onGone: () => void }) {
  const [now, setNow] = useState<Privacidad | null>(null), [sheet, setSheet] = useState<"activar" | "todo" | null>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState(""), [note, setNote] = useState("");
  useEffect(() => { const c = new AbortController(); readPrivacidad(c.signal).then(setNow, () => undefined); return () => c.abort(); }, []);
  if (!now) return null;
  const run = async (job: () => Promise<void>) => { setBusy(true); setBad(""); setNote(""); try { await job(); setSheet(null); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  const change = (next: Partial<Privacidad>) => run(async () => setNow(await setPrivacidad(next)));
  return (
    <section className="es-card" aria-label={txt("Tu privacidad")}>
      <h2>{txt("Tu privacidad")}</h2>
      <label className="es-check"><input type="checkbox" checked={now.olvidar} disabled={busy} onChange={() => now.olvidar ? void change({ olvidar: false }) : setSheet("activar")} />{txt("Borrar y olvidar")}</label>
      <p className="pz-quiet">{now.olvidar ? txt("Al borrar un chat, tus agentes también olvidan lo que hablasteis en él.") : txt("Ahora, al borrar un chat, tus agentes siguen recordando lo que hablasteis.")}</p>
      <label className="es-check"><input type="checkbox" checked={now.semanal} disabled={busy} onChange={() => void change({ semanal: !now.semanal })} />{txt("Correo de los lunes con mis chats")}</label>
      <p className="pz-quiet">{txt("Solo lleva un enlace que se abre con tu cuenta. No lleva nada de lo que habláis.")}</p>
      {now.olvidar && <button type="button" className="pz-second" data-danger onClick={() => setSheet("todo")}>{txt("Olvidarlo todo")}</button>}
      {bad && !sheet && <p className="pz-error" role="alert">{bad}</p>}{note && <p role="status">{note}</p>}
      {sheet && <Hoja title={sheet === "todo" ? txt("Olvidarlo todo") : txt("Borrar y olvidar")} onClose={() => setSheet(null)}>
        <p>{sheet === "todo" ? txt("Se borran todos tus chats y todo lo que tus agentes recuerdan de ti. No se puede recuperar.") : txt("Desde ahora, cada chat que borres se borra también de la memoria de tus agentes. Lo que borres no se puede recuperar.")}</p>
        <p className="pz-quiet">{txt("Las copias de seguridad de antes se borran solas a los siete días. Tus archivos, correos y fichas no se tocan.")}</p>
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        <div className="pz-wrap"><button type="button" className="pz-second" disabled={busy} onClick={() => sheet === "activar" ? void change({ olvidar: true }) : void run(async () => { await olvidarTodo(); onGone(); setNote(txt("Hecho. No recuerdan nada.")); })}>{sheet === "todo" ? txt("Sí, olvidarlo todo") : txt("Activar")}</button>
          <button type="button" className="pz-second" onClick={() => setSheet(null)}>{txt("Dejarlo como está")}</button></div>
      </Hoja>}
    </section>
  );
}
function Nota({ note, onClose, onChange, onGone }: { note: Note; onClose: () => void; onChange: (n: Note) => void; onGone: (id: string) => void }) {
  const [now, ...before] = note.text.split("\n"), [edit, setEdit] = useState<string | null>(null), [sure, setSure] = useState(false), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const run = async (job: () => Promise<void>) => { setBusy(true); setBad(""); try { await job(); } catch (e) { setBad(said(e)); setBusy(false); } };
  return (
    <Hoja title={note.title} onClose={onClose}>
      {edit === null ? <p>{now}</p> : <label className="pz-field"><span>{txt("Cómo es de verdad")}</span><textarea rows={4} maxLength={2000} value={edit} onChange={(e) => setEdit(e.target.value)} /></label>}
      {before.length > 0 && edit === null && <p className="pz-quiet">{before.join("\n")}</p>}
      <p className="pz-quiet">{note.sure ? txt("Lo dijiste tú") : txt("Lo entendieron de lo que hablasteis")}, {dayOf(note.at)}</p>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      {sure ? <><p>{txt("Se olvida la nota y también el mensaje del que salió. En el chat lo seguirás viendo tú, pero ellos ya no lo tendrán en cuenta.")}</p>
        <div className="pz-wrap"><button type="button" className="pz-second" disabled={busy} onClick={() => void run(async () => { await forgetNote(note); onGone(note.id); })}>{txt("Sí, olvidarlo")}</button><button type="button" className="pz-second" onClick={() => setSure(false)}>{txt("No")}</button></div></>
        : edit !== null ? <div className="pz-wrap"><button type="button" className="pz-second" disabled={busy || edit.trim().length < 3} onClick={() => void run(async () => onChange((await changeNote(note, { text: edit })).note))}>{txt("Guardar")}</button><button type="button" className="pz-second" onClick={() => setEdit(null)}>{txt("Cancelar")}</button></div>
        : <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => setEdit(now ?? "")}>{txt("Corregir")}</button>
          <button type="button" className="pz-second" disabled={busy} onClick={() => void run(async () => onChange((await changeNote(note, { pinned: !note.pinned })).note))}>{note.pinned ? <><PinOff size={16} /> {" "}{txt("Soltar")}</> : <><Pin size={16} /> {" "}{txt("Tener a mano")}</>}</button>
          <button type="button" className="pz-second" onClick={() => setSure(true)}>{txt("Olvidar")}</button></div>}
    </Hoja>
  );
}
