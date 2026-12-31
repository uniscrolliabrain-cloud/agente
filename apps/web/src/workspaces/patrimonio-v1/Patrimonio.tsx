// PATRIMONIO_V1 - la portada del patrimonio: grafo, colecciones, historial, lo reciente y las propuestas de cambio.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { txt, txtDato } from "../../i18n";
import { ChevronRight, CirclePlus, Folder, GitBranch, GitPullRequest, Images, Library } from "lucide-react";
import { createFolder, listDrive, type DriveItem } from "../../api/espacio";
import { COLLECTIONS, listMedia } from "../../api/mediateca";
import { leePermisos, type PedidoPermiso } from "../../api/archivos";
import { leerPatrimonio, type EstadoPatrimonio } from "../../api/patrimonio";
import { useAppBridge } from "../../lib/app-bridge";
import { dayOf } from "../drive-v1/modelo";
import { Hoja, Pantalla } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { Pedidos } from "../permisos-v1/Permisos";
import AccionesPiezas from "./AccionesPiezas";
import Archivos from "./Archivos";
import Grafo from "./Grafo";
import { cuantos, deDrive, deEmpresa, historial, ordena, type Filtro, type Pieza } from "./modelo";
import { Cabeza, Dibujo, Ficha, Pestanas, Tarjeta } from "./piezas";
import Neo from "./Neo";
import Propuesta, { DICHO } from "./Propuesta";
import Sala from "./Sala";
import Taller from "./Taller";
import { petalo, quien, AGENTES } from "./taller";
import "../piel-v1/espacio.css";
import "./patrimonio.css";
import "./neo.css";

type Parte = "archivos" | "colecciones" | "grafo" | "historial";
const PARTES: readonly (readonly [Parte, string])[] = [["archivos", txt("Archivos")], ["colecciones", txt("Colecciones")], ["grafo", txt("Grafo")], ["historial", txt("Historial")]];

export default function Patrimonio() {
  const bridge = useAppBridge(), [parte, setParte] = useState<Exclude<Parte, "archivos">>("grafo"), [lista, setLista] = useState<Filtro | null>(null), [propuesta, setPropuesta] = useState<string | null>(null), [abierta, setAbierta] = useState<Pieza | null>(null), [nueva, setNueva] = useState(false), [taller, setTaller] = useState<Pieza | null>(null), [elige, setElige] = useState(false), [neo, setNeo] = useState(false), [sala, setSala] = useState(false), [pedidos, setPedidos] = useState<PedidoPermiso[]>([]);
  const [piezas, setPiezas] = useState<Pieza[]>([]), [carpetas, setCarpetas] = useState<DriveItem[]>([]), [git, setGit] = useState<EstadoPatrimonio | null>(null), [avisoGit, setAvisoGit] = useState(""), [cargando, setCargando] = useState(true), [aviso, setAviso] = useState(""), curso = useRef<AbortController | null>(null);
  const carga = useCallback(async () => {
    curso.current?.abort(); const c = curso.current = new AbortController(); setCargando(true);
    const [mio, raiz, empresa, versiones, permisos] = await Promise.allSettled([listDrive({ vista: "recientes" }, c.signal), listDrive({}, c.signal), listMedia(c.signal), leerPatrimonio(c.signal), leePermisos(null, c.signal)]);
    if (c.signal.aborted) return;
    setPiezas([...(mio.status === "fulfilled" ? mio.value.items.map(deDrive) : []), ...(empresa.status === "fulfilled" ? empresa.value.items.map(deEmpresa) : [])]);
    setCarpetas(raiz.status === "fulfilled" ? raiz.value.items.filter((n) => n.kind === "carpeta") : []);
    setPedidos(permisos.status === "fulfilled" ? permisos.value.pedidos : []);
    setGit(versiones.status === "fulfilled" ? versiones.value : null); setAvisoGit(versiones.status === "rejected" ? said(versiones.reason) : "");
    // Si falta una parte se dice cuál: media lista no es la lista entera.
    const faltan = [mio.status === "rejected" || raiz.status === "rejected" ? txt("tu Drive") : "", empresa.status === "rejected" ? txt("Conocimiento") : "", permisos.status === "rejected" ? txt("los permisos de tus agentes") : ""].filter(Boolean);
    setAviso(faltan.length ? txt("No he podido abrir {faltan}. Lo que ves no está completo.", { faltan: faltan.join(txt(" ni ")) }) : ""); setCargando(false);
  }, []);
  useEffect(() => { void carga(); return () => curso.current?.abort(); }, [carga]);
  const recientes = useMemo(() => ordena(piezas, "fecha", true).slice(0, 4), [piezas]), dias = useMemo(() => historial(piezas), [piezas]), documentos = useMemo(() => ordena(piezas.filter((p) => p.tipo === "documentos"), "fecha", true).slice(0, 30), [piezas]);
  if (propuesta) return <Propuesta id={propuesta} onBack={() => { setPropuesta(null); void carga(); }} />;
  if (taller) return <Taller pieza={taller} onBack={() => setTaller(null)} onPropuesta={(id) => { setTaller(null); setPropuesta(id); }} />;
  if (sala) return <Sala onBack={() => { setSala(false); void carga(); }} onPropuesta={setPropuesta} />;
  if (neo) return <Neo piezas={piezas} onBack={() => setNeo(false)} onTaller={setTaller} />;
  if (lista) return <Archivos piezas={piezas} cargando={cargando} aviso={aviso} inicio={lista} onBack={() => setLista(null)} onRefrescar={() => void carga()} onTaller={setTaller} />;
  const pendientes = git?.propuestas.filter((p) => p.estado === "esperando") ?? [], principal = git?.ramas.find((r) => r.principal), cambios = git?.ramas.reduce((s, r) => s + r.cambios, 0) ?? 0;
  const propuestas = (cuales: EstadoPatrimonio["propuestas"]) => cuales.map((p) => <button key={p.id} type="button" className="pt-aviso" onClick={() => setPropuesta(p.id)}><i><GitPullRequest size={20} /></i><span><b>{p.titulo}</b><small>{p.autor} · {DICHO[p.estado]}</small></span><ChevronRight size={19} aria-hidden="true" /></button>);
  return (
    <Pantalla className="es-root pt-root">
      <Cabeza titulo="Patrimonio" grande onBack={() => bridge?.go("today")} />
      <div className="pt-lema"><p>{txt("La memoria de trabajo de tu empresa.")}</p>{principal && git && <span className="pt-rama"><b><GitBranch size={16} aria-hidden="true" />{principal.nombre}</b><small>{git.ramas.length} {git.ramas.length === 1 ? txt("rama") : txt("ramas")} · {cambios} {cambios === 1 ? txt("cambio") : txt("cambios")}</small></span>}</div>
      <Pestanas nombre={txt("Partes del patrimonio")} todas={PARTES} abierta={parte} onAbrir={(p) => p === "archivos" ? setLista({}) : setParte(p)} />
      <div className="pt-body">
        {aviso && <p className="pz-error" role="alert">{aviso} <button type="button" onClick={() => void carga()}><u>{txt("Probar otra vez")}</u></button></p>}
        {parte === "grafo" && <>
          <Pedidos pedidos={pedidos} onCambio={setPedidos} />
          <Grafo piezas={piezas} cargando={cargando} onAbrir={setLista} />
          <button type="button" className="nx-puerta" onClick={() => setNeo(true)}><span><b>{txt("Neo")}</b><small>{txt("Viaja de un archivo a otro por lo que tienen en común.")}</small></span><svg width="150" height="110" viewBox="0 0 150 110" aria-hidden="true"><g fill="none" stroke="#fff" strokeOpacity=".35"><ellipse cx="80" cy="55" rx="62" ry="24" transform="rotate(-18 80 55)" /><ellipse cx="80" cy="55" rx="38" ry="42" /></g><circle cx="80" cy="55" r="13" fill="#fff" /><circle cx="24" cy="66" r="6" fill="#ecc878" /><circle cx="107" cy="25" r="5" fill="#d9c8f5" /><circle cx="118" cy="66" r="7" fill="#c9a5ff" /></svg></button>
          <button type="button" className="tl-puerta" onClick={() => setElige(true)}><svg width="76" height="76" viewBox="-108 -108 216 216" aria-hidden="true">{AGENTES.map((a, i) => <path key={a} d={petalo(98)} transform={`rotate(${i * 360 / AGENTES.length})`} fill={quien(a).color} />)}</svg><span><b>{txt("Siete versiones")}</b><small>{txt("Un documento, siete agentes. Se puntúan y te quedas con lo mejor de cada uno.")}</small></span></button>
          <button type="button" className="pt-aviso" onClick={() => setSala(true)}><i><Library size={20} /></i><span><b>{txt("Sala")}</b><small>{txt("Pregunta, une, decide y pon al equipo a trabajar.")}</small></span><ChevronRight size={19} aria-hidden="true" /></button>
          {propuestas(pendientes)}
          <div className="pt-titulo"><h2>{txt("Recientes")}{piezas.length > 0 && <span>{piezas.length}</span>}</h2><button type="button" onClick={() => setLista({})}>{txt("Ver todo")}<ChevronRight size={18} aria-hidden="true" /></button></div>
          <div className="pt-lista">{recientes.map((p) => <Tarjeta key={p.clave} pieza={p} onAbrir={setAbierta} />)}</div>
          {!cargando && !piezas.length && !aviso && <p className="pz-quiet">{txt("Aún no hay archivos. Lo que subas a Drive o a Conocimiento saldrá aquí.")}</p>}
        </>}
        {parte === "colecciones" && <div className="pt-colecciones">
          {COLLECTIONS.map((c) => ({ ...c, n: piezas.filter((p) => p.coleccion === c.id) })).filter((c) => c.n.length).map((c) => <button key={c.id} type="button" onClick={() => setLista({ coleccion: c.id })}><span className="pt-pila">{c.n.slice(0, 3).map((p) => <Dibujo key={p.clave} pieza={p} />)}</span><b>{c.label}</b><small><Images size={14} aria-hidden="true" />{cuantos(c.n.length)}</small></button>)}
          {carpetas.map((f) => <button key={f.id} type="button" onClick={() => bridge?.go("drive", f.id)}><span className="pt-pila"><i><Folder size={30} /></i></span><b>{f.name}</b><small>{txt("Carpeta de tu Drive")}</small></button>)}
          {!cargando && !aviso && !carpetas.length && !piezas.some((p) => p.coleccion) && <p className="pz-quiet">{txt("Todavía no hay colecciones.")}</p>}
        </div>}
        {parte === "historial" && <>
          {avisoGit ? <p className="pz-error" role="alert">{txt("No he podido leer las versiones.")}{" "}{avisoGit}</p> : git ? propuestas(git.propuestas) : !cargando && <p className="pt-nota"><GitBranch size={18} aria-hidden="true" />{txt("Las ramas y las propuestas de cambio aún no están conectadas. Mientras, aquí ves cuándo se guardó y cuándo cambió cada archivo.")}</p>}
          {dias.map(([dia, sucesos]) => <section key={dia} className="pt-dia"><h2>{dia}</h2><ol>{sucesos.map((s) => <li key={s.clave} data-que={s.que}><button type="button" onClick={() => setAbierta(s.pieza)}><small>{txtDato(s.que)} · {dayOf(s.at)}</small><b>{s.pieza.nombre}</b></button></li>)}</ol></section>)}
        </>}
        {parte !== "historial" && <button type="button" className="pt-oro" onClick={() => setNueva(true)}><CirclePlus size={21} aria-hidden="true" />{txt("Nueva colección")}</button>}
      </div>
      <AccionesPiezas piezas={ordena(piezas, "fecha", true)} crear={{ dice: txt("Nueva colección"), haz: () => setNueva(true) }} onEditar={setAbierta} onCambio={() => void carga()} />
      {nueva && <Nueva onClose={() => setNueva(false)} onHecha={() => { setNueva(false); setParte("colecciones"); void carga(); }} />}
      {elige && <Hoja title={txt("¿De qué documento?")} onClose={() => setElige(false)}><div className="pt-lista">{documentos.map((p) => <Tarjeta key={p.clave} pieza={p} onAbrir={(x) => { setElige(false); setTaller(x); }} />)}</div>{!documentos.length && <p className="pz-quiet">{txt("Aún no hay documentos.")}</p>}</Hoja>}
      {abierta && <Ficha pieza={abierta} onClose={() => setAbierta(null)} onTaller={setTaller} />}
    </Pantalla>
  );
}
function Nueva({ onClose, onHecha }: { onClose: () => void; onHecha: () => void }) {
  const [nombre, setNombre] = useState(""), [bad, setBad] = useState(""), [ocupado, setOcupado] = useState(false);
  const crea = async () => { setOcupado(true); setBad(""); try { await createFolder(nombre.trim(), null); onHecha(); } catch (e) { setBad(said(e)); setOcupado(false); } };
  return <Hoja title={txt("Nueva colección")} onClose={onClose}><form style={{ display: "contents" }} onSubmit={(e) => { e.preventDefault(); if (nombre.trim() && !ocupado) void crea(); }}><label className="pz-field"><span>{txt("Nombre")}</span><input value={nombre} maxLength={160} onChange={(e) => setNombre(e.target.value)} /></label><p className="pz-quiet">{txt("Se guarda como una carpeta en tu Drive. Solo la ves tú hasta que la compartas.")}</p>{bad && <p className="pz-error" role="alert">{bad}</p>}<button type="submit" className="pt-oro" disabled={ocupado || !nombre.trim()}>{txt("Crear")}</button></form></Hoja>;
}
