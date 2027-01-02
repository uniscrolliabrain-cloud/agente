// PERFIL_V1 - la página de cada persona y el muro de la empresa. Solo se ve dentro de ella.
import { useCallback, useEffect, useRef, useState } from "react";
import { txt } from "../../i18n";
import { Camera, Heart, ImageIcon, MapPin, MessageCircle, Pencil, Phone, Trash2, X } from "lucide-react";
import { commentPost, draftPost, editProfile, likePost, myProfile, people, publishPost, readProfile, removeComment, removePost, wall, type PersonCard, type Profile, type WallPost } from "../../api/espacio";
import { useAppBridge } from "../../lib/app-bridge";
import { lightPhoto } from "../../lib/foto-ligera";
import { dayOf } from "../drive-v1/modelo";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import { Hecho, Pedir, said, useAsk } from "../piel-v1/Pedir";
import Acciones from "../piel-v1/Acciones";
import { deDireccion } from "../piel-v1/envio";
import Cuenta from "./Cuenta";
import Memoria from "./Memoria";
import "../piel-v1/espacio.css";

type Tab = "muro" | "yo" | "memoria" | "equipo" | "cuenta";
const TABS: [Tab, string][] = [["yo", "Mi perfil"], ["muro", "Muro"], ["memoria", "Memoria"], ["equipo", txt("Personas")], ["cuenta", "Mi cuenta"]];
export function Cara({ person, size = 44 }: { person: { nombre: string; foto: string | null }; size?: number }) { return <span className="es-photo" style={{ width: size, height: size, fontSize: size * .4 }} aria-hidden="true">{person.foto ? <img src={person.foto} alt="" /> : (person.nombre.trim()[0] ?? "·").toUpperCase()}</span>; }

export default function Perfil() {
  const bridge = useAppBridge(), [tab, setTab] = useState<Tab>(() => { const cuenta = sessionStorage.getItem("agntia_perfil") === "cuenta"; sessionStorage.removeItem("agntia_perfil"); return cuenta ? "cuenta" : "yo"; }), [other, setOther] = useState<string | null>(null);
  // Desde Ajustes se llega directo a la cuenta, también si esta pantalla ya estaba abierta.
  useEffect(() => { const go = () => { sessionStorage.removeItem("agntia_perfil"); setOther(null); setTab("cuenta"); }; window.addEventListener("agntia:cuenta", go); return () => window.removeEventListener("agntia:cuenta", go); }, []);
  return (
    <Pantalla className="es-root">
      <Cabecera title={other ? txt("Perfil") : TABS.find(([k]) => k === tab)![1]} star onBack={() => other ? setOther(null) : bridge?.go("today")} action={null} />
      {!other && <Abajo><nav className="es-tabs" aria-label={txt("Partes de tu perfil")}>{TABS.map(([k, label]) => <button key={k} type="button" aria-current={k === tab ? "page" : undefined} onClick={() => setTab(k)}>{label}</button>)}</nav></Abajo>}
      {other ? <Pagina key={other} id={other} onPerson={setOther} /> : tab === "muro" ? <Muro write onPerson={setOther} /> : tab === "yo" ? <Pagina onPerson={setOther} /> : tab === "memoria" ? <Memoria /> : tab === "equipo" ? <Personas onPerson={setOther} /> : <div className="es-body"><Cuenta /></div>}
    </Pantalla>
  );
}
function Personas({ onPerson }: { onPerson: (id: string) => void }) {
  const [items, setItems] = useState<PersonCard[] | null>(null), [bad, setBad] = useState("");
  useEffect(() => { const c = new AbortController(); people(c.signal).then((p) => setItems(p.items), (e) => { if (!c.signal.aborted) setBad(said(e)); }); return () => c.abort(); }, []);
  return <div className="es-body">{bad && <p className="pz-error" role="alert">{bad}</p>}<div className="pz-list">{items?.map((p) => <button key={p.id} type="button" onClick={() => onPerson(p.id)}><Cara person={p} /><span><b>{p.nombre}</b><small>{p.titular || txt("Sin presentación")}</small></span></button>)}</div></div>;
}
function Pagina({ id, onPerson }: { id?: string; onPerson: (id: string) => void }) {
  const [p, setP] = useState<Profile | null>(null), [bad, setBad] = useState(""), [edit, setEdit] = useState(false), pick = useRef<HTMLInputElement>(null), which = useRef<"foto" | "portada">("foto");
  useEffect(() => { const c = new AbortController(); (id ? readProfile(id, c.signal) : myProfile(c.signal)).then(setP, (e) => { if (!c.signal.aborted) setBad(said(e)); }); return () => c.abort(); }, [id]);
  const photo = async (f: File) => { setBad(""); try { setP(await editProfile({ [which.current]: await lightPhoto(f, which.current === "foto" ? 480 : 1400, 500_000) })); } catch (e) { setBad(said(e)); } };
  const choose = (k: "foto" | "portada") => { which.current = k; pick.current?.click(); };
  if (!p) return <div className="pz-empty">{bad || txt("Abriendo…")}</div>;
  return (
    <>
      <div className="es-cover">{p.portada && <img src={p.portada} alt="" />}</div>
      <section className="es-me" aria-label={txt("Perfil de {nombre}", { nombre: p.nombre })}>
        <Cara person={p} size={92} />
        <h2>{p.nombre}</h2>{p.titular && <p>{p.titular}</p>}
        <div className="es-facts">{p.direccion && <span>{p.direccion}</span>}{p.ciudad && <span><MapPin size={14} /> {p.ciudad}</span>}{p.telefono && <a href={`tel:${p.telefono.replace(/[^\d+]/g, "")}`}><Phone size={14} /> {p.telefono}</a>}{p.web && <a href={p.web} target="_blank" rel="noopener noreferrer">{p.web.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>}</div>
        {p.sobre && <p>{p.sobre}</p>}
        {p.mio && <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => setEdit(true)}><Pencil size={16} /> {" "}{txt("Editar")}</button><button type="button" className="pz-second" onClick={() => choose("foto")}><Camera size={16} /> {" "}{txt("Foto")}</button><button type="button" className="pz-second" onClick={() => choose("portada")}><ImageIcon size={16} /> {" "}{txt("Portada")}</button></div>}
        {bad && <p className="pz-error" role="alert">{bad}</p>}
      </section>
      <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void photo(f); }} />
      <Muro of={p.id} write={p.mio} {...(p.mio ? { onEditar: () => setEdit(true) } : {})} onPerson={(x) => { if (x !== p.id) onPerson(x); }} />
      {edit && <Editar p={p} onClose={() => setEdit(false)} onDone={(n) => { setP(n); setEdit(false); }} />}
    </>
  );
}
function Editar({ p, onClose, onDone }: { p: Profile; onClose: () => void; onDone: (p: Profile) => void }) {
  const [v, setV] = useState({ titular: p.titular, sobre: p.sobre, telefono: p.telefono, ciudad: p.ciudad, web: p.web }), [bad, setBad] = useState(""), [busy, setBusy] = useState(false);
  const save = async () => { setBusy(true); setBad(""); try { const web = v.web.trim(); onDone(await editProfile({ ...v, web: web && !/^https?:\/\//i.test(web) ? `https://${web}` : web })); } catch (e) { setBad(said(e)); setBusy(false); } };
  const field = (k: "titular" | "telefono" | "ciudad" | "web", label: string, max: number, mode?: "tel" | "url") => <label className="pz-field"><span>{label}</span><input value={v[k]} maxLength={max} inputMode={mode} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></label>;
  return <Hoja title={txt("Tu perfil")} onClose={onClose}>{field("titular", txt("A qué te dedicas"), 120)}<label className="pz-field"><span>{txt("Sobre ti")}</span><textarea rows={4} maxLength={3000} value={v.sobre} onChange={(e) => setV({ ...v, sobre: e.target.value })} /></label>{field("telefono", txt("Teléfono"), 40, "tel")}{field("ciudad", txt("Ciudad"), 80)}{field("web", txt("Página web"), 300, "url")}{bad && <p className="pz-error" role="alert">{bad}</p>}<button type="button" className="pz-main" disabled={busy} onClick={() => void save()}>{txt("Guardar")}</button></Hoja>;
}
function Muro({ of, write, onPerson, onEditar }: { of?: string; write: boolean; onPerson: (id: string) => void; onEditar?: () => void }) {
  const caja = useRef<HTMLTextAreaElement>(null);
  const [items, setItems] = useState<WallPost[] | null>(null), [next, setNext] = useState<string | null>(null), [bad, setBad] = useState(""), [text, setText] = useState(""), [photo, setPhoto] = useState(""), [busy, setBusy] = useState(false), [was, setWas] = useState<string | null>(null), [gone, setGone] = useState<string | null>(null), id = useRef(crypto.randomUUID()), pick = useRef<HTMLInputElement>(null), ai = useAsk();
  const load = useCallback(async (antes?: string, signal?: AbortSignal) => { const r = await wall({ de: of, antes }, signal); setItems((old) => antes ? [...old ?? [], ...r.items] : r.items); setNext(r.siguiente); }, [of]);
  useEffect(() => { const c = new AbortController(); load(undefined, c.signal).catch((e) => { if (!c.signal.aborted) setBad(said(e)); }); return () => c.abort(); }, [load]);
  const run = async (job: () => Promise<unknown>) => { setBusy(true); setBad(""); try { await job(); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  const put = (p: WallPost) => setItems((all) => all?.map((x) => x.id === p.id ? p : x) ?? null);
  const publish = () => run(async () => { const p = await publishPost({ id: id.current, texto: text.trim(), ...(photo ? { foto: photo } : {}) }); id.current = crypto.randomUUID(); setItems((all) => [p, ...(all ?? []).filter((x) => x.id !== p.id)]); setText(""); setPhoto(""); setWas(null); });
  return (
    <>
      <div className="es-body">
        {write && <div className="es-write"><textarea ref={caja} value={text} maxLength={5000} onChange={(e) => setText(e.target.value)} placeholder={txt("¿Qué quieres contar al equipo?")} aria-label={txt("Publicación nueva")} />{photo && <img src={photo} alt={txt("Foto elegida")} />}<div className="pz-wrap" style={{ justifyContent: "space-between" }}>{photo ? <button type="button" className="pz-second" onClick={() => setPhoto("")}><X size={16} /> {" "}{txt("Quitar foto")}</button> : <button type="button" className="pz-second" onClick={() => pick.current?.click()}><ImageIcon size={17} /> {" "}{txt("Foto")}</button>}<button type="button" className="pz-main" disabled={busy || (!text.trim() && !photo)} onClick={() => void publish()}>{txt("Publicar")}</button></div></div>}
        <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void run(async () => setPhoto(await lightPhoto(f, 1600, 1_000_000))); }} />
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        {items?.map((p) => <Publicacion key={p.id} p={p} onPerson={onPerson} onChange={put} onBad={setBad} onRemove={() => setGone(p.id)} />)}
        {items && !items.length && <div className="pz-empty">{write ? txt("Todavía no hay nada. Estrénalo tú.") : txt("Todavía no ha publicado nada.")}</div>}
        {next && <div className="pz-wrap" style={{ paddingTop: 16 }}><button type="button" className="pz-second" disabled={busy} onClick={() => void run(() => load(next))}>{txt("Ver más")}</button></div>}
      </div>
      {write && <Pedir hint={txt("Dile a la IA qué quieres contar")} busy={ai.busy} onStop={ai.stop} onAsk={(q) => { setBad(""); void ai.run(async (signal) => { const before = text, r = await draftPost(q, before, signal); setWas(before); setText(r.texto); }, setBad); }}>{was !== null && <Hecho actions={<><button type="button" className="pz-second" onClick={() => setWas(null)}>{txt("Vale")}</button><button type="button" className="pz-second" onClick={() => { setText(was); setWas(null); }}>{txt("Deshacer")}</button></>}>{txt("Te lo he dejado escrito arriba. Se publica cuando toques «Publicar».")}</Hecho>}</Pedir>}
      {items && <Acciones nombre={of ? txt("tu muro") : txt("el muro")} {...(write ? { crear: { dice: txt("Publicar algo"), haz: () => { caja.current?.scrollIntoView({ block: "center" }); caja.current?.focus({ preventScroll: true }); } } } : {})} editarYa={onEditar}
        cosas={items.map((p) => ({ id: p.id, nombre: p.texto || txt("Una foto"), detalle: `${p.autor.nombre} · ${dayOf(p.at)}` }))} {...(write ? { borrar: { vale: (id: string) => Boolean(items.find((p) => p.id === id)?.mio), aviso: () => txt("Se borra para todos y no se puede recuperar."), haz: async (id: string) => { await removePost(id); setItems((all) => all?.filter((x) => x.id !== id) ?? null); } } } : {})}
        enviar={(id) => { const p = items.find((x) => x.id === id)!; return { titulo: txt("Publicación de {autor}", { autor: p.autor.nombre }), texto: p.texto, ...(p.foto ? { mime: "image/jpeg", archivo: deDireccion(p.foto, "publicacion.jpg", "image/jpeg") } : {}) }; }} />}
      {gone && <Hoja title={txt("¿Borrar esta publicación?")} onClose={() => setGone(null)}><p className="pz-quiet">{txt("Se borra para todos y no se puede recuperar.")}</p><div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => void run(async () => { await removePost(gone); setItems((all) => all?.filter((x) => x.id !== gone) ?? null); setGone(null); })}>{txt("Borrar")}</button><button type="button" className="pz-second" onClick={() => setGone(null)}>{txt("No, dejarla")}</button></div></Hoja>}
    </>
  );
}
function Publicacion({ p, onPerson, onChange, onBad, onRemove }: { p: WallPost; onPerson: (id: string) => void; onChange: (p: WallPost) => void; onBad: (m: string) => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false), [text, setText] = useState(""), [busy, setBusy] = useState(false);
  const run = async (job: () => Promise<WallPost>) => { setBusy(true); onBad(""); try { onChange(await job()); return true; } catch (e) { onBad(said(e)); return false; } finally { setBusy(false); } };
  return (
    <article className="es-post">
      <header><button type="button" onClick={() => onPerson(p.autor.id)}><Cara person={p.autor} /><span><b>{p.autor.nombre}</b><small>{dayOf(p.at)}</small></span></button>{p.mio && <button type="button" className="es-more" aria-label={txt("Borrar la publicación")} onClick={onRemove}><Trash2 size={18} /></button>}</header>
      {p.texto && <p>{p.texto}</p>}{p.foto && <img src={p.foto} alt="" loading="lazy" />}
      <footer><button type="button" aria-pressed={p.meGusta} disabled={busy} onClick={() => void run(() => likePost(p.id, !p.meGusta))}><Heart size={19} fill={p.meGusta ? "currentColor" : "none"} /> {p.gusta || txt("Me gusta")}</button><button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><MessageCircle size={19} /> {p.comentarios.length || txt("Comentar")}</button></footer>
      {open && <>{p.comentarios.map((c) => <div className="es-said" key={c.id}><Cara person={c.autor} size={34} /><div><b>{c.autor.nombre}</b> <small>{dayOf(c.at)}</small><br />{c.texto}</div>{(c.mio || p.mio) && <button type="button" className="es-more" aria-label={txt("Borrar el comentario")} disabled={busy} onClick={() => void run(() => removeComment(p.id, c.id))}><X size={17} /></button>}</div>)}
        <form className="es-reply" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !busy) void run(() => commentPost(p.id, text.trim())).then((ok) => { if (ok) setText(""); }); }}><input value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} placeholder={txt("Escribe un comentario")} aria-label={txt("Comentario")} /><button type="submit" className="pz-second" disabled={busy || !text.trim()}>{txt("Enviar")}</button></form></>}
    </article>
  );
}
