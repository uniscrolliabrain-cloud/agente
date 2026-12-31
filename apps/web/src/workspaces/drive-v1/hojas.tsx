// DRIVE_V1 - hojas de compartir, elegir y mover.
import { useEffect, useState } from "react";
import { txt } from "../../i18n";
import { ChevronRight, FileText, FileType2, Film, Folder, ImageIcon, Music, Search, Paperclip } from "lucide-react";
import { listDrive, people, shareItem, type DriveItem, type DriveShare, type PersonCard } from "../../api/espacio";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { lookOf, sorted, type Look } from "./modelo";

const ICONS: Record<Look, typeof Folder> = { carpeta: Folder, documento: FileText, pdf: FileType2, foto: ImageIcon, video: Film, audio: Music, texto: FileText, otro: Paperclip };
export function Icono({ item }: { item: Pick<DriveItem, "kind" | "mime"> }) { const look = lookOf(item), I = ICONS[look]; return <span className="es-icon" data-kind={look} aria-hidden="true"><I size={21} /></span>; }

export function Compartir({ item, onClose, onDone }: { item: DriveItem; onClose: () => void; onDone: (n: DriveItem) => void }) {
  const [share, setShare] = useState<DriveShare>(item.share ?? { quien: "nadie", personas: [], editar: false }), [team, setTeam] = useState<PersonCard[] | null>(null), [bad, setBad] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { const c = new AbortController(); people(c.signal).then((p) => setTeam(p.items.filter((x) => x.id !== p.yo)), (e) => { if (!c.signal.aborted) { setTeam([]); setBad(said(e)); } }); return () => c.abort(); }, []);
  const save = async () => { setBusy(true); setBad(""); try { onDone(await shareItem(item.id, share.quien === "personas" ? share : { ...share, personas: [], ...(share.quien === "nadie" ? { editar: false } : {}) })); } catch (e) { setBad(said(e)); setBusy(false); } };
  return (
    <Hoja title={txt("Compartir")} onClose={onClose}>
      <p className="pz-quiet">«{item.name}»{item.kind === "carpeta" ? txt("y todo lo que haya dentro") : ""}{txt(". Nadie de fuera de la empresa puede verlo.")}</p>
      <div className="pz-wrap" role="group" aria-label={txt("Quién puede verlo")}>{([["nadie", txt("Solo yo")], ["personas", txt("Algunas personas")], ["empresa", "Toda la empresa"]] as const).map(([k, label]) => <button key={k} type="button" className="pz-second" aria-pressed={share.quien === k} onClick={() => setShare({ ...share, quien: k })}>{label}</button>)}</div>
      {share.quien === "personas" && <div>{!team ? <p className="pz-quiet">{txt("Buscando a tu equipo…")}</p> : !team.length ? <p className="pz-quiet">{txt("Todavía no hay nadie más en la empresa.")}</p> : team.map((p) => <label key={p.id} className="es-check"><input type="checkbox" checked={share.personas.includes(p.id)} onChange={(e) => setShare({ ...share, personas: e.target.checked ? [...share.personas, p.id] : share.personas.filter((x) => x !== p.id) })} />{p.nombre}</label>)}</div>}
      {share.quien !== "nadie" && <label className="es-check"><input type="checkbox" checked={share.editar} onChange={(e) => setShare({ ...share, editar: e.target.checked })} />{txt("También pueden cambiar los documentos")}</label>}
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      <button type="button" className="pz-main" disabled={busy || (share.quien === "personas" && !share.personas.length)} onClick={() => void save()}>{share.quien === "nadie" ? txt("Dejarlo solo para mí") : txt("Compartir")}</button>
    </Hoja>
  );
}
/** Elegir una carpeta de destino, entrando en ellas. */
export function Mover({ item, onClose, onPick }: { item: DriveItem; onClose: () => void; onPick: (folder: string | null) => void }) {
  const [at, setAt] = useState<string | null>(null), [path, setPath] = useState<{ id: string; name: string }[]>([]), [items, setItems] = useState<DriveItem[] | null>(null), [bad, setBad] = useState("");
  useEffect(() => { const c = new AbortController(); setItems(null); listDrive({ carpeta: at }, c.signal).then((l) => { setPath(l.camino); setItems(sorted(l.items.filter((n) => n.kind === "carpeta" && n.id !== item.id))); }, (e) => { if (!c.signal.aborted) setBad(said(e)); }); return () => c.abort(); }, [at, item.id]);
  return (
    <Hoja title={txt("Mover a")} onClose={onClose}>
      <nav className="es-path" aria-label={txt("Carpeta")}><button type="button" onClick={() => setAt(null)}>{txt("Mi Drive")}</button>{path.map((p) => <span key={p.id} style={{ display: "contents" }}><ChevronRight size={16} aria-hidden="true" /><button type="button" onClick={() => setAt(p.id)}>{p.name}</button></span>)}</nav>
      <div className="es-menu">{items?.map((f) => <button key={f.id} type="button" onClick={() => setAt(f.id)}><Folder size={20} />{f.name}</button>)}</div>
      {items && !items.length && <p className="pz-quiet">{txt("No hay más carpetas aquí.")}</p>}
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      <button type="button" className="pz-main" disabled={!items || at === item.parent} onClick={() => onPick(at)}>{at === item.parent ? txt("Ya está aquí") : txt("Mover aquí")}</button>
    </Hoja>
  );
}
/** Buscar y elegir archivos propios. */
export function Elegir({ title, action, accept, many = false, onClose, onPick }: { title: string; action: string; accept: (n: DriveItem) => boolean; many?: boolean; onClose: () => void; onPick: (items: DriveItem[]) => void }) {
  const [text, setText] = useState(""), [items, setItems] = useState<DriveItem[] | null>(null), [picked, setPicked] = useState<DriveItem[]>([]), [bad, setBad] = useState("");
  useEffect(() => { const c = new AbortController(), t = setTimeout(() => listDrive(text.trim() ? { buscar: text.trim() } : { vista: "recientes" }, c.signal).then((l) => setItems(l.items.filter(accept)), (e) => { if (!c.signal.aborted) setBad(said(e)); }), text ? 300 : 0); return () => { c.abort(); clearTimeout(t); }; }, [text]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (n: DriveItem) => many ? setPicked((p) => p.some((x) => x.id === n.id) ? p.filter((x) => x.id !== n.id) : [...p, n]) : onPick([n]);
  return (
    <Hoja title={title} onClose={onClose}>
      <label className="es-search"><Search size={19} aria-hidden="true" /><input value={text} onChange={(e) => setText(e.target.value)} placeholder={txt("Buscar")} aria-label={txt("Buscar")} /></label>
      <div className="pz-list">{items?.map((n) => { const i = picked.findIndex((x) => x.id === n.id); return <button key={n.id} type="button" aria-pressed={many ? i >= 0 : undefined} onClick={() => toggle(n)}><Icono item={n} /><span><b>{n.name}</b></span>{i >= 0 && <strong aria-label={txt("Número {n}", { n: i + 1 })}>{i + 1}</strong>}</button>; })}</div>
      {items && !items.length && <p className="pz-quiet">{txt("No hay nada que elegir.")}</p>}
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      {many && <button type="button" className="pz-main" disabled={picked.length < 2} onClick={() => onPick(picked)}>{action}</button>}
    </Hoja>
  );
}
