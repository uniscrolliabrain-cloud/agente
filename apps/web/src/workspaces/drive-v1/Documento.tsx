// DOCUMENTO_V1 - escribir como en un procesador de textos, con la IA dentro. Se guarda solo.
import { useCallback, useEffect, useRef, useState } from "react";
import { txt } from "../../i18n";
import { EditorContent, useEditor, useEditorState, type JSONContent } from "@tiptap/react";
import { Bold, Check, FileType2, History, ImageIcon, Italic, Link2, List, ListOrdered, MessageSquare, MoreVertical, Paperclip, Pencil, Quote, Redo2, RotateCcw, Share2, Table2, Underline, Undo2 } from "lucide-react";
import { ApiError } from "../../api/client";
import { askDoc, changeItem, commentDoc, docToPdf, docVersion, docVersions, oldVersion, openDoc, saveDoc, solveComment, type DocComment, type DocVersion, type DriveItem } from "../../api/espacio";
import { lightPhoto } from "../../lib/foto-ligera";
import { Cabecera, Hoja, Pantalla, type Saving } from "../piel-v1/Piel";
import { Hecho, Pedir, said, useAsk } from "../piel-v1/Pedir";
import { Compartir, Elegir } from "./hojas";
import { Nombre } from "./Drive";
import { extensions, tidy, webLink } from "./editor";
import { dayOf } from "./modelo";

type Sheet = "menu" | "compartir" | "nombre" | "enlace" | "comentarios" | "versiones" | "usar" | "choque";
export default function Documento({ item, onBack, onOpen }: { item: DriveItem; onBack: () => void; onOpen: (n: DriveItem) => void }) {
  const [name, setName] = useState(item.name), [share, setShare] = useState(item.share), [state, setState] = useState<Saving>("guardado"), [ready, setReady] = useState(false), [bad, setBad] = useState(""), [note, setNote] = useState("");
  const [sheet, setSheet] = useState<Sheet | null>(null), [notes, setNotes] = useState<DocComment[]>([]), [old, setOld] = useState<DocVersion[] | null>(null), [use, setUse] = useState<DriveItem[]>([]), [before, setBefore] = useState<JSONContent | null>(null), [fresh, setFresh] = useState(false), [empty, setEmpty] = useState(true);
  const version = useRef(0), dirty = useRef(false), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), saving = useRef<Promise<void> | null>(null), clash = useRef(false), quiet = useRef(false), photo = useRef<HTMLInputElement>(null), ai = useAsk(), can = item.editar;
  const editor = useEditor({
    extensions: extensions(), editable: false, content: "", editorProps: { attributes: { "aria-label": txt("Documento"), role: "textbox", "aria-multiline": "true", spellcheck: "true", lang: "es" } },
    onUpdate: ({ editor: e }) => { setEmpty(e.isEmpty); if (quiet.current) return; dirty.current = true; setState("sin_guardar"); clearTimeout(timer.current); timer.current = setTimeout(() => void save.current(), 1200); },
  });
  const show = useCallback((doc: JSONContent) => { if (!editor) return; quiet.current = true; editor.commands.setContent(doc, { emitUpdate: true }); quiet.current = false; }, [editor]);
  const save = useRef<(ia?: boolean) => Promise<void>>(async () => undefined);
  save.current = async (ia = false) => {
    clearTimeout(timer.current); if (saving.current) await saving.current;
    if (!editor || editor.isDestroyed || !dirty.current || clash.current) return;
    dirty.current = false; setState("guardando");
    const job = saveDoc(item, version.current, tidy(editor.getJSON()), ia).then((r) => { version.current = r.versionDoc; if (!dirty.current) setState("guardado"); setBad(""); }, (e: unknown) => {
      dirty.current = true; setState("sin_guardar");
      if (e instanceof ApiError && e.status === 409) { clash.current = true; setSheet("choque"); return; }
      setBad(said(e)); if (!(e instanceof ApiError) || e.status >= 500) timer.current = setTimeout(() => void save.current(ia), 5000);
    });
    saving.current = job; await job; saving.current = null;
  };
  const read = useCallback(async (signal?: AbortSignal) => { const d = await openDoc(item, signal); version.current = d.versionDoc; dirty.current = false; clash.current = false; setNotes(d.comentarios); setName(d.name); show(d.doc); setState("guardado"); return d; }, [item, show]);
  useEffect(() => {
    if (!editor) return; const c = new AbortController();
    read(c.signal).then(() => { editor.setEditable(can, false); editor.commands.setTextSelection(editor.state.doc.content.size); setReady(true); }, (e) => { if (!c.signal.aborted) setBad(said(e)); });
    // Lo que cambian la IA desde el chat u otra persona aparece solo, si no estás a mitad de algo.
    const watch = setInterval(() => { if (document.hidden || dirty.current || saving.current || clash.current) return; docVersion(item, c.signal).then((v) => { setNotes(v.comentarios); if (v.versionDoc > version.current && !dirty.current && !saving.current) return read(c.signal).then(() => { setNote(txt("{autor} ha cambiado este documento.", { autor: v.autor })); setFresh(true); }); }).catch(() => undefined); }, 5000);
    const leave = () => { if (document.hidden) void save.current(); }; document.addEventListener("visibilitychange", leave);
    return () => { c.abort(); clearInterval(watch); document.removeEventListener("visibilitychange", leave); clearTimeout(timer.current); };
  }, [editor, item, read, can]);
  useEffect(() => { if (!fresh) return; const t = setTimeout(() => setFresh(false), 1500); return () => clearTimeout(t); }, [fresh]);
  const back = async () => { await save.current(); if (dirty.current && !clash.current) { setBad(txt("Todavía no se ha guardado. Comprueba la conexión.")); return; } onBack(); };

  const on = useEditorState({ editor, selector: ({ editor: e }) => e ? { b: e.isActive("bold"), i: e.isActive("italic"), u: e.isActive("underline"), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), q: e.isActive("blockquote"), a: e.isActive("link"), t: e.isActive("table"), h: ([1, 2, 3].find((level) => e.isActive("heading", { level })) ?? 0), undo: e.can().undo(), redo: e.can().redo(), sel: e.state.selection.empty ? "" : e.state.doc.textBetween(e.state.selection.from, e.state.selection.to, "\n", " ") } : null });
  const act = async (job: () => Promise<void>) => { setBad(""); try { await job(); } catch (e) { setBad(said(e)); setSheet(null); } };
  const ask = (pedido: string) => {
    if (!editor) return; setBad(""); setNote(""); setBefore(null);
    const { from, to, empty: none } = editor.state.selection, seleccion = none ? "" : editor.state.doc.textBetween(from, to, "\n", " ").trim();
    void ai.run(async (signal) => {
      editor.setEditable(false, false); // mientras escribe la IA, para no pisarse
      try {
        const was = editor.getJSON(), { contenido } = await askDoc(item, { pedido, doc: tidy(was), ...(seleccion ? { seleccion } : {}), ...(use.length ? { usar: use.map((n) => n.id) } : {}) }, signal);
        signal.throwIfAborted(); await save.current();
        // Una frase suelta entra dentro de su párrafo; si no, se partiría en dos.
        const only = contenido.length === 1 && contenido[0]!.type === "paragraph" && editor.state.selection.$from.sameParent(editor.state.selection.$to) ? contenido[0]!.content ?? [] : contenido;
        quiet.current = true; if (seleccion) editor.chain().insertContentAt({ from, to }, only).run(); else editor.commands.setContent({ type: "doc", content: contenido }, { emitUpdate: true }); quiet.current = false;
        setBefore(was); setFresh(true); setUse([]); dirty.current = true; await save.current(true);
      } finally { quiet.current = false; editor.setEditable(can, false); }
    }, setBad);
  };
  const undo = async () => { if (!editor || !before) return; show(before); dirty.current = true; setBefore(null); await save.current(true); };
  const btn = (label: string, icon: React.ReactNode, run: () => void, pressed?: boolean, off?: boolean) => <button type="button" aria-label={label} title={label} aria-pressed={pressed} disabled={off} onMouseDown={(e) => e.preventDefault()} onClick={run}>{icon}</button>;
  const cmd = () => editor!.chain().focus();
  return (
    <Pantalla className="es-root">
      <Cabecera title={name} saving={state} onBack={() => void back()} action={<button type="button" className="pz-round" aria-label={txt("Más opciones")} onClick={() => setSheet("menu")}><MoreVertical size={20} /></button>} />
      {can && ready && editor && on && <div className="es-tools" role="toolbar" aria-label={txt("Formato")}>
        <select aria-label={txt("Estilo")} value={on.h} onChange={(e) => { const level = Number(e.target.value); if (level) cmd().setHeading({ level: level as 1 | 2 | 3 }).run(); else cmd().setParagraph().run(); }}><option value={0}>{txt("Texto")}</option><option value={1}>{txt("Título")}</option><option value={2}>{txt("Apartado")}</option><option value={3}>{txt("Subapartado")}</option></select>
        {btn(txt("Negrita"), <Bold size={19} />, () => cmd().toggleBold().run(), on.b)}{btn(txt("Cursiva"), <Italic size={19} />, () => cmd().toggleItalic().run(), on.i)}{btn(txt("Subrayado"), <Underline size={19} />, () => cmd().toggleUnderline().run(), on.u)}
        {btn(txt("Lista"), <List size={20} />, () => cmd().toggleBulletList().run(), on.ul)}{btn(txt("Lista con números"), <ListOrdered size={20} />, () => cmd().toggleOrderedList().run(), on.ol)}{btn(txt("Cita"), <Quote size={18} />, () => cmd().toggleBlockquote().run(), on.q)}
        {btn(txt("Enlace"), <Link2 size={19} />, () => on.a ? cmd().extendMarkRange("link").unsetLink().run() : setSheet("enlace"), on.a)}{btn(txt("Foto"), <ImageIcon size={19} />, () => photo.current?.click())}{!on.t && btn(txt("Tabla"), <Table2 size={19} />, () => cmd().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())}
        {on.t && <>{btn(txt("Añadir fila"), txt("+ Fila"), () => cmd().addRowAfter().run())}{btn(txt("Añadir columna"), txt("+ Columna"), () => cmd().addColumnAfter().run())}{btn(txt("Quitar fila"), txt("− Fila"), () => cmd().deleteRow().run())}{btn(txt("Quitar columna"), txt("− Columna"), () => cmd().deleteColumn().run())}{btn(txt("Quitar tabla"), txt("Quitar tabla"), () => cmd().deleteTable().run())}</>}
        {btn(txt("Deshacer"), <Undo2 size={19} />, () => cmd().undo().run(), undefined, !on.undo)}{btn(txt("Rehacer"), <Redo2 size={19} />, () => cmd().redo().run(), undefined, !on.redo)}
      </div>}
      {(bad || note) && <div className="es-body" style={{ paddingTop: 12, paddingBottom: 0 }}><p className="pz-error" role={bad ? "alert" : "status"}>{bad || note}</p></div>}
      <div className="es-doc" data-new={fresh || undefined} hidden={!ready}>{empty && can && !ai.busy && <p className="pz-quiet" style={{ marginBottom: 8 }}>{txt("Escribe aquí, o dile a la IA qué quieres.")}</p>}<EditorContent editor={editor} /></div>
      {!ready && !bad && <div className="pz-empty">{txt("Abriendo…")}</div>}
      <input ref={photo} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void act(async () => { cmd().setImage({ src: await lightPhoto(f) }).run(); }); }} />
      {can && ready && <Pedir hint={on?.sel ? txt("Qué hago con lo marcado") : txt("Pídele a la IA que escriba o cambie")} busy={ai.busy} onAsk={ask} onStop={ai.stop} chips={use.length ? [txt("Haz un resumen de esto"), txt("Escribe una propuesta con esto")] : on?.sel ? [txt("Mejóralo"), txt("Más corto"), txt("Más formal"), txt("Tradúcelo al inglés")] : empty ? [txt("Escribe una propuesta comercial"), txt("Un acta de reunión"), txt("Un contrato sencillo")] : [txt("Corrige las faltas"), txt("Hazlo más corto"), txt("Añade un resumen al principio")]}>
        {use.length ? <Hecho actions={<button type="button" className="pz-second" onClick={() => setUse([])}>{txt("Quitar")}</button>}>{txt("La IA leerá:")}{" "}{use.map((n) => n.name).join(", ")}</Hecho> : before && <Hecho actions={<><button type="button" className="pz-main" onClick={() => setBefore(null)}><Check size={18} /> {" "}{txt("Vale")}</button><button type="button" className="pz-second" onClick={() => void undo()}><RotateCcw size={16} /> {" "}{txt("Deshacer")}</button></>}>{txt("Listo. Ya está en el documento.")}</Hecho>}
      </Pedir>}

      {sheet === "menu" && <Hoja title={name} onClose={() => setSheet(null)}><div className="es-menu">
        <button type="button" onClick={() => setSheet("comentarios")}><MessageSquare size={20} />{txt("Comentarios")}{notes.some((n) => !n.done) ? ` (${notes.filter((n) => !n.done).length})` : ""}</button>
        <button type="button" onClick={() => void act(async () => { await save.current(); onOpen(await docToPdf(item)); })}><FileType2 size={20} />{txt("Guardar como PDF")}</button>
        {can && <button type="button" onClick={() => setSheet("usar")}><Paperclip size={20} />{txt("Escribir a partir de un archivo")}</button>}
        {can && <button type="button" onClick={() => { setSheet("versiones"); setOld(null); void act(async () => setOld((await docVersions(item)).items)); }}><History size={20} />{txt("Versiones anteriores")}</button>}
        {item.mio && <><button type="button" onClick={() => setSheet("compartir")}><Share2 size={20} />{txt("Compartir")}</button><button type="button" onClick={() => setSheet("nombre")}><Pencil size={20} />{txt("Cambiar el nombre")}</button></>}
      </div></Hoja>}
      {sheet === "compartir" && <Compartir item={{ ...item, ...(share ? { share } : {}) }} onClose={() => setSheet(null)} onDone={(n) => { setShare(n.share); setSheet(null); }} />}
      {sheet === "nombre" && <Nombre title={txt("Cambiar el nombre")} start={name} action="Guardar" busy={false} onClose={() => setSheet(null)} onDone={(v) => void act(async () => { setName((await changeItem(item.id, { nombre: v })).name); setSheet(null); })} />}
      {sheet === "enlace" && <Enlace onClose={() => setSheet(null)} onDone={(href, text) => { setSheet(null); if (editor?.state.selection.empty) cmd().insertContent({ type: "text", text: text || href, marks: [{ type: "link", attrs: { href } }] }).run(); else cmd().setLink({ href }).run(); }} />}
      {sheet === "usar" && <Elegir title={txt("¿Qué archivo leo?")} action="" accept={(n) => n.kind !== "carpeta" && n.id !== item.id && !/^(?:image|video|audio)\//.test(n.mime)} onClose={() => setSheet(null)} onPick={(n) => { setUse(n); setSheet(null); }} />}
      {sheet === "versiones" && <Hoja title={txt("Versiones anteriores")} onClose={() => setSheet(null)}><div className="pz-list">{old?.map((v) => <button key={v.id} type="button" onClick={() => void act(async () => { const { doc } = await oldVersion(item, v.id); setBefore(editor!.getJSON()); show(doc); dirty.current = true; setSheet(null); setFresh(true); await save.current(true); })}><History size={20} aria-hidden="true" /><span><b>{dayOf(v.at)} · {v.autor}</b><small>{v.texto.replace(/[#*|_]/g, "").trim() || txt("Sin texto")}</small></span></button>)}</div>{!old ? <p className="pz-quiet">{txt("Buscando…")}</p> : !old.length ? <p className="pz-quiet">{txt("Todavía no hay ninguna.")}</p> : <p className="pz-quiet">{txt("Toca una para volver a ella. La de ahora también se guarda.")}</p>}</Hoja>}
      {sheet === "comentarios" && <Comentarios item={item} quote={on?.sel.slice(0, 300) ?? ""} notes={notes} onChange={setNotes} onClose={() => setSheet(null)} />}
      {sheet === "choque" && <Hoja title={txt("Ha cambiado en otro sitio")} onClose={() => setSheet(null)}><p className="pz-quiet">{txt("Alguien ha guardado este documento mientras escribías. ¿Con cuál te quedas? La otra queda en «Versiones anteriores».")}</p><div className="pz-wrap"><button type="button" className="pz-main" onClick={() => void act(async () => { version.current = (await docVersion(item)).versionDoc; clash.current = false; dirty.current = true; setSheet(null); await save.current(true); })}>{txt("Con la mía")}</button><button type="button" className="pz-second" onClick={() => void act(async () => { const mine = tidy(editor!.getJSON()); const other = await openDoc(item); version.current = (await saveDoc(item, other.versionDoc, mine, true)).versionDoc; version.current = (await saveDoc(item, version.current, other.doc, true)).versionDoc; await read(); setSheet(null); })}>{txt("Con la otra")}</button></div></Hoja>}
    </Pantalla>
  );
}
function Enlace({ onClose, onDone }: { onClose: () => void; onDone: (href: string, text: string) => void }) {
  const [text, setText] = useState(""), href = webLink(text);
  return <Hoja title={txt("Enlace")} onClose={onClose}><form style={{ display: "contents" }} onSubmit={(e) => { e.preventDefault(); if (href) onDone(href, text.trim()); }}><label className="pz-field"><span>{txt("Página web o correo")}</span><input autoFocus inputMode="url" autoCapitalize="none" value={text} onChange={(e) => setText(e.target.value)} placeholder={txt("ejemplo.com")} /></label><button type="submit" className="pz-main" disabled={!href}>{txt("Poner enlace")}</button></form></Hoja>;
}
function Comentarios({ item, quote, notes, onChange, onClose }: { item: DriveItem; quote: string; notes: DocComment[]; onChange: (n: DocComment[]) => void; onClose: () => void }) {
  const [text, setText] = useState(""), [bad, setBad] = useState(""), [busy, setBusy] = useState(false);
  const run = async (job: () => Promise<{ comentarios: DocComment[] }>) => { setBusy(true); setBad(""); try { onChange((await job()).comentarios); setText(""); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  return (
    <Hoja title={txt("Comentarios")} onClose={onClose}>
      <div>{notes.map((n) => <article className="es-note" key={n.id} data-done={n.done || undefined}><small className="pz-quiet">{n.name} · {dayOf(n.at)}</small>{n.quote && <q>{n.quote}</q>}<p>{n.text}</p><div><button type="button" className="pz-second" disabled={busy} onClick={() => void run(() => solveComment(item, n.id, !n.done))}>{n.done ? txt("Volver a abrir") : txt("Resuelto")}</button></div></article>)}{!notes.length && <p className="pz-quiet">{txt("Todavía no hay ninguno. Marca un trozo de texto antes de abrir esto para comentarlo.")}</p>}</div>
      <label className="pz-field"><span>{quote ? txt("Sobre «{texto}»", { texto: quote.length > 60 ? `${quote.slice(0, 60)}…` : quote }) : txt("Comentario nuevo")}</span><textarea rows={2} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} /></label>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      <button type="button" className="pz-main" disabled={busy || !text.trim()} onClick={() => void run(() => commentDoc(item, text.trim(), quote))}>{txt("Comentar")}</button>
    </Hoja>
  );
}
