// ESTUDIO_V1 - el panel del Estudio: menú, mesa de trabajo, mediateca y cola. Mismo marco que el terminal y el vídeo.
import { txt, local, txtDato } from "../../../i18n";
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type PointerEvent as Toque } from "react";
import { AudioLines, Box, Check, CircleAlert, Clapperboard, Clock, Compass, Download, Film, Image, LayoutGrid, LibraryBig, ClipboardList, ListChecks, LoaderCircle, Music, Network, Palette, PanelsTopLeft, PersonStanding, Redo2, ScrollText, Sparkles, SquareTerminal, StickyNote, Trash2, Undo2, X } from "lucide-react";
import { HERRAMIENTAS } from "./nombres";
import { type Capacidades, type HerramientaId, type Medio, type Trabajo } from "../../../../../../packages/domain/src/estudio/tipos";
import { HIDE_BELOW, MIN_PANEL, ownTouches, panelHeight } from "../adapters/terminal-touch";
import { baja, borraMedio, cambiaMedio, guardaEnMovil, para } from "./api";
import { Campo, LICENCIAS, Mini, Subir, type Mesa } from "./piezas";
import type { EstudioVivo } from "./useEstudio";
import "../styles/code-terminal.css";
import "../styles/code-video.css";
import "../styles/code-estudio.css";

const Control = lazy(() => import("./Control"));
const MESAS = {
  navegador: lazy(() => import("./mesas/Navegador")), motion: lazy(() => import("./mesas/Motion")), escena: lazy(() => import("./mesas/Escena")), personaje: lazy(() => import("./mesas/Personaje")), imagen: lazy(() => import("./mesas/Imagen")), musica: lazy(() => import("./mesas/Musica")),
  web: lazy(() => import("./mesas/Web")), guion: lazy(() => import("./mesas/Guion")), pizarra: lazy(() => import("./mesas/Pizarra")), sonido: lazy(() => import("./mesas/Sonido")), marca: lazy(() => import("./mesas/Marca")), nodos: lazy(() => import("./mesas/Nodos")),
} as unknown as Record<HerramientaId, ComponentType<Mesa<HerramientaId> & { aVideo?: (id: string) => void }>>;
const ICONOS: Record<HerramientaId, typeof Box> = { navegador: Compass, motion: Sparkles, escena: Box, personaje: PersonStanding, imagen: Image, musica: Music, web: PanelsTopLeft, guion: ScrollText, pizarra: StickyNote, sonido: AudioLines, marca: Palette, nodos: Network };
const falta = (h: HerramientaId, p: Capacidades) => h === "navegador" && !p.navegador;
const ORIGEN = { persona: txt("tú"), ia: "Agntia Code" };

function Cola({ e }: { e: EstudioVivo }) {
  const lista = e.vista?.trabajos ?? [], [ver, setVer] = useState<string | null>(null);
  if (!lista.length) return <p className="agest-nota">{txt("No hay trabajos. Aquí verás lo que exportas y cuánto tarda.")}</p>;
  const baja1 = (t: Trabajo) => { const m = e.vista?.medios.find((x) => x.id === t.medio); if (m) void baja(m.id).then((b) => guardaEnMovil(b, m.nombre), e.falla); };
  return <ul className="agest-lista">{lista.map((t) => <li key={t.id}><button type="button" className="agest-fila" aria-expanded={ver === t.id} onClick={() => setVer(ver === t.id ? null : t.id)}>
    {t.estado === "marcha" ? <LoaderCircle size={18} className="agvid-spin"/> : t.estado === "hecho" ? <Check size={18}/> : t.estado === "fallido" ? <CircleAlert size={18}/> : <Clock size={18}/>}
    <span><b>{t.titulo}</b><small>{{ espera: txt("En espera"), marcha: txt("En marcha"), hecho: txt("Hecho"), fallido: txt("Ha fallado") }[t.estado]}{t.ms !== null && ` · ${(t.ms / 1000).toFixed(1)} s`}{t.memoriaMb ? (" " + txt("· {memoriamb} MB de memoria", { memoriamb: t.memoriaMb })) : ""}</small>{t.error && <small data-mal>{t.error}</small>}</span></button>
    {(t.estado === "marcha" || t.estado === "espera") && <button type="button" onClick={() => void para(t.id).then(() => e.mira(), e.falla)}>{txt("Parar")}</button>}
    {t.medio && <button type="button" aria-label={txt("Descargar {titulo}", { titulo: t.titulo })} onClick={() => baja1(t)}><Download size={18}/></button>}
    {ver === t.id && <pre>{t.registro.join("\n") || txt("Sin registro todavía.")}{("\n" + txt("Pedido por {quien}, {tolocalestring}", { quien: ORIGEN[t.quien], tolocalestring: new Date(t.creado).toLocaleString(local()) }))}</pre>}</li>)}</ul>;
}
function Ver({ m, e }: { m: Medio; e: EstudioVivo }) {
  const [url, setUrl] = useState(""); useEffect(() => { let hecha = "", fin = false; void baja(m.id).then((b) => { if (!fin) setUrl(hecha = URL.createObjectURL(b)); }, () => undefined); return () => { fin = true; if (hecha) URL.revokeObjectURL(hecha); }; }, [m.id]);
  const borra = () => { if (window.confirm(txt("¿Borrar «{nombre}» de la mediateca? No se puede deshacer.", { nombre: m.nombre }))) void borraMedio(m.id).then(() => e.mira(), e.falla); };
  return <div className="agest-detalle">{url && m.tipo === "imagen" && <img src={url} alt={m.nombre}/>}{url && m.tipo === "video" && <video src={url} controls playsInline/>}{url && m.tipo === "sonido" && <audio src={url} controls/>}
    <Campo que={txt("Nombre")} valor={m.nombre} largo={100} guarda={(v) => { if (v.trim()) void cambiaMedio(m.id, { nombre: v.trim() }).then(() => e.mira(), e.falla); }}/><Campo que={txt("De dónde sale")} valor={m.origen} largo={300} guarda={(origen) => void cambiaMedio(m.id, { origen }).then(() => e.mira(), e.falla)}/>
    <label className="agest-campo"><span>{txt("Licencia")}</span><select value={m.licencia} onChange={(x) => void cambiaMedio(m.id, { licencia: x.target.value }).then(() => e.mira(), e.falla)}>{[...new Set([m.licencia, ...LICENCIAS])].map((l) => <option key={l} value={l}>{txtDato(l)}</option>)}</select></label>
    <p className="agest-nota">{new Date(m.fecha).toLocaleString(local())}{" "}{txt("· lo guardó")}{" "}{ORIGEN[m.quien]} · {(m.bytes / 1_048_576).toFixed(1)}{" "}{txt("MB")}<br/>{m.usos?.length ? txt("Se usa en {join}", { join: m.usos.map((u) => u.nombre).join(", ") }) : txt("Ahora no se usa en ningún proyecto")}</p>
    <div className="agest-botones"><button type="button" data-main onClick={() => void baja(m.id).then((b) => guardaEnMovil(b, m.nombre), e.falla)}><Download size={16}/>{txt("Descargar")}</button><button type="button" disabled={Boolean(m.usos?.length)} onClick={borra}><Trash2 size={16}/>{txt("Borrar")}</button></div></div>;
}
function Mediateca({ e }: { e: EstudioVivo }) {
  const [tipo, setTipo] = useState<Medio["tipo"] | "todo">("todo"), [ver, setVer] = useState<string | null>(null), lista = (e.vista?.medios ?? []).filter((m) => tipo === "todo" || m.tipo === tipo);
  return <><Subir e={e} listo={(m) => setVer(m.id)}/><div className="agest-opciones" role="group" aria-label={txt("Qué ver")}>{([["todo", txt("Todo")], ["imagen", txt("Fotos")], ["video", txt("Vídeos")], ["sonido", txt("Sonidos")], ["modelo", "3D"], ["pagina", txt("Webs")]] as const).map(([k, t]) => <button key={k} type="button" aria-pressed={tipo === k} onClick={() => setTipo(k)}>{t}</button>)}</div>
    {lista.length ? <ul className="agest-lista">{lista.map((m) => <li key={m.id}><button type="button" className="agest-fila" aria-expanded={ver === m.id} onClick={() => setVer(ver === m.id ? null : m.id)}><Mini m={m}/><span><b>{m.nombre}</b><small>{txtDato(m.licencia)} · {m.usos?.length ? txt("se usa en {length}", { length: m.usos.length }) : txt("sin usar")}</small></span></button>{ver === m.id && <Ver m={m} e={e}/>}</li>)}</ul> : <p className="agest-nota">{txt("Aquí se guarda todo lo que subes y lo que haces, con su licencia.")}</p>}</>;
}

export default function EstudioPanel({ e, available, composer, onVideo, onTerminal, onEscribe }: { e: EstudioVivo; available: number; composer: number; onVideo?: (proyecto?: string) => void; onTerminal?: () => void; onEscribe?: (texto: string) => void }) {
  const [drag, setDrag] = useState<number | null>(null), [hoja, setHoja] = useState<"mediateca" | "cola" | "control" | null>(null), agarre = useRef<{ y: number; alto: number } | null>(null), tira = useRef<HTMLDivElement>(null);
  useEffect(() => tira.current ? ownTouches(tira.current) : undefined, []); useEffect(() => setHoja(null), [e.id]);
  const alto = drag ?? panelHeight(e.ratio, available, composer), tope = available - composer - 64, cabe = (v: number) => Math.min(tope, v);
  const suelta = (v: number) => { setDrag(null); if (v < HIDE_BELOW) e.esconde(); else e.estira(Math.max(MIN_PANEL, v) / available); };
  const sube = (ev: Toque) => { const de = agarre.current; agarre.current = null; if (de) suelta(cabe(de.alto + de.y - ev.clientY)); };
  const v = e.vista!, p = e.proyecto, Banco = p ? MESAS[p.herramienta] : null, vivos = v.trabajos.filter((t) => t.estado === "marcha" || t.estado === "espera"), hermanos = p ? v.proyectos.filter((x) => x.herramienta === p.herramienta) : [], ultimo = v.actividad.at(-1), hace = ultimo && ultimo.quien === "ia" && Date.now() - Date.parse(ultimo.fecha) < 6000 ? ultimo.texto : "";
  const elige = (x: string) => { if (x === "nuevo") e.abreHerramienta(p!.herramienta, true); else if (x === "nombre") { const n = window.prompt(txt("Nombre del proyecto"), p!.nombre)?.trim(); if (n) void e.renombra(n.slice(0, 100)); } else if (x === "borrar") { if (window.confirm(txt("¿Borrar «{nombre}» y sus versiones? Los archivos de la mediateca se quedan.", { nombre: p!.nombre }))) void e.borra(); } else e.elige(x); };
  return <section className="agterm agvid agest" aria-label={txt("Estudio")} style={{ height: alto }} data-dragging={drag !== null || undefined}>
    <div ref={tira} className="agterm-grip" role="separator" aria-orientation="horizontal" aria-label={txt("Cambiar el tamaño del Estudio")} tabIndex={0} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(alto / Math.max(1, available) * 100)}
      onPointerDown={(ev) => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); agarre.current = { y: ev.clientY, alto }; }} onPointerMove={(ev) => { if (agarre.current) setDrag(Math.max(40, cabe(agarre.current.alto + agarre.current.y - ev.clientY))); }} onPointerUp={sube} onPointerCancel={() => { agarre.current = null; setDrag(null); }}
      onKeyDown={(ev) => { const paso = { ArrowUp: 40, ArrowDown: -40 }[ev.key]; if (paso) { ev.preventDefault(); suelta(cabe(alto + paso)); } }}><i/></div>
    <div className="agterm-title">{p ? <select aria-label={txt("Proyecto")} value={p.id} onChange={(x) => elige(x.target.value)}>{hermanos.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}{!hermanos.length && <option value={p.id}>{p.nombre}</option>}<option value="nuevo">{txt("+ Nuevo")}</option><option value="nombre">{txt("Cambiar nombre")}</option><option value="borrar">{txt("Borrar este")}</option></select> : <span>{txt("Estudio")}</span>}
      {p && <><button type="button" className="agest-icono" aria-label={txt("Deshacer")} disabled={!p.puede.deshacer || e.ocupado} onClick={() => void e.deshacer()}><Undo2 size={18}/></button><button type="button" className="agest-icono" aria-label={txt("Rehacer")} disabled={!p.puede.rehacer || e.ocupado} onClick={() => void e.deshacer(true)}><Redo2 size={18}/></button></>}</div>
    <button type="button" className="agterm-corner" aria-label={txt("Cerrar el Estudio")} onClick={e.esconde}><X size={20}/></button>
    <div className="agterm-view agest-vista">
      {(e.error || hace || e.aviso) && <p className="agest-aviso" role={e.error ? "alert" : "status"} data-mal={Boolean(e.error) || undefined}><span>{e.error || (hace ? txt("Agntia Code: {hace}", { hace }) : e.aviso)}</span><button type="button" aria-label={txt("Quitar aviso")} onClick={e.limpia}><X size={15}/></button></p>}
      {hoja ? <div className="agest-hojas">{hoja === "cola" ? <Cola e={e}/> : hoja === "control" ? <Suspense fallback={<p className="agest-nota">{txt("Abriendo…")}</p>}><Control e={e} {...(onEscribe ? { onEscribe } : {})}/></Suspense> : <Mediateca e={e}/>}</div>
        : Banco && p ? <Suspense fallback={<p className="agest-nota">{txt("Abriendo…")}</p>}><Banco key={p.id} p={p} d={p.datos} e={e} puede={v.puede} {...(onVideo ? { aVideo: onVideo } : {})}/></Suspense>
        : e.id ? <p className="agest-nota">{txt("Abriendo…")}</p>
        : <div className="agest-menu">{HERRAMIENTAS.map((h) => { const I = ICONOS[h.id], no = falta(h.id, v.puede); return <button key={h.id} type="button" disabled={no || e.ocupado} onClick={() => e.abreHerramienta(h.id)}><I size={24}/><b>{h.nombre}</b><small>{no ? txt("En preparación") : h.que}</small></button>; })}
          {onVideo && <button type="button" onClick={() => onVideo()}><Clapperboard size={24}/><b>{txt("Vídeo")}</b><small>{txt("Tu editor de siempre")}</small></button>}{onTerminal && <button type="button" onClick={onTerminal}><SquareTerminal size={24}/><b>{txt("Terminal")}</b><small>{txt("Tu terminal de siempre")}</small></button>}</div>}
    </div>
    <div className="agterm-keys agvid-keys" role="toolbar" aria-label={txt("Estudio")}>
      <button type="button" aria-pressed={!p && !hoja} onClick={() => { setHoja(null); e.elige(null); }}><LayoutGrid size={18}/>{txt("Estudio")}</button>
      {p && <button type="button" aria-pressed={!hoja} onClick={() => setHoja(null)}><Film size={18}/>{HERRAMIENTAS.find((h) => h.id === p.herramienta)!.nombre}</button>}
      <button type="button" aria-pressed={hoja === "mediateca"} onClick={() => setHoja(hoja === "mediateca" ? null : "mediateca")}><LibraryBig size={18}/>{txt("Mediateca")}</button>
      <button type="button" aria-pressed={hoja === "cola"} onClick={() => setHoja(hoja === "cola" ? null : "cola")}>{vivos.length ? <LoaderCircle size={18} className="agvid-spin"/> : <ListChecks size={18}/>}{txt("Trabajos")}{vivos.length ? ` (${vivos.length})` : ""}</button>
      <button type="button" aria-pressed={hoja === "control"} onClick={() => setHoja(hoja === "control" ? null : "control")}><ClipboardList size={18}/>Control</button>
    </div>
  </section>;
}
