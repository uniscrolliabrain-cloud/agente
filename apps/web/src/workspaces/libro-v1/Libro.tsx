// EL_LIBRO_V1 - el libro de Agntia: se busca, se navega por enlaces, se ve el código y se pregunta a LAIA. Leer no gasta.
import { useCallback, useEffect, useRef, useState } from "react";
import { txt, local } from "../../i18n";
import { BookOpen, Bot, ChevronRight, ClipboardCheck, Code2, Compass, Download, FileText, Gamepad2, History, LayoutGrid, ListChecks, Search, ShieldCheck, type LucideIcon } from "lucide-react";
import { PARTES, type Entrada, type Indice, type Leida, type Parte, type ParteId } from "@agente/domain/libro";
import { abreCodigo, abreIndice, abrePagina, abreParte, bajaEbook, buscaLibro } from "../../api/libro";
import { useTalkTo } from "../../hooks/useTalkTo";
import { useAppBridge } from "../../lib/app-bridge";
import { APP } from "../escritorio-v1/catalogo";
import { Pedir, said } from "../piel-v1/Pedir";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { Texto } from "./Texto";
import "../piel-v1/espacio.css";
import "./libro.css";

type Sitio = { en: "portada" } | { en: "parte"; id: ParteId; grupo?: string } | { en: "pagina"; id: string } | { en: "codigo"; ruta: string; desde: number };
const DIBUJO: Record<ParteId, LucideIcon> = { empieza: Compass, apps: LayoutGrid, agentes: Bot, recetas: ListChecks, juego: Gamepad2, documentos: FileText, dentro: Code2, garantias: ShieldCheck, historia: History };
const nombreDe = (id: ParteId) => PARTES.find((p) => p.id === id)!.titulo, cuantas = (n: number) => `${n.toLocaleString(local())} ${n === 1 ? txt("página") : txt("páginas")}`;
const ULTIMA = "agntia.libro.ultima";
const recuerda = (p: Entrada) => { try { localStorage.setItem(ULTIMA, JSON.stringify({ id: p.id, titulo: p.titulo })); } catch { /* sin sitio: no pasa nada */ } };
const ultima = (): { id: string; titulo: string } | null => { try { const v = JSON.parse(localStorage.getItem(ULTIMA) ?? "null") as { id?: unknown; titulo?: unknown } | null; return typeof v?.id === "string" && typeof v.titulo === "string" ? { id: v.id, titulo: v.titulo } : null; } catch { return null; } };

/** Lee algo cada vez que cambia `clave`, y olvida la respuesta que ya no toca. */
function useLee<T>(clave: string, lee: (signal: AbortSignal) => Promise<T>) {
  const [r, pon] = useState<{ clave: string; dato?: T; mal?: string }>({ clave: "" }), fn = useRef(lee); fn.current = lee;
  const pide = useCallback(() => { const c = new AbortController(); fn.current(c.signal).then((dato) => { if (!c.signal.aborted) pon({ clave, dato }); }, (e: unknown) => { if (!c.signal.aborted) pon({ clave, mal: said(e) }); }); return () => c.abort(); }, [clave]);
  useEffect(pide, [pide]);
  return { dato: r.clave === clave ? r.dato : undefined, mal: r.clave === clave ? r.mal : undefined, otra: pide };
}
const Mal = ({ que, otra }: { que: string; otra: () => void }) => <div className="pz-empty" role="alert"><p>{que}</p><button type="button" className="pz-second" onClick={otra}>{txt("Probar otra vez")}</button></div>;
const Fila = ({ p, ir }: { p: Entrada; ir: (id: string) => void }) => <li className="es-row"><button type="button" onClick={() => ir(p.id)}><span><b>{p.titulo}</b><small>{p.resumen}</small></span></button><ChevronRight size={18} aria-hidden="true" /></li>;

export default function Libro() {
  const bridge = useAppBridge(), laia = useTalkTo("laia"), pidio = bridge?.target?.view === "libro" ? bridge.target.id : "";
  const [camino, setCamino] = useState<Sitio[]>(() => [{ en: "portada" }, ...(pidio ? [{ en: "pagina", id: pidio } as const] : [])]), [texto, setTexto] = useState(""), [busca, setBusca] = useState(""), [baja, setBaja] = useState(false), alto = useRef(new Map<number, number>()), caja = useRef<HTMLDivElement>(null);
  const sitio = camino.at(-1)!, clave = JSON.stringify(sitio);
  useEffect(() => { const t = setTimeout(() => setBusca(texto.trim()), 220); return () => clearTimeout(t); }, [texto]);
  const abre = useCallback((s: Sitio) => { setCamino((c) => { alto.current.set(c.length, caja.current?.scrollTop ?? 0); return [...c, s]; }); }, []);
  const ir = useCallback((id: string) => abre({ en: "pagina", id }), [abre]);
  const vuelve = () => { if (camino.length > 1) setCamino((c) => c.slice(0, -1)); else if (texto) setTexto(""); else bridge?.go("apps"); };
  // Una página nueva empieza arriba; al volver, donde estabas.
  const largo = useRef(1); useEffect(() => { const atras = camino.length < largo.current; largo.current = camino.length; const y = atras ? alto.current.get(camino.length) ?? 0 : 0; requestAnimationFrame(() => caja.current?.scrollTo({ top: y })); }, [camino]);
  const [aqui, setAqui] = useState("");
  const pregunta = laia && ((q: string) => laia(sitio.en === "pagina" && aqui ? txt("Tengo una duda sobre «{sitio}», del libro de Agntia. {pregunta}", { sitio: aqui, pregunta: q }) : txt("Mira en el libro de Agntia: {pregunta}", { pregunta: q })));
  const cabeza = sitio.en === "portada" ? { title: txt("El libro"), star: true } : sitio.en === "parte" ? { title: sitio.grupo ?? nombreDe(sitio.id), eyebrow: sitio.grupo ? nombreDe(sitio.id) : txt("El libro") } : sitio.en === "codigo" ? { title: sitio.ruta.split("/").at(-1)!, eyebrow: txt("Código") } : { title: txt("El libro"), eyebrow: aqui };
  return (
    <Pantalla className="lb-root">
      <Cabecera {...cabeza} onBack={vuelve} action={sitio.en === "portada" ? <button type="button" className="pz-round" aria-label={txt("Descargar como ebook")} title={txt("Descargar como ebook")} onClick={() => setBaja(true)}><Download size={20} /></button> : <button type="button" className="pz-round" aria-label={txt("Portada del libro")} title={txt("Portada del libro")} onClick={() => { setTexto(""); setCamino([{ en: "portada" }]); }}><BookOpen size={20} /></button>} />
      <div className="lb-caja" ref={caja}>
        <div className="es-body">
          {sitio.en === "portada" && <>
            <label className="es-search"><Search size={19} aria-hidden="true" /><input type="search" value={texto} maxLength={200} onChange={(e) => setTexto(e.target.value)} placeholder={txt("¿Qué quieres saber?")} aria-label={txt("Buscar en el libro")} /></label>
            {busca ? <Resultados q={busca} ir={ir} /> : <Portada abre={abre} ir={ir} />}
          </>}
          {sitio.en === "parte" && <UnaParte key={clave} id={sitio.id} grupo={sitio.grupo} abre={abre} ir={ir} />}
          {sitio.en === "pagina" && <UnaPagina key={clave} id={sitio.id} abre={abre} ir={ir} titulo={setAqui} />}
          {sitio.en === "codigo" && <Codigo key={clave} ruta={sitio.ruta} desde={sitio.desde} abre={abre} />}
        </div>
        {pregunta && sitio.en !== "codigo" && <Pedir hint={txt("Pregunta a LAIA")} busy={false} onStop={() => undefined} chips={[]} onAsk={pregunta} />}
      </div>
      {baja && <Bajar onClose={() => setBaja(false)} />}
    </Pantalla>
  );
}
function Resultados({ q, ir }: { q: string; ir: (id: string) => void }) {
  const { dato, mal, otra } = useLee(q, (s) => buscaLibro(q, s)); if (mal) return <Mal que={mal} otra={otra} />; if (!dato) return <p className="pz-quiet" role="status">{txt("Buscando…")}</p>;
  return dato.paginas.length ? <ul className="lb-lista" aria-label={txt("Resultados")}>{dato.paginas.map((p) => <Fila key={p.id} p={p} ir={ir} />)}</ul> : <div className="pz-empty" role="status"><p>{txt("No hay nada con esas palabras. Prueba con otras o pregunta a LAIA.")}</p></div>;
}
function Portada({ abre, ir }: { abre: (s: Sitio) => void; ir: (id: string) => void }) {
  const { dato, mal, otra } = useLee<Indice>("indice", abreIndice), sigue = ultima(); if (mal) return <Mal que={mal} otra={otra} />; if (!dato) return <p className="pz-quiet" role="status">{txt("Abriendo el libro…")}</p>;
  return <>
    {sigue && <button type="button" className="lb-sigue" onClick={() => ir(sigue.id)}><span><small>{txt("Sigue leyendo")}</small><b>{sigue.titulo}</b></span><ChevronRight size={20} aria-hidden="true" /></button>}
    <ul className="lb-lista" aria-label={txt("Partes del libro")}>{dato.partes.map((p) => { const D = DIBUJO[p.id]; return <li key={p.id} className="es-row"><button type="button" onClick={() => abre({ en: "parte", id: p.id })}><span className="es-icon"><D size={21} /></span><span><b>{p.titulo}</b><small>{p.que}</small></span></button><em>{p.paginas.toLocaleString(local())}</em></li>; })}</ul>
    <p className="lb-pie">{cuantas(dato.total)}{txt(". Al día del")}{" "}{new Date(dato.hecho).toLocaleDateString(local(), { day: "numeric", month: "long", year: "numeric" })}.</p>
  </>;
}
function UnaParte({ id, grupo, abre, ir }: { id: ParteId; grupo?: string | undefined; abre: (s: Sitio) => void; ir: (id: string) => void }) {
  const { dato, mal, otra } = useLee<Parte>(`${id}${grupo ?? ""}`, (s) => abreParte(id, grupo, s)), [filtro, setFiltro] = useState(""), [ver, setVer] = useState(150);
  if (mal) return <Mal que={mal} otra={otra} />; if (!dato) return <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>;
  if (!dato.paginas.length) return <ul className="lb-lista" aria-label={txt("Grupos")}>{dato.grupos.map((g) => <li key={g.nombre} className="es-row"><button type="button" onClick={() => abre({ en: "parte", id, grupo: g.nombre })}><span><b>{g.nombre}</b><small>{cuantas(g.paginas)}</small></span></button><ChevronRight size={18} aria-hidden="true" /></li>)}</ul>;
  const f = filtro.toLowerCase(), salen = f ? dato.paginas.filter((p) => `${p.titulo} ${p.resumen}`.toLowerCase().includes(f)) : dato.paginas, enteros = !grupo && dato.grupos.length > 1;
  return <>
    {dato.paginas.length > 25 && <label className="es-search"><Search size={19} aria-hidden="true" /><input type="search" value={filtro} onChange={(e) => { setFiltro(e.target.value); setVer(150); }} placeholder={txt("Buscar en esta lista")} aria-label={txt("Buscar en esta lista")} /></label>}
    {(enteros ? dato.grupos.map((g) => g.nombre) : [""]).map((g) => { const suyas = (g ? salen.filter((p) => p.grupo === g) : salen).slice(0, ver); return suyas.length > 0 && <section key={g}>{g && <h2 className="lb-grupo">{g}</h2>}<ul className="lb-lista" aria-label={g || txt("Páginas")}>{suyas.map((p) => <Fila key={p.id} p={p} ir={ir} />)}</ul></section>; })}
    {!salen.length && <p className="pz-quiet" role="status">{txt("No hay nada con esas letras.")}</p>}
    {!enteros && salen.length > ver && <button type="button" className="pz-second lb-mas" onClick={() => setVer((n) => n + 300)}>{txt("Ver más (")}{(salen.length - ver).toLocaleString(local())})</button>}
  </>;
}
function UnaPagina({ id, abre, ir, titulo }: { id: string; abre: (s: Sitio) => void; ir: (id: string) => void; titulo: (t: string) => void }) {
  const bridge = useAppBridge(), { dato: p, mal, otra } = useLee<Leida>(id, (s) => abrePagina(id, s));
  useEffect(() => { titulo(p?.titulo ?? ""); if (p) recuerda(p); }, [p, titulo]);
  if (mal) return <Mal que={mal} otra={otra} />; if (!p) return <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>;
  const app = p.app ? APP.get(p.app)?.abre : undefined, fuente = p.fuente ? /^(.*?)(?::(\d+))?$/.exec(p.fuente) : null;
  const abreApp = app && bridge && ("va" in app ? app.va !== "libro" && (() => bridge.go(app.va)) : "capa" in app && (app.capa === "empresa" ? () => bridge.openCompany() : () => bridge.open(app.capa as "ajustes")));
  return <article className="lb-pagina">
    <button type="button" className="lb-miga" onClick={() => abre({ en: "parte", id: p.parte, grupo: p.grupo })}>{nombreDe(p.parte)} · {p.grupo}</button>
    <h2>{p.titulo}</h2>
    {!p.cuerpo.slice(0, 2500).toLowerCase().includes(p.resumen.slice(0, 40).toLowerCase()) && <p className="lb-resumen">{p.resumen}</p>}
    {abreApp && <button type="button" className="pz-main" onClick={abreApp}>{txt("Abrir")}{" "}{p.titulo}</button>}
    <Texto texto={p.cuerpo} ir={ir} />
    {p.tecnico && <details className="lb-dentro"><summary>{txt("Por dentro")}</summary><Texto texto={p.tecnico} ir={ir} /></details>}
    {fuente && <button type="button" className="pz-second" onClick={() => abre({ en: "codigo", ruta: fuente[1]!, desde: Number(fuente[2] ?? 1) })}><Code2 size={17} aria-hidden="true" />{txt("Ver de dónde sale")}</button>}
    {p.mira.length > 0 && <section><h3 className="lb-grupo">{txt("Mira también")}</h3><ul className="lb-lista">{p.mira.map((m) => <Fila key={m.id} p={m} ir={ir} />)}</ul></section>}
    <nav className="lb-paso" aria-label={txt("Pasar página")}>{p.antes ? <button type="button" onClick={() => ir(p.antes!.id)}><small>{txt("Anterior")}</small><b>{p.antes.titulo}</b></button> : <span />}{p.luego && <button type="button" onClick={() => ir(p.luego!.id)}><small>{txt("Siguiente")}</small><b>{p.luego.titulo}</b></button>}</nav>
  </article>;
}
function Codigo({ ruta, desde, abre }: { ruta: string; desde: number; abre: (s: Sitio) => void }) {
  const inicio = Math.max(1, desde - 3), { dato, mal, otra } = useLee(`${ruta}:${desde}`, (s) => abreCodigo(ruta, inicio, s)); if (mal) return <Mal que={mal} otra={otra} />; if (!dato) return <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>;
  const ls = dato.texto.split("\n"), fin = dato.desde + ls.length;
  return <><p className="lb-pie">{ruta}{txt(". Líneas")}{" "}{dato.desde} {" "}{txt("a")}{" "}{fin - 1} {" "}{txt("de")}{" "}{dato.total}.</p><ol className="lb-codigo" start={dato.desde} style={{ counterReset: `l ${dato.desde - 1}` }} tabIndex={0} aria-label={txt("Código")}>{ls.map((l, i) => <li key={i} data-on={desde > 1 && dato.desde + i === desde ? true : undefined}>{l || " "}</li>)}</ol>
    <div className="pz-wrap">{dato.desde > 1 && <button type="button" className="pz-second" onClick={() => abre({ en: "codigo", ruta, desde: Math.max(1, dato.desde - 390) })}>{txt("Lo de antes")}</button>}{fin <= dato.total && <button type="button" className="pz-second" onClick={() => abre({ en: "codigo", ruta, desde: fin })}>{txt("Seguir")}</button>}</div></>;
}
function Bajar({ onClose }: { onClose: () => void }) {
  const { dato, mal } = useLee<Indice>("indice", abreIndice), [va, setVa] = useState(""), [malo, setMalo] = useState("");
  const pide = (id: ParteId | "todo") => { setVa(id); setMalo(""); bajaEbook(id).then(onClose, (e: unknown) => { setVa(""); setMalo(said(e)); }); };
  return <Hoja title={txt("Descargar como ebook")} onClose={onClose}><p className="pz-quiet">{txt("Se guarda en formato EPUB, para leerlo sin conexión en cualquier lector de libros.")}</p>{(mal || malo) && <p className="pz-error" role="alert">{mal || malo}</p>}
    <div className="es-menu">{dato && <button type="button" disabled={!!va} onClick={() => pide("todo")}><BookOpen size={20} />{va === "todo" ? txt("Preparando…") : txt("El libro entero")}</button>}{dato?.partes.map((p) => { const D = p.id === "recetas" ? ClipboardCheck : DIBUJO[p.id]; return <button key={p.id} type="button" disabled={!!va} onClick={() => pide(p.id)}><D size={20} />{va === p.id ? txt("Preparando…") : p.titulo}</button>; })}</div></Hoja>;
}
