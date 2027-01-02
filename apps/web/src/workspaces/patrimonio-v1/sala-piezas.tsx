// SALA_V1 - lo que se repite en la sala del patrimonio: filas, notas, pruebas y el detalle de una idea.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Archive, BadgeCheck, Building2, ChevronRight, Download, FileText, Folder, Hash, History, Lightbulb, ListChecks, Map as MapIcon, MessageCircle, Network, Quote, RotateCcw, Trash2, User, Workflow, X, type LucideIcon } from "lucide-react";
import { hacer, type Ambito, type Apartado, type Departamento, type Hallazgo, type Nota, type Pieza, type Prueba, type Punto, type Tarjeta } from "../../api/sala";
import { NOMBRE_CLASE, NOMBRE_ESTADO } from "../../../../../packages/domain/src/patrimonio/tipos";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { diaLargo } from "./modelo";

const SIGNO: Record<Tarjeta["clase"], LucideIcon> = { archivo: FileText, pieza: Lightbulb, chat: MessageCircle, sop: ListChecks, capacidad: Workflow, tarea: ListChecks, ficha: Building2, persona: User, empresa: Building2, tema: Hash, etiqueta: Hash, departamento: Building2 };
export const UNE: Record<string, string> = { habla_de: "habla de", prueba: "prueba", sale_de: "sale de", sustituye: "sustituye a", depende_de: "depende de", usa: "usa", contradice: "contradice", responsable: "responde de ello", se_parece: "se parece a", parte_de: "es parte de" };
export const EST: Record<string, string> = { ...NOMBRE_ESTADO, confirmada: "Aceptada" };
export function Fila({ t, dice, onAbrir }: { t: Tarjeta; dice?: string | undefined; onAbrir: (t: Tarjeta) => void }) {
  const I = t.que === "Carpeta" ? Folder : t.que === "Mapa" ? MapIcon : SIGNO[t.clase];
  return <button type="button" className="pt-aviso sa-fila" onClick={() => onAbrir(t)}><i><I size={19} aria-hidden="true" /></i><span><b>{t.nombre}</b><small>{t.que}{t.estado ? ` · ${EST[t.estado] ?? t.estado}` : ""}{dice ? ` · ${dice}` : ""}</small></span><ChevronRight size={18} aria-hidden="true" /></button>;
}
/** Pide algo al abrir y lo vuelve a pedir cuando se le dice. */
export function usePide<T>(que: string | null, datos: object = {}) {
  const [v, setV] = useState<T | null>(null), [mal, setMal] = useState(""), clave = JSON.stringify(datos);
  const lee = useCallback((signal?: AbortSignal) => que ? hacer<T>(que, JSON.parse(clave) as object, signal).then((x) => { if (!signal?.aborted) { setV(x); setMal(""); } }, (e: unknown) => { if (!signal?.aborted) setMal(said(e)); }) : Promise.resolve(), [que, clave]);
  useEffect(() => { const c = new AbortController(); setV(null); void lee(c.signal); return () => c.abort(); }, [lee]);
  return { v, mal, lee, setV, setMal };
}
export const Mal = ({ dice, otra }: { dice: string; otra?: (() => void) | undefined }) => dice ? <p className="pz-error" role="alert">{dice} {otra && <button type="button" onClick={otra}><u>Probar otra vez</u></button>}</p> : null;
export function Caja({ titulo, children }: { titulo: string; children: ReactNode }) { return <section className="pt-caja sa-caja"><h2>{titulo}</h2><div>{children}</div></section>; }

export function NotaJev({ nota }: { nota: Nota }) {
  return <Caja titulo={nota.total === null ? "Sin nota" : `Nota de JEV: ${nota.total.toLocaleString("es")} de 10`}>
    {nota.aviso && <p className="pz-quiet">{nota.aviso}</p>}{nota.juicio && <p>{nota.juicio}</p>}
    <dl className="pt-datos">{nota.criterios.map((c) => <div key={c.id}><dt>{c.nombre}{c.por && <small>{c.por}</small>}</dt><dd>{c.nota === null ? "Sin nota" : c.nota.toLocaleString("es")}</dd></div>)}</dl>
    {nota.suspende.length > 0 && <p className="pz-error">No llega al mínimo en {nota.suspende.join(", ")}.</p>}{nota.mejorar.length > 0 && <><b>Qué mejorar primero</b><ul>{nota.mejorar.map((m) => <li key={m}>{m}</li>)}</ul></>}
  </Caja>;
}
/** Abre el punto exacto: el mensaje, la página o el minuto. */
export function Evidencia({ prueba, onClose }: { prueba: Prueba; onClose: () => void }) {
  const { v, mal } = usePide<Punto>("evidencia", { prueba });
  return <Hoja title="De dónde sale" onClose={onClose}>{!v && !mal && <p className="pz-quiet" role="status">Abriendo…</p>}<Mal dice={mal} />{v && <><p><b>{v.nombre}</b><br /><small className="pz-quiet">{v.sitio}</small></p>
    {!v.esta ? <p className="pz-error">Esa frase ya no está en el original.</p> : !v.vigente && <p className="pt-nota"><History size={18} aria-hidden="true" />El original ha cambiado desde entonces. Mira si sigue valiendo.</p>}
    {v.contexto.map((c) => <blockquote key={c.id} className="sa-cita" data-es={c.es || undefined}>{c.quien && <small>{c.quien} · {c.at ? diaLargo(c.at) : ""}</small>}{c.texto}</blockquote>)}{!v.contexto.length && v.cita && <blockquote className="sa-cita" data-es>{v.cita}</blockquote>}</>}</Hoja>;
}
export function Pruebas({ xs }: { xs: Prueba[] }) {
  const [abre, setAbre] = useState<Prueba | null>(null);
  return <>{xs.map((p, i) => <button key={i} type="button" className="sa-prueba" onClick={() => setAbre(p)}><Quote size={15} aria-hidden="true" /><span>{p.cita ? `«${p.cita}»` : p.pagina ? `Página ${p.pagina}` : "Abrir el original"}</span></button>)}{abre && <Evidencia prueba={abre} onClose={() => setAbre(null)} />}</>;
}
export function Apartados({ xs, onAbrir }: { xs: Apartado[]; onAbrir: (t: Tarjeta) => void }) {
  return <>{xs.map((s, i) => <details key={`${s.titulo}${i}`} className="sa-rama" open={i < 3}><summary>{s.titulo}<small>{s.cosas.length || ""}</small></summary>{s.dice && <p>{s.dice}</p>}{s.cosas.map((t) => <Fila key={t.nudo} t={t} onAbrir={onAbrir} />)}{s.faltan > 0 && <p className="pz-quiet">{s.faltan === 1 ? "Una cosa ya no está o no la puedes ver." : `${s.faltan} cosas ya no están o no las puedes ver.`}</p>}<Apartados xs={s.secciones} onAbrir={onAbrir} /></details>)}</>;
}
export function Hallazgos({ xs, onAbrir, onHecho }: { xs: Hallazgo[]; onAbrir: (nudo: string) => void; onHecho: () => void }) {
  const [mal, setMal] = useState(""), [hechos, setHechos] = useState<string[]>([]), une = async (h: Hallazgo) => { try { await hacer("unir", h.une); setHechos((x) => [...x, h.id]); onHecho(); } catch (e) { setMal(said(e)); } };
  return <div className="pt-lista sa-una"><Mal dice={mal} />{xs.map((h) => <article key={h.id} className="pt-caja sa-hallazgo" data-grave={h.grave || undefined}><p>{h.dice}</p><div className="pz-wrap">{h.nudos.map((n, i) => <button key={n} type="button" className="pt-chip" onClick={() => onAbrir(n)}>{h.nombres[i]}</button>)}</div>{h.une && (hechos.includes(h.id) ? <small>Unión propuesta. Acéptala en Conocimiento.</small> : <button type="button" className="pz-second" onClick={() => void une(h)}>Proponer la unión</button>)}</article>)}</div>;
}

/** Los mapas que hay dentro de los apartados de una wiki. */
const mapasDe = (xs: Apartado[]): Tarjeta[] => xs.flatMap((s) => [...s.cosas.filter((t) => t.que === "Mapa"), ...mapasDe(s.secciones)]);
type Detalle = { pieza: Pieza; secciones: Apartado[]; mia: boolean; puede: boolean };
const DESDE = (a: Ambito) => a.tipo === "personal" ? "Solo tú" : a.tipo === "empresa" ? "Toda la empresa" : a.tipo === "departamento" ? "Un departamento" : "Personas elegidas";
/** Una idea, decisión o expediente: leerla, decidir, cambiarla, ver su historia y quién la ve. */
export function Idea({ id, onClose, onCambio, onAbrir, onVe }: { id: string; onClose: () => void; onCambio: () => void; onAbrir: (t: Tarjeta) => void; onVe?: (nudo: string) => void }) {
  const { v, mal, lee, setMal } = usePide<Detalle>("idea", { id }), [edita, setEdita] = useState(false), [nombre, setNombre] = useState(""), [texto, setTexto] = useState(""), [extra, setExtra] = useState(""), [historia, setHistoria] = useState<{ version: number; at: string; quien: { nombre: string }; que: string }[] | null>(null), [quien, setQuien] = useState(false), [deps, setDeps] = useState<Departamento[]>([]), [ocupado, setOcupado] = useState(false), p = v?.pieza, [ver, setVer] = useState<"wiki" | "mapa" | "grafo">("wiki"), [bajando, setBajando] = useState(false), [aviso, setAviso] = useState("");
  const haz = async (que: string, datos: object, cierra = false) => { setOcupado(true); setMal(""); try { await hacer(que, datos); onCambio(); if (cierra) onClose(); else await lee(); return true; } catch (e) { setMal(said(e)); return false; } finally { setOcupado(false); } };
  if (!p) return <Hoja title="Abriendo" onClose={onClose}>{mal ? <Mal dice={mal} otra={() => void lee()} /> : <p className="pz-quiet" role="status">Abriendo…</p>}</Hoja>;
  const abre = () => { setNombre(p.nombre); setTexto(p.texto); setExtra(p.clase === "concepto" ? p.datos.definicion ?? "" : p.datos.responsable ?? ""); setEdita(true); }, pon = (estado: string) => void haz("estado", { id, estado }), puede = v.puede && !ocupado;
  const descargar = (r: { nombre: string; texto: string }) => { const u = URL.createObjectURL(new Blob([r.texto], { type: r.nombre.endsWith(".html") ? "text/html;charset=utf-8" : "text/plain;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = r.nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10_000); };
  const exportar = async (formato: "md" | "html") => { setBajando(true); setAviso(""); try { descargar(await hacer<{ nombre: string; texto: string }>("exportar", { nudo: `pieza:${id}`, formato })); } catch (e) { setAviso(said(e)); } finally { setBajando(false); } };
  const mapas = mapasDe(v.secciones), ensenable = v.secciones.length > 0 || p.clase === "mapa";
  return <Hoja title={p.nombre} onClose={onClose}>
    <p className="pz-wrap"><span className="pt-chip">{NOMBRE_CLASE[p.clase]}</span><span className="pt-chip">{NOMBRE_ESTADO[p.estado]}</span><span className="pt-chip">{DESDE(p.ambito)}</span></p><Mal dice={mal} />
    {edita ? <form className="sa-form" onSubmit={(e) => { e.preventDefault(); void haz("cambiar", { id, version: p.version, nombre, texto, ...(extra || p.datos.definicion || p.datos.responsable ? { datos: p.clase === "concepto" ? { definicion: extra } : { responsable: extra } } : {}) }).then((bien) => { if (bien) setEdita(false); }); }}><label className="pz-field"><span>Nombre</span><input value={nombre} maxLength={300} onChange={(e) => setNombre(e.target.value)} /></label><label className="pz-field"><span>{p.clase === "concepto" ? "Qué significa" : "Quién responde"}</span><input value={extra} maxLength={p.clase === "concepto" ? 3000 : 120} onChange={(e) => setExtra(e.target.value)} /></label><label className="pz-field"><span>Texto</span><textarea rows={8} value={texto} maxLength={50000} onChange={(e) => setTexto(e.target.value)} /></label><button type="submit" className="pt-oro" disabled={ocupado || !nombre.trim()}>Guardar</button></form> : <>
      {p.datos.definicion && <p><b>{p.datos.definicion}</b></p>}{p.datos.alias?.length ? <p className="pz-quiet">También: {p.datos.alias.join(", ")}</p> : null}{p.texto && <p className="sa-texto">{p.texto}</p>}
      {p.datos.motivo && <p><b>Por qué:</b> {p.datos.motivo}</p>}{p.datos.alternativas?.length ? <p><b>Se descartó:</b> {p.datos.alternativas.join("; ")}</p> : null}{p.datos.pasos?.length ? <ol>{p.datos.pasos.map((x, i) => <li key={i}>{x}</li>)}</ol> : null}
      {ensenable && <><div className="pz-wrap" role="group" aria-label="Cómo verlo"><button type="button" className="pt-chip sa-elige" aria-pressed={ver === "wiki"} onClick={() => setVer("wiki")}>Wiki</button><button type="button" className="pt-chip sa-elige" aria-pressed={ver === "mapa"} onClick={() => setVer("mapa")}>Mapa</button><button type="button" className="pt-chip sa-elige" aria-pressed={ver === "grafo"} onClick={() => setVer("grafo")}>Grafo</button></div>
        {ver === "wiki" && <Apartados xs={v.secciones} onAbrir={onAbrir} />}
        {ver === "mapa" && (p.clase === "mapa" ? <div className="es-menu"><button type="button" onClick={() => onAbrir({ nudo: `pieza:${id}`, clase: "pieza", que: "Mapa", nombre: p.nombre, dice: "" })}><MapIcon size={20} />Abrir el mapa</button></div> : <>{mapas.map((t) => <Fila key={t.nudo} t={t} onAbrir={onAbrir} />)}{!mapas.length && <p className="pz-quiet">Esta pieza todavía no tiene mapa. Pide uno con «Wiki y mapa» en Mesas y mapas.</p>}</>)}
        {ver === "grafo" && <p className="pz-quiet">Lo que está unido a «{p.nombre}» se ve en el grafo. {onVe && <button type="button" className="pz-second" onClick={() => onVe(`pieza:${id}`)}><Network size={17} aria-hidden="true" />Ver en el grafo</button>}</p>}
        <div className="pz-wrap"><button type="button" className="pz-second" disabled={bajando} onClick={() => void exportar("md")}><Download size={17} aria-hidden="true" />{bajando ? "Preparando…" : "Exportar Markdown"}</button><button type="button" className="pz-second" disabled={bajando} onClick={() => void exportar("html")}><Download size={17} aria-hidden="true" />Exportar página HTML</button></div>
        {aviso && <Mal dice={aviso} />}</>}{p.pruebas.length ? <><b>De dónde sale</b><Pruebas xs={p.pruebas} /></> : null}
      <p className="pz-quiet">{p.autor.nombre}, {diaLargo(p.creada)}{p.decidio ? `. Lo decidió ${p.decidio.quien.nombre}, ${diaLargo(p.decidio.at)}` : ""}. Versión {p.version}.</p>
      {puede && !p.papelera && <div className="es-menu">
        {p.estado !== "aceptada" && <button type="button" onClick={() => pon("aceptada")}><BadgeCheck size={20} />Aceptar</button>}{["propuesta", "en_revision"].includes(p.estado) && <button type="button" onClick={() => pon("rechazada")}><X size={20} />Rechazar</button>}
        <button type="button" onClick={abre}><FileText size={20} />Cambiar</button><button type="button" onClick={() => { setQuien(true); void hacer<{ departamentos: Departamento[] }>("departamentos").then((r) => setDeps(r.departamentos), (e: unknown) => setMal(said(e))); }}><User size={20} />Quién lo ve</button>
        {p.estado === "aceptada" && <button type="button" onClick={() => pon("obsoleta")}><History size={20} />Ya no vale</button>}<button type="button" onClick={() => pon("archivada")}><Archive size={20} />Archivar</button><button type="button" data-danger onClick={() => void haz("papelera", { id }, true)}><Trash2 size={20} />A la papelera</button></div>}
      {puede && p.papelera && <div className="es-menu"><button type="button" onClick={() => void haz("recuperar", { id }, true)}><RotateCcw size={20} />Recuperar</button><button type="button" data-danger onClick={() => { if (window.confirm(`¿Borrar «${p.nombre}» para siempre?`)) void haz("borrar", { id }, true); }}><Trash2 size={20} />Borrar para siempre</button></div>}
      {historia ? <ol className="sa-historia">{historia.map((h) => <li key={h.version}><b>{h.que}</b><small>{h.quien.nombre} · {diaLargo(h.at)}</small></li>)}</ol> : <button type="button" className="pz-second" onClick={() => void hacer<{ versiones: NonNullable<typeof historia> }>("historia", { ref: `pieza:${id}` }).then((r) => setHistoria(r.versiones), (e: unknown) => setMal(said(e)))}><History size={18} aria-hidden="true" />Ver su historia</button>}</>}
    {quien && <Hoja title="¿Quién lo ve?" onClose={() => setQuien(false)}><div className="es-menu">{([["Solo yo", { tipo: "personal" }], ["Toda la empresa", { tipo: "empresa" }], ...deps.map((d) => [d.nombre, { tipo: "departamento", departamento: d.id }] as const)] as [string, Ambito][]).map(([t, a]) => <button key={t} type="button" aria-pressed={JSON.stringify(a) === JSON.stringify(p.ambito)} onClick={() => { setQuien(false); void haz("quien_lo_ve", { id, ambito: a }); }}><User size={20} />{t}</button>)}</div></Hoja>}
  </Hoja>;
}
