// MEDIATECA_V1 - biblioteca de Conocimiento: vídeos, reels, fotos, marca, audio y
// documentos. Se sube arrastrando o con el botón; cada elemento tiene su ficha
// (título, colección, etiquetas, descripción) y se abre en un visor.
import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { txt, local } from "../../i18n";
import { FileText, Film, Image as ImageIcon, Music, Play, Search, Trash2, Upload, X } from "lucide-react";
import { COLLECTIONS, READING, listMedia, updateMedia, uploadMedia, type Collection, type MediaItem } from "../../api/mediateca";
import { AVISO_PAPELERA, tiraArchivo } from "../../api/papelera";
import Acciones from "../piel-v1/Acciones";
import Papelera from "../piel-v1/Papelera";
import { deDireccion } from "../piel-v1/envio";
import "./mediateca.css";

type Filter = Collection | "todo";
interface Pending { key: string; name: string; pct: number; error?: string }

const labelOf = (c: Collection) => COLLECTIONS.find(x => x.id === c)?.label ?? txt("Otros");
const isVideo = (m: MediaItem) => m.mimeType.startsWith("video/");
const isImage = (m: MediaItem) => m.mimeType.startsWith("image/");
const isAudio = (m: MediaItem) => m.mimeType.startsWith("audio/");
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase();
function size(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1048576).toFixed(bytes < 10 * 1048576 ? 1 : 0)} MB`;
}
const ACCEPT = "image/*,video/*,audio/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.odt,.ods,.txt,.md,.csv,.zip";

export default function Mediateca() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("todo");
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<Pending[]>([]);
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState<MediaItem | null>(null);
  const [papelera, setPapelera] = useState(false), [vuelta, setVuelta] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let ctrl = new AbortController();
    const refresh = () => {
      ctrl.abort();
      ctrl = new AbortController();
      const request = ctrl;
      setError("");
      setLoading(true);
      listMedia(request.signal)
        .then(r => { if (!request.signal.aborted) { setItems(r.items); setLoading(false); } })
        .catch(() => { if (!request.signal.aborted) { setError(txt("No he podido abrir la mediateca.")); setLoading(false); } });
    };
    refresh();
    window.addEventListener("agntia:knowledge-capture-saved", refresh);
    return () => {
      ctrl.abort();
      window.removeEventListener("agntia:knowledge-capture-saved", refresh);
    };
  }, [vuelta]);

  const counts = useMemo(() => {
    const m = new Map<Filter, number>([["todo", items.length]]);
    for (const i of items) m.set(i.collection, (m.get(i.collection) ?? 0) + 1);
    return m;
  }, [items]);

  const visible = useMemo(() => {
    const q = fold(query.trim());
    return items.filter(i => (filter === "todo" || i.collection === filter) &&
      (!q || fold(`${i.title} ${i.name} ${i.tags.join(" ")} ${i.description}`).includes(q)));
  }, [items, filter, query]);

  const upload = (files: FileList | File[]) => {
    for (const file of Array.from(files)) {
      const key = `${file.name}-${file.size}-${Math.random()}`;
      setPending(p => [...p, { key, name: file.name, pct: 0 }]);
      uploadMedia(file, filter === "todo" ? undefined : filter, pct => setPending(p => p.map(x => x.key === key ? { ...x, pct } : x)))
        .then(item => { setItems(xs => [item, ...xs]); setPending(p => p.filter(x => x.key !== key)); })
        .catch((e: Error) => setPending(p => p.map(x => x.key === key ? { ...x, error: e.message } : x)));
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
  };

  return (
    <section className={`mt-root${dragging ? " is-dragging" : ""}`}
      onDragOver={e => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={e => { if (e.currentTarget === e.target) setDragging(false); }}
      onDrop={onDrop}>
      <header className="mt-head">
        <div>
          <p>{txt("Vídeos, fotos, la guía de tu marca y todo el material de tu empresa.")}</p>
        </div>
        <button className="mt-upload" onClick={() => input.current?.click()}>
          <Upload size={17} strokeWidth={2} aria-hidden="true" /> {" "}{txt("Subir")}</button>
        <input ref={input} type="file" multiple accept={ACCEPT} hidden
          onChange={e => { if (e.target.files) upload(e.target.files); e.target.value = ""; }} />
      </header>

      <nav className="mt-chips" aria-label={txt("Colecciones")}>
        {(["todo", ...COLLECTIONS.map(c => c.id)] as Filter[]).map(c => (
          (c === "todo" || counts.get(c) || c === "videos" || c === "reels" || c === "fotos" || c === "marca") &&
          <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c === "todo" ? txt("Todo") : labelOf(c)}{counts.get(c) ? <span>{counts.get(c)}</span> : null}
          </button>
        ))}
        <button type="button" onClick={() => setPapelera(true)}><Trash2 size={15} aria-hidden="true" /> {" "}{txt("Papelera")}</button>
      </nav>

      <label className="mt-search">
        <Search size={16} aria-hidden="true" />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder={txt("Buscar por título o etiqueta")} />
      </label>

      {pending.length > 0 && (
        <ul className="mt-pending">
          {pending.map(p => (
            <li key={p.key}>
              <span>{p.name}</span>
              {p.error
                ? <><em role="alert">{p.error}</em><button aria-label={txt("Descartar")} onClick={() => setPending(x => x.filter(y => y.key !== p.key))}><X size={14} /></button></>
                : <i style={{ "--pct": `${p.pct}%` } as React.CSSProperties} aria-label={`${p.pct}%`} />}
            </li>
          ))}
        </ul>
      )}

      {loading && <p className="mt-note" role="status">{txt("Abriendo la mediateca…")}</p>}
      {error && <p className="mt-note" role="alert">{error}</p>}
      {!loading && !error && visible.length === 0 && (
        <button className="mt-empty" onClick={() => input.current?.click()}>
          <Upload size={22} aria-hidden="true" />
          <strong>{items.length ? txt("No hay nada con ese filtro") : txt("Sube tu primer vídeo, foto o guía de marca")}</strong>
          <span>{txt("Arrastra aquí los archivos o pulsa para elegirlos. Vídeos de hasta 200 MB.")}</span>
        </button>
      )}

      <div className="mt-grid">
        {visible.map(m => (
          <button key={m.id} className="mt-card" onClick={() => setOpen(m)}>
            <div className="mt-thumb">
              {isImage(m) && <img src={m.url} alt="" loading="lazy" />}
              {isVideo(m) && <><video src={`${m.url}#t=0.1`} preload="metadata" muted playsInline /><span className="mt-play"><Play size={18} fill="currentColor" /></span></>}
              {isAudio(m) && <Music size={30} aria-hidden="true" />}
              {!isImage(m) && !isVideo(m) && !isAudio(m) && <FileText size={30} aria-hidden="true" />}
            </div>
            <div className="mt-meta">
              <strong>{m.title}</strong>
              <span>{labelOf(m.collection)} · {size(m.size)}</span>
              {m.processing && <span>{READING[m.processing.status]}</span>}
              {m.readable !== undefined && <span>{m.readable ? txt("Tu equipo puede leerlo") : txt("Tu equipo no puede leerlo")}</span>}
            </div>
          </button>
        ))}
      </div>

      {dragging && <div className="mt-drop"><Upload size={28} /> {" "}{txt("Suelta para subir")}{filter !== "todo" ? ` a ${labelOf(filter)}` : ""}</div>}
      {!loading && !error && <Acciones nombre={txt("la mediateca")} crear={{ dice: txt("Subir"), haz: () => input.current?.click() }} cosas={visible.map(m => ({ id: m.id, nombre: m.title, detalle: `${labelOf(m.collection)} · ${size(m.size)}` }))}
        editar={id => setOpen(items.find(m => m.id === id) ?? null)}
        borrar={{ aviso: () => AVISO_PAPELERA, haz: async id => { await tiraArchivo(id); setItems(xs => xs.filter(x => x.id !== id)); } }}
        enviar={id => { const m = items.find(x => x.id === id)!; return { titulo: m.title, texto: [m.description, txt("Está en la mediateca, en {coleccion}.", { coleccion: labelOf(m.collection) })].filter(Boolean).join("\n"), mime: m.mimeType, archivo: deDireccion(m.url, m.name, m.mimeType) }; }} />}
      {papelera && <Papelera onClose={() => setPapelera(false)} onCambio={() => setVuelta(n => n + 1)} />}
      {open && <Viewer item={open} onClose={() => setOpen(null)} onSaved={next => { setItems(xs => xs.map(x => x.id === next.id ? next : x)); setOpen(next); }} onBorrar={async () => { const id = open.id; await tiraArchivo(id); setItems(xs => xs.filter(x => x.id !== id)); setOpen(null); }} />}
    </section>
  );
}

function Viewer({ item, onClose, onSaved, onBorrar }: { item: MediaItem; onClose: () => void; onSaved: (m: MediaItem) => void; onBorrar: () => Promise<void> }) {
  const [title, setTitle] = useState(item.title);
  const [confirm, setConfirm] = useState(false), [yendo, setYendo] = useState(false), [fallo, setFallo] = useState("");
  const [collection, setCollection] = useState<Collection>(item.collection);
  const [tags, setTags] = useState(item.tags.join(", "));
  const [description, setDescription] = useState(item.description);
  const [state, setState] = useState<"" | "saving" | "saved" | "error">("");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const changed = title !== item.title || collection !== item.collection || tags !== item.tags.join(", ") || description !== item.description;
  const save = () => {
    setState("saving");
    updateMedia(item.id, { title: title.trim() || item.title, collection, description, tags: tags.split(/[,#]/).map(t => t.trim()).filter(Boolean) })
      .then(m => { onSaved(m); setState("saved"); })
      .catch(() => setState("error"));
  };
  return (
    <div className="mt-viewer" role="dialog" aria-modal="true" aria-label={item.title}>
      <button className="mt-scrim" aria-label={txt("Cerrar")} onClick={onClose} />
      <div className="mt-sheet">
        <div className="mt-stage">
          {isImage(item) && <img src={item.url} alt={item.title} />}
          {isVideo(item) && <video src={item.url} controls autoPlay playsInline />}
          {isAudio(item) && <div className="mt-audio"><Music size={40} /><audio src={item.url} controls autoPlay /></div>}
          {item.mimeType === "application/pdf" && <iframe src={item.url} title={item.title} />}
          {!isImage(item) && !isVideo(item) && !isAudio(item) && item.mimeType !== "application/pdf" &&
            <a className="mt-open" href={item.url} target="_blank" rel="noreferrer"><FileText size={34} /> {" "}{txt("Abrir")}{" "}{item.name}</a>}
        </div>
        <aside className="mt-form">
          <header><span>{isVideo(item) ? <Film size={15} /> : isImage(item) ? <ImageIcon size={15} /> : <FileText size={15} />} {item.name}</span>
            <button type="button" className="pz-round" aria-label={txt("Mover {nombre} a la papelera", { nombre: item.title })} onClick={() => { setFallo(""); setConfirm(true); }}><Trash2 size={18} /></button>
            <button aria-label={txt("Cerrar")} onClick={onClose}><X size={18} /></button></header>
          {confirm && <div role="alertdialog" aria-label={txt("¿Mover a la papelera?")}>
            <p className="pz-quiet">{AVISO_PAPELERA}</p>{fallo && <p className="pz-error" role="alert">{fallo}</p>}
            <div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={yendo} onClick={() => { setYendo(true); setFallo(""); onBorrar().catch(() => { setFallo(txt("No se ha podido mover a la papelera.")); setYendo(false); }); }}>{yendo ? txt("Un momento…") : txt("Sí, a la papelera")}</button><button type="button" className="pz-second" disabled={yendo} onClick={() => setConfirm(false)}>{txt("No, dejarlo")}</button></div>
          </div>}
          <label>{txt("Título")}<input value={title} onChange={e => { setTitle(e.target.value); setState(""); }} /></label>
          <label>{txt("Colección")}<select value={collection} onChange={e => { setCollection(e.target.value as Collection); setState(""); }}>
              {COLLECTIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label>{txt("Etiquetas")}<input value={tags} placeholder={txt("navidad, ofertas, logo")} onChange={e => { setTags(e.target.value); setState(""); }} /></label>
          <label>{txt("Descripción")}<textarea rows={4} value={description} placeholder={txt("Para qué sirve, dónde se ha usado…")} onChange={e => { setDescription(e.target.value); setState(""); }} /></label>
          <footer>
            <small>{size(item.size)} · {new Date(item.createdAt).toLocaleDateString(local(), { day: "numeric", month: "short", year: "numeric" })}</small>
            <button className="mt-save" disabled={!changed || state === "saving"} onClick={save}>
              {state === "saving" ? txt("Guardando…") : state === "saved" && !changed ? txt("Guardado") : txt("Guardar")}
            </button>
          </footer>
          {state === "error" && <p role="alert">{txt("No se ha podido guardar. Inténtalo de nuevo.")}</p>}
        </aside>
      </div>
    </div>
  );
}
