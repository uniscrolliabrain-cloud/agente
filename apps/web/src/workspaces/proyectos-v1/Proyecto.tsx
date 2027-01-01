// PROYECTO_V1 - un proyecto por dentro: sus aplicaciones a mano, el tablero, lo que guarda y lo último que ha pasado.
import { txt, txtDato } from "../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, FilePlus2, FolderPlus, MoreHorizontal, Plus, Redo2, Search, Trash2, Undo2, X } from "lucide-react";
import { createDoc, createFolder } from "../../api/espacio";
import { buscaLibro } from "../../api/libro";
import type { PedidoPermiso } from "../../api/archivos";
import { abreProyecto, deshaz, mueve, pedidosDe, saca, type Grupo, type ProyectoAbierto, type TarjetaProyecto } from "../../api/proyectos";
import { hacer, type Ambito, type ClasePieza, type Hallado, type Pieza, type Tarjeta } from "../../api/sala";
import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { useTalkTo } from "../../hooks/useTalkTo";
import { useAppBridge } from "../../lib/app-bridge";
import { COLUMNAS, HECHO, TARJETAS } from "../../../../../packages/domain/src/patrimonio/proyecto";
import { NOMBRE_CLASE, parteNudo } from "../../../../../packages/domain/src/patrimonio/tipos";
import { APP, encuentra } from "../escritorio-v1/catalogo";
import { diaLargo } from "../patrimonio-v1/modelo";
import { Fila, Idea } from "../patrimonio-v1/sala-piezas";
import { Pedidos } from "../permisos-v1/Permisos";
import Acciones from "../piel-v1/Acciones";
import { said } from "../piel-v1/Pedir";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import { ambitos, useDepartamentos } from "./quien";
import "../patrimonio-v1/patrimonio.css";
import "../patrimonio-v1/sala.css";
import "../fichas-v1/vistas.css";
import "./proyectos.css";

type Parte = "tablero" | "dentro" | "ultimo";
const PARTES: readonly [Parte, string][] = [["tablero", txt("Tablero")], ["dentro", txt("Lo que guarda")], ["ultimo", txt("Últimamente")]], VER = 30;
const appDe = (t: Tarjeta) => APP.get(parteNudo(t.nudo)?.id ?? ""), conNombre = <T extends Tarjeta>(t: T): T => t.clase === "app" ? { ...t, nombre: appDe(t)?.nombre ?? t.nombre } : t;

export default function Proyecto({ id, onBack, onOtro }: { id: string; onBack: () => void; onOtro: (id: string) => void }) {
  const bridge = useAppBridge(), laia = useTalkTo("laia"), [v, setV] = useState<ProyectoAbierto | null>(null), [mal, setMal] = useState(""), [parte, setParte] = useState<Parte>("tablero"), [ocupado, setOcupado] = useState(false);
  const [apunta, setApunta] = useState<string | null>(null), [pone, setPone] = useState<string | null>(null), [idea, setIdea] = useState<string | null>(null), [lleva, setLleva] = useState<{ t: TarjetaProyecto; de: string } | null>(null), [ajusta, setAjusta] = useState(false), [todas, setTodas] = useState(false), [pedidos, setPedidos] = useState<PedidoPermiso[]>([]), [dicho, setDicho] = useState(""), vez = useRef(0);
  const lee = useCallback(async (signal?: AbortSignal) => { const n = ++vez.current; try { const r = await abreProyecto(id, signal); if (!signal?.aborted && n === vez.current) { setV(r); setMal(""); const xs = await pedidosDe(id); if (!signal?.aborted && n === vez.current) setPedidos(xs); } } catch (e) { if (!signal?.aborted && n === vez.current) setMal(said(e)); } }, [id]);
  useEffect(() => { const c = new AbortController(); void lee(c.signal); return () => c.abort(); }, [lee]);
  useLiveRefresh(() => { if (!ocupado && !apunta && !lleva && !pone && !ajusta) void lee(); });
  const haz = async (que: () => Promise<unknown>) => { setOcupado(true); setMal(""); try { await que(); await lee(); return true; } catch (e) { await lee(); setMal(said(e)); return false; } finally { setOcupado(false); } };
  const vuelve = (otra: boolean) => { setDicho(""); return haz(async () => setDicho((await deshaz(id, otra)).hecho)); };
  /** Cada cosa se abre en su sitio. */
  const abre = (t: Tarjeta) => {
    const n = parteNudo(t.nudo); if (!n) return;
    if (n.clase === "pieza") { if (t.que === NOMBRE_CLASE.proyecto) onOtro(n.id); else setIdea(n.id); return; }
    if (n.clase === "app") { const a = APP.get(n.id)?.abre; if (a && "va" in a) bridge?.go(a.va); else if (a && "capa" in a) { if (a.capa === "empresa") bridge?.openCompany(); else bridge?.open(a.capa); } return; }
    if (n.clase === "libro") { bridge?.go("libro", n.id); return; } if (n.clase === "tarea") { bridge?.openTask(n.id); return; }
    if (n.clase === "archivo" && n.id.startsWith("drive:")) bridge?.go("drive", n.id.slice(6)); else bridge?.go("patrimonio");
  };
  // En el móvil cabe una columna: se empieza por lo que hay en marcha o, si no hay nada, por lo que falta. Las ideas quedan a la izquierda.
  const tablero = useRef<HTMLDivElement>(null), listo = Boolean(v), primera = v?.columnas.find((c) => c.titulo === "En marcha")?.cosas.length ? 2 : 1;
  useEffect(() => { const t = tablero.current, s = t?.children[primera] as HTMLElement | undefined; if (t && s && parte === "tablero") t.scrollLeft = s.offsetLeft - t.offsetLeft - 20; }, [listo, parte]); // eslint-disable-line react-hooks/exhaustive-deps
  const p = v?.pieza, corto = p ? (p.texto.split("\n\n")[0] ?? "").slice(0, 220) : "", puede = Boolean(v?.puede) && !ocupado, cuentan = v?.columnas.filter((c) => c.titulo !== "Ideas") ?? [], total = cuentan.reduce((n, c) => n + c.cosas.length, 0), hechas = cuentan.find((c) => c.titulo === HECHO)?.cosas.length ?? 0, apps = v?.apartados.find((a) => a.titulo === "Apps")?.cosas.map(conNombre) ?? [];
  return (
    <Pantalla className="es-root pt-root py-root">
      <Cabecera title={p?.nombre ?? txt("Proyecto")} onBack={onBack} action={null} />
      {mal && <p className="pz-error py-ancho" role="alert">{mal} {!v && <button type="button" onClick={() => void lee()}><u>{txt("Probar otra vez")}</u></button>}</p>}{!v && !mal && <p className="pz-quiet py-ancho" role="status">{txt("Abriendo…")}</p>}
      {v && p && <>
        {pedidos.length > 0 && <div className="py-ancho"><Pedidos pedidos={pedidos} onCambio={(xs) => setPedidos(xs.filter((x) => x.clave === `pieza:${id}`))} /></div>}
        <section className="py-portada py-ancho">
          {p.texto && <p className="sa-texto">{todas ? p.texto : corto}{p.texto.length > corto.length && <button type="button" onClick={() => setTodas(!todas)}><u>{todas ? txt("Menos") : txt("Leer más")}</u></button>}</p>}
          {total > 0 && <label><span>{txt("{hechas} de {total} hechas", { hechas, total })}</span><progress className="py-barra" max={total} value={hechas} /></label>}
          <nav className="py-apps" aria-label={txt("Aplicaciones de este proyecto")}>{apps.map((t) => { const I = appDe(t)?.dibujo ?? BookOpen; return <button key={t.nudo} type="button" onClick={() => abre(t)}><I size={18} aria-hidden="true" />{t.nombre}</button>; })}{v.puede && <button type="button" data-mas onClick={() => setPone("Apps")}><Plus size={18} aria-hidden="true" />{apps.length ? txt("Otra") : txt("Poner una aplicación")}</button>}</nav>
        </section>
        <Abajo><nav className="es-tabs" aria-label={txt("Partes del proyecto")}>{PARTES.map(([k, t]) => <button key={k} type="button" aria-current={parte === k ? "page" : undefined} onClick={() => setParte(k)}>{t}</button>)}</nav></Abajo>
        <div className="es-body py-ancho">
          {parte === "tablero" ? <div className="vi-root"><div className="vi-tablero" ref={tablero}>{v.columnas.map((c, i) => <Columna key={c.titulo} c={c} i={i} puede={puede} onAbrir={abre} onSigue={(t, a) => void haz(() => mueve(id, t.nudo, a))} onMover={(t) => setLleva({ t, de: c.titulo })} onApuntar={v.puede ? () => setApunta(c.titulo) : undefined} />)}</div></div>
            : parte === "dentro" ? <div className="cu-groups">{v.apartados.filter((a) => a.titulo !== "Apps").map((a) => <section key={a.titulo} className="cu-group"><h2 className="cu-title">{txtDato(a.titulo)}{a.cosas.length > 0 && <small>{a.cosas.length}</small>}</h2>{a.cosas.map((t) => <div key={t.nudo} className="py-fila"><Fila t={t} onAbrir={abre} />{v.puede && <button type="button" className="py-mas" aria-label={txt("Opciones de {nombre}", { nombre: t.nombre })} onClick={() => setLleva({ t, de: a.titulo })}><MoreHorizontal size={20} /></button>}</div>)}{a.faltan > 0 && <p className="pz-quiet">{a.faltan === 1 ? txt("Una cosa ya no está o no la puedes ver.") : txt("{n} cosas ya no están o no las puedes ver.", { n: a.faltan })}</p>}{v.puede && <button type="button" className="vi-mas py-pon" onClick={() => a.titulo === "Decisiones" ? setApunta("Decisiones") : setPone(a.titulo)}><Plus size={17} aria-hidden="true" />{a.titulo === "Decisiones" ? txt("Apuntar una decisión") : txt("Poner algo")}</button>}</section>)}</div>
            : <>{v.puede && <div className="py-vuelta"><button type="button" className="pz-second" disabled={ocupado} onClick={() => void vuelve(false)}><Undo2 size={18} aria-hidden="true" />{txt("Deshacer")}</button><button type="button" className="pz-second" disabled={ocupado} onClick={() => void vuelve(true)}><Redo2 size={18} aria-hidden="true" />{txt("Rehacer")}</button></div>}{dicho && <p className="pz-quiet" role="status">{dicho}</p>}{v.ultimo.length ? <ol className="sa-historia">{v.ultimo.map((s, i) => <li key={i}><b>{s.nombre}</b><small>{diaLargo(s.at)} · {txtDato(s.que)}{s.quien ? ` · ${s.quien}` : ""}</small></li>)}</ol> : <p className="pz-quiet">{txt("Aquí sale lo que va pasando en el proyecto.")}</p>}</>}
          {laia && <div className="cu-more"><button type="button" className="pz-second" onClick={() => laia(txt("Vamos con el proyecto «{nombre}». ", { nombre: p.nombre }))}>{txt("Hablarlo con LAIA")}</button></div>}
        </div>
        {v.puede && <Acciones nombre="este proyecto" crear={{ dice: txt("Apuntar algo"), haz: () => setApunta("Por hacer") }} editarYa={() => setAjusta(true)} sola cosas={[{ id, nombre: p.nombre }]}
          enviar={() => ({ titulo: p.nombre, texto: [txt("Proyecto «{nombre}». {hechas} de {total} hechas.", { nombre: p.nombre, hechas, total }), ...v.columnas.filter((c) => ["En marcha", "En revisión"].includes(c.titulo) && c.cosas.length).map((c) => `${txtDato(c.titulo)}: ${c.cosas.map((t) => t.nombre).join("; ")}.`)].join("\n") })} />}
        {apunta && <Apuntar proyecto={id} columna={apunta} onClose={() => setApunta(null)} onHecho={() => { setApunta(null); void lee(); }} />}
        {pone && <Poner proyecto={p} apartado={pone} ya={v.apartados.flatMap((a) => a.cosas.map((t) => t.nudo))} onClose={() => setPone(null)} onHecho={() => { setPone(null); void lee(); }} />}
        {lleva && <Llevar x={lleva} columnas={v.columnas} onClose={() => setLleva(null)} onAbrir={() => { setLleva(null); abre(lleva.t); }} onMueve={(a, antes) => { setLleva(null); void haz(() => mueve(id, lleva.t.nudo, a, antes)); }} onSaca={() => { setLleva(null); void haz(() => saca(id, lleva.t.nudo, lleva.de)); }} />}
        {ajusta && <Ajustar p={p} onClose={() => setAjusta(false)} onHecho={() => { setAjusta(false); void lee(); }} onFuera={onBack} />}
        {idea && <Idea key={idea} id={idea} onClose={() => setIdea(null)} onCambio={() => void lee()} onAbrir={(t) => { setIdea(null); abre(t); }} />}
      </>}
    </Pantalla>
  );
}

function Columna({ c, i, puede, onAbrir, onSigue, onMover, onApuntar }: { c: Grupo; i: number; puede: boolean; onAbrir: (t: Tarjeta) => void; onSigue: (t: Tarjeta, a: string) => void; onMover: (t: TarjetaProyecto) => void; onApuntar?: (() => void) | undefined }) {
  const [mas, setMas] = useState(false), sigue = COLUMNAS[i + 1], hoy = new Date().toISOString().slice(0, 10), salen = mas ? c.cosas : c.cosas.slice(0, VER);
  return <section data-col={i} aria-label={txtDato(c.titulo)}><header><b>{txtDato(c.titulo)}</b><span>{c.cosas.length}</span></header>
    {salen.map((t) => <article key={t.nudo}><button type="button" onClick={() => onAbrir(t)}><b>{t.nombre}</b><small>{[t.que_es === "tarea" ? "" : txtDato(t.que), t.responsable, t.fecha && /^\d{4}-\d\d-\d\d$/.test(t.fecha) ? `${t.fecha < hoy && c.titulo !== HECHO ? txt("Se pasó el") : txt("Para el")} ${diaLargo(t.fecha)}` : t.fecha].filter(Boolean).join(" · ")}</small></button>
      <footer><button type="button" className="py-menos" disabled={!puede} aria-label={txt("Mover {nombre}", { nombre: t.nombre })} onClick={() => onMover(t)}><MoreHorizontal size={18} /></button>{sigue && <button type="button" disabled={!puede} onClick={() => onSigue(t, sigue)}>{txtDato(sigue)} <ArrowRight size={16} aria-hidden="true" /></button>}</footer></article>)}
    {c.cosas.length > salen.length && <button type="button" className="vi-mas" onClick={() => setMas(true)}>{txt("Ver {n} más", { n: c.cosas.length - salen.length })}</button>}{onApuntar && c.titulo !== HECHO && <button type="button" className="vi-mas" onClick={onApuntar}><Plus size={17} aria-hidden="true" />{" "}{txt("Apuntar")}</button>}</section>;
}

function Llevar({ x: { t, de }, columnas, onClose, onAbrir, onMueve, onSaca }: { x: { t: TarjetaProyecto; de: string }; columnas: Grupo[]; onClose: () => void; onAbrir: () => void; onMueve: (a: string, antes?: string) => void; onSaca: () => void }) {
  const suya = columnas.find((c) => c.titulo === de), primera = suya?.cosas[0]?.nudo;
  return <Hoja title={t.nombre} onClose={onClose}><div className="es-menu"><button type="button" onClick={onAbrir}><Search size={20} />{txt("Abrir")}</button>{suya && primera && primera !== t.nudo && <button type="button" onClick={() => onMueve(de, primera)}><ArrowRight size={20} style={{ rotate: "-90deg" }} />{txt("Poner lo primero")}</button>}
    {suya && columnas.filter((c) => c.titulo !== de).map((c) => <button key={c.titulo} type="button" onClick={() => onMueve(c.titulo)}><ArrowRight size={20} />{txt("Pasar a {sitio}", { sitio: txtDato(c.titulo) })}</button>)}<button type="button" data-danger onClick={onSaca}><X size={20} />{txt("Sacar del proyecto")}</button></div><p className="pz-quiet">{txt("Sacarlo de aquí no lo borra: sigue en su sitio.")}</p></Hoja>;
}

function Apuntar({ proyecto, columna, onClose, onHecho }: { proyecto: string; columna: string; onClose: () => void; onHecho: () => void }) {
  const decide = columna === "Decisiones", [id] = useState(() => crypto.randomUUID()), [nombre, setNombre] = useState(""), [clase, setClase] = useState<ClasePieza>(decide ? "decision" : columna === "Ideas" ? "idea" : "tarea"), [texto, setTexto] = useState(""), [quien, setQuien] = useState(""), [fecha, setFecha] = useState(""), [donde, setDonde] = useState(columna), [mal, setMal] = useState(""), [ocupado, setOcupado] = useState(false);
  const guarda = async () => { if (ocupado || !nombre.trim()) return; setOcupado(true); setMal(""); try { await hacer("proyecto_apuntar", { id, proyecto, nombre: nombre.trim(), clase, columna: donde, ...(texto.trim() ? { texto: texto.trim() } : {}), ...(quien.trim() ? { responsable: quien.trim() } : {}), ...(fecha ? { fecha } : {}) }); onHecho(); } catch (e) { setMal(said(e)); setOcupado(false); } };
  return <Hoja title={decide ? txt("Apuntar una decisión") : txt("Apuntar algo")} onClose={onClose}><form className="cu-part" onSubmit={(e) => { e.preventDefault(); void guarda(); }}>
    <label className="pz-field"><span>{decide ? txt("Qué se ha decidido") : txt("Qué hay que hacer")}</span><input value={nombre} maxLength={300} required onChange={(e) => setNombre(e.target.value)} /></label>
    {!decide && <div className="sa-dos py-dos"><label className="pz-field"><span>{txt("Qué es")}</span><select value={clase} onChange={(e) => setClase(e.target.value as ClasePieza)}>{TARJETAS.map((c) => <option key={c} value={c}>{c === "incidencia" ? txt("Fallo") : txtDato(NOMBRE_CLASE[c])}</option>)}</select></label><label className="pz-field"><span>{txt("Dónde")}</span><select value={donde} onChange={(e) => setDonde(e.target.value)}>{COLUMNAS.map((c) => <option key={c} value={c}>{txtDato(c)}</option>)}</select></label></div>}
    <label className="pz-field"><span>{decide ? txt("Por qué") : txt("Detalle, y cuándo está hecho")}</span><textarea rows={4} maxLength={20_000} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
    {!decide && <div className="sa-dos py-dos"><label className="pz-field"><span>{txt("Quién lo lleva")}</span><input value={quien} maxLength={120} onChange={(e) => setQuien(e.target.value)} /></label><label className="pz-field"><span>{txt("Para el")}</span><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label></div>}
    {mal && <p className="pz-error" role="alert">{mal}</p>}<button type="submit" className="pz-main" disabled={ocupado || !nombre.trim()}>{ocupado ? txt("Guardando…") : txt("Guardar")}</button></form></Hoja>;
}

/** Busca donde toca: aplicaciones en el catálogo, páginas en El libro y lo demás en todo el patrimonio. */
function Poner({ proyecto, apartado, ya, onClose, onHecho }: { proyecto: Pieza; apartado: string; ya: readonly string[]; onClose: () => void; onHecho: () => void }) {
  const apps = apartado === "Apps", libro = apartado === "El libro", docs = apartado === "Documentos", [t, setT] = useState(""), [xs, setXs] = useState<Tarjeta[]>([]), [mal, setMal] = useState(""), [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    if (apps) { setXs((t.trim() ? encuentra(t) : [...APP.values()]).map((a) => ({ nudo: `app:${a.id}`, clase: "app", que: txt("Aplicación"), nombre: a.nombre, dice: "" }))); return; }
    if (t.trim().length < 2) { setXs([]); return; } const c = new AbortController();
    const r = setTimeout(() => (libro ? buscaLibro(t.trim(), c.signal).then((y) => y.paginas.map((x): Tarjeta => ({ nudo: `libro:${x.id}`, clase: "libro", que: "El libro", nombre: x.titulo, dice: x.resumen }))) : hacer<{ hay: Hallado[] }>("buscar", { texto: t.trim(), tope: 25 }, c.signal).then((y) => y.hay)).then((y) => { if (!c.signal.aborted) { setXs(y); setMal(""); } }, (e: unknown) => { if (!c.signal.aborted) setMal(said(e)); }), 350);
    return () => { clearTimeout(r); c.abort(); };
  }, [t, apps, libro]);
  const pon = async (nudo: () => Promise<string>) => { if (ocupado) return; setOcupado(true); setMal(""); try { await mueve(proyecto.id, await nudo(), apartado); onHecho(); } catch (e) { setMal(said(e)); setOcupado(false); } }, salen = xs.filter((x) => !ya.includes(x.nudo) && x.nudo !== `pieza:${proyecto.id}`);
  return <Hoja title={apps ? txt("¿Qué aplicación?") : txt("Poner en {sitio}", { sitio: txtDato(apartado) })} onClose={onClose}>
    {docs && !t && <div className="es-menu"><button type="button" disabled={ocupado} onClick={() => void pon(async () => `archivo:drive:${(await createDoc(`Notas de ${proyecto.nombre}`.slice(0, 100), null)).id}`)}><FilePlus2 size={20} />{txt("Documento nuevo")}</button><button type="button" disabled={ocupado} onClick={() => void pon(async () => `archivo:drive:${(await createFolder(proyecto.nombre.slice(0, 100), null)).id}`)}><FolderPlus size={20} />{txt("Carpeta nueva en Drive")}</button></div>}
    <label className="es-search"><Search size={19} aria-hidden="true" /><input value={t} onChange={(e) => setT(e.target.value)} placeholder={apps ? txt("Buscar una aplicación") : libro ? txt("Buscar una página del libro") : txt("Buscar lo que ya tienes guardado")} aria-label={txt("Buscar")} enterKeyHint="search" /></label>
    {mal && <p className="pz-error" role="alert">{mal}</p>}{!apps && !t && <p className="pz-quiet">{txt("No se copia: la misma cosa puede estar en varios proyectos.")}</p>}
    <div className="pt-lista sa-una">{salen.map((x) => <Fila key={x.nudo} t={x} onAbrir={() => void pon(async () => x.nudo)} />)}</div>{t.trim().length > 1 && !salen.length && !mal && <p className="pz-quiet">{txt("No encuentro nada más con eso.")}</p>}
  </Hoja>;
}

function Ajustar({ p, onClose, onHecho, onFuera }: { p: Pieza; onClose: () => void; onHecho: () => void; onFuera: () => void }) {
  const [nombre, setNombre] = useState(p.nombre), [texto, setTexto] = useState(p.texto), [mal, setMal] = useState(""), [ocupado, setOcupado] = useState(false), opciones = ambitos(useDepartamentos()), acabado = p.estado === "archivada", ahora = JSON.stringify(p.ambito);
  const haz = async (que: string, datos: object, luego = onHecho) => { setOcupado(true); setMal(""); try { await hacer(que, datos); luego(); } catch (e) { setMal(said(e)); setOcupado(false); } };
  return <Hoja title={txt("El proyecto")} onClose={onClose}><form className="cu-part" onSubmit={(e) => { e.preventDefault(); void haz("cambiar", { id: p.id, version: p.version, nombre: nombre.trim(), texto: texto.trim() }); }}>
    <label className="pz-field"><span>{txt("Nombre")}</span><input value={nombre} maxLength={200} onChange={(e) => setNombre(e.target.value)} /></label><label className="pz-field"><span>{txt("De qué va")}</span><textarea rows={6} maxLength={20_000} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
    {mal && <p className="pz-error" role="alert">{mal}</p>}<button type="submit" className="pz-main" disabled={ocupado || !nombre.trim()}>{txt("Guardar")}</button></form>
    <label className="pz-field"><span>{txt("Quién ve el proyecto y sus tareas")}</span><select disabled={ocupado} value={opciones.findIndex(([, a]) => JSON.stringify(a) === ahora)} onChange={(e) => { const a = opciones[Number(e.target.value)]?.[1] as Ambito | undefined; if (a) void haz("proyecto_quien", { id: p.id, ambito: a }); }}>{!opciones.some(([, a]) => JSON.stringify(a) === ahora) && <option value={-1}>{txt("Personas elegidas")}</option>}{opciones.map(([t], i) => <option key={i} value={i}>{t}</option>)}</select></label>
    <div className="es-menu"><button type="button" disabled={ocupado} onClick={() => void haz("proyecto_terminar", { id: p.id, abrir: acabado })}><ArrowRight size={20} />{acabado ? txt("Volver a abrirlo") : txt("Dar el proyecto por terminado")}</button><button type="button" data-danger disabled={ocupado} onClick={() => void haz("papelera", { id: p.id }, onFuera)}><Trash2 size={20} />{txt("A la papelera")}</button></div></Hoja>;
}
