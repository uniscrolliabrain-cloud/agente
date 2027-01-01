// NEO_V1 - viajar por lo que sabe la empresa: algo en el centro, lo que está unido a ello alrededor. Se toca para ir, y se le pregunta.
import { useCallback, useEffect, useMemo, useState } from "react";
import { txt } from "../../i18n";
import { ArrowLeft, Building2, FilePlus2, FileText, Hash, Lightbulb, PanelBottomOpen, User, type LucideIcon } from "lucide-react";
import { leeFichas, preguntaNeo, type FichaEnLista, type RespuestaNeo } from "../../api/archivos";
import { centro, LAZOS, parecidos, vecinos, type NodoNeo } from "../../../../../packages/domain/src/neo";
import { BrandMark } from "../../components/BrandMark";
import { Hoja, Pantalla } from "../piel-v1/Piel";
import { Hecho, Pedir, said, useAsk } from "../piel-v1/Pedir";
import EditarFicha from "./EditarFicha";
import { claveDe, diaLargo, type Pieza } from "./modelo";
import { enElTiempo, orbita, redDeFichas } from "./viaje";
import { Dibujo, Ficha, Tarjeta } from "./piezas";
import "./neo.css";

const SIGNO: Record<NodoNeo["clase"], LucideIcon> = { archivo: FileText, persona: User, empresa: Building2, tema: Lightbulb, etiqueta: Hash };
const QUE = (n: NodoNeo) => n.clase === "archivo" ? txt("Archivo") : LAZOS[n.clase];
type Vista = "orbita" | "hilos" | "tiempo";
const VISTAS: readonly [Vista, string][] = [["orbita", txt("Órbita")], ["hilos", txt("Hilos")], ["tiempo", txt("Tiempo")]];

export default function Neo({ piezas, onBack, onTaller }: { piezas: readonly Pieza[]; onBack: () => void; onTaller: (p: Pieza) => void }) {
  const [items, setItems] = useState<FichaEnLista[] | null>(null), [mal, setMal] = useState(""), [viaje, setViaje] = useState<string[]>([]), [vista, setVista] = useState<Vista>("orbita"), [abierta, setAbierta] = useState<Pieza | null>(null), [escribe, setEscribe] = useState<Pieza | null>(null), [faltan, setFaltan] = useState(false), [dicho, setDicho] = useState<RespuestaNeo | null>(null), ia = useAsk();
  const carga = useCallback((signal?: AbortSignal) => leeFichas(signal).then((r) => { setItems(r.items); setMal(""); }, (e) => { if (!signal?.aborted) setMal(said(e)); }), []);
  useEffect(() => { const c = new AbortController(); void carga(c.signal); return () => c.abort(); }, [carga]);
  const red = useMemo(() => redDeFichas(items ?? []), [items]), sinFicha = useMemo(() => { const con = new Set((items ?? []).filter((x) => x.ficha || x.propuesta).map((x) => x.clave)); return piezas.filter((p) => !p.de && !con.has(claveDe(p))); }, [items, piezas]);
  // Si lo que había en el centro ya no está, se vuelve a lo último que sí.
  const camino = viaje.filter((id) => red.nodos.has(id)), aqui = red.nodos.get(camino.at(-1) ?? "") ?? centro(red);
  const ve = (id: string) => { if (id === aqui?.id || !red.nodos.has(id)) return; const antes = camino.length ? camino : aqui ? [aqui.id] : []; setViaje(antes.includes(id) ? antes.slice(0, antes.indexOf(id) + 1) : [...antes, id].slice(-12)); };
  const abre = (id: string) => { const p = piezas.find((x) => claveDe(x) === id); if (p) setAbierta(p); else setMal(txt("Ese archivo no está entre los que tienes abiertos aquí.")); };
  const pregunta = (t: string) => { setDicho(null); setMal(""); void ia.run(async (s) => setDicho(await preguntaNeo(t, s)), setMal); };
  const { astros, resto } = useMemo(() => aqui ? orbita(red, aqui.id) : { astros: [], resto: 0 }, [red, aqui]);
  /** Un archivo se ve como es; lo demás lleva su signo. */
  const cara = (n: NodoNeo, size: number) => { const I = SIGNO[n.clase], p = n.clase === "archivo" ? piezas.find((x) => claveDe(x) === n.id) : undefined; return p ? <span className="nx-cara"><Dibujo pieza={p} /></span> : <i data-c={n.clase}><I size={size} aria-hidden="true" /></i>; };
  const uniones = aqui ? vecinos(red, aqui.id) : [];
  const linea = (n: NodoNeo, dice: string) => <button key={n.id} type="button" className="nx-linea" onClick={() => ve(n.id)}>{cara(n, 17)}<span><b>{n.nombre}</b><small>{dice}</small></span></button>;
  return (
    <Pantalla className="es-root pt-root nx-root">
      <header className="nx-head"><button type="button" className="pz-round" onClick={() => camino.length > 1 ? setViaje(camino.slice(0, -1)) : onBack()} aria-label={camino.length > 1 ? txt("Volver a lo anterior") : txt("Volver")}><ArrowLeft size={21} /></button><h1>{txt("Neo")}</h1>
        {aqui && <div className="nx-vistas" role="group" aria-label={txt("Cómo verlo")}>{VISTAS.map(([v, t]) => <button key={v} type="button" aria-pressed={v === vista} onClick={() => setVista(v)}>{t}</button>)}</div>}</header>
      <main className="nx-cielo">
        {!items && !mal && <p className="nx-vacio" role="status">{txt("Abriendo…")}</p>}
        {items && !aqui && <section className="nx-vacio"><BrandMark size={72} casa /><h2>{txt("Aún no hay nada que unir")}</h2><p>{txt("Neo une los archivos por lo que pone en sus fichas: personas, empresas y temas. Escribe la primera.")}</p><button type="button" className="pz-second" disabled={!sinFicha.length} onClick={() => setFaltan(true)}><FilePlus2 size={18} aria-hidden="true" />{txt("Escribir una ficha")}</button></section>}
        {aqui && vista === "orbita" && <div className="nx-orbita" key={aqui.id}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="50" rx="34" ry="34" /><ellipse cx="50" cy="50" rx="47" ry="46" />{astros.map((a) => <g key={a.nodo.id}><path data-propuesta={a.union.propuesta || undefined} d={`M50 50L${a.x} ${a.y}`} />{a.lejos.map((l, i) => <path key={i} data-lejos d={`M${a.x} ${a.y}L${l.x} ${l.y}`} />)}</g>)}</svg>
          {astros.flatMap((a) => a.lejos.map((l, i) => <i key={`${a.nodo.id}${i}`} className="nx-lejos" style={{ left: `${l.x}%`, top: `${l.y}%` }} aria-hidden="true" />))}
          <div className="nx-centro">{cara(aqui, 34)}<small>{QUE(aqui)}</small><h2>{aqui.nombre}</h2></div>
          {astros.map(({ nodo, union, x, y, quedan }) => <button key={nodo.id} type="button" className="nx-astro" style={{ left: `${x}%`, top: `${y}%` }} onClick={() => ve(nodo.id)} aria-label={txt("{tipo}: {nombre}. {aprobacion}{resto}", { tipo: QUE(nodo), nombre: nodo.nombre, aprobacion: union.propuesta ? txt("Sin aprobar. ") : "", resto: quedan ? txt("Lleva a {n} más.", { n: quedan }) : txt("No lleva a nada más.") })}>{cara(nodo, 20)}<b>{nodo.nombre}</b></button>)}
        </div>}
        {aqui && vista !== "orbita" && <div className="nx-aqui">{cara(aqui, 22)}<div><small>{QUE(aqui)}</small><h2>{aqui.nombre}</h2></div></div>}
        {aqui && vista === "hilos" && <ul className="nx-hilos">{uniones.map(({ nodo, union }) => <li key={nodo.id}>{linea(nodo, `${QUE(nodo)}${union.propuesta ? txt(" · sin aprobar") : ""}`)}<ul>{vecinos(red, nodo.id).filter((v) => v.nodo.id !== aqui.id).slice(0, 5).map((v) => <li key={v.nodo.id}>{linea(v.nodo, QUE(v.nodo))}</li>)}</ul></li>)}</ul>}
        {aqui && vista === "tiempo" && <ol className="nx-tiempo">{enElTiempo(red, aqui.id).map(({ nodo, por }) => <li key={nodo.id} data-yo={nodo.id === aqui.id || undefined}><time>{nodo.at ? diaLargo(nodo.at) : ""}</time>{linea(nodo, nodo.id === aqui.id ? txt("Estás aquí") : por.length ? `Comparte ${por.map((x) => x.nombre).slice(0, 3).join(", ")}` : txt("Archivo"))}</li>)}</ol>}
      </main>
      <footer className="nx-pie">
        {aqui && <div className="nx-mando"><p>{resto > 0 && vista === "orbita" ? <button type="button" onClick={() => setVista("hilos")}>{txt("Hay")}{" "}{resto} {" "}{txt("más. Verlos")}</button> : uniones.some((u) => u.union.propuesta) ? txt("La raya discontinua está sin aprobar.") : aqui.clase === "archivo" ? txt("Unido a {n} archivos", { n: parecidos(red, aqui.id).length }) : `En ${uniones.length} ${uniones.length === 1 ? "archivo" : "archivos"}`}</p>
          {sinFicha.length > 0 && <button type="button" onClick={() => setFaltan(true)}>{sinFicha.length} {" "}{txt("sin ficha")}</button>}
          {aqui.clase === "archivo" && <button type="button" onClick={() => abre(aqui.id)}><PanelBottomOpen size={18} aria-hidden="true" />{txt("Abrir")}</button>}</div>}
        {mal && <p className="pz-error" role="alert">{mal} {!items && <button type="button" onClick={() => void carga()}><u>{txt("Probar otra vez")}</u></button>}</p>}
        <Pedir hint={txt("Pregunta a Neo")} busy={ia.busy} onAsk={pregunta} onStop={ia.stop}>{dicho && <Hecho actions={<><button type="button" className="pz-second" onClick={() => setDicho(null)}>{txt("Cerrar")}</button></>}><p className="nx-dice">{dicho.respuesta}</p>{dicho.fuentes.length > 0 && <ul className="nx-fuentes" aria-label={txt("De dónde sale")}>{dicho.fuentes.map((f, i) => <li key={i}><button type="button" onClick={() => red.nodos.has(f.clave) ? ve(f.clave) : abre(f.clave)}><b>{f.nombre}</b><small>{f.dice}</small></button></li>)}</ul>}</Hecho>}</Pedir>
      </footer>
      {faltan && <Hoja title={txt("Sin ficha")} onClose={() => setFaltan(false)}><p className="pz-quiet">{txt("Neo aún no sabe con qué unirlos.")}</p><div className="pt-lista">{sinFicha.slice(0, 60).map((p) => <Tarjeta key={p.clave} pieza={p} onAbrir={(x) => { setFaltan(false); setEscribe(x); }} />)}</div></Hoja>}
      {abierta && <Ficha pieza={abierta} onClose={() => { setAbierta(null); void carga(); }} onTaller={onTaller} />}
      {escribe && <EditarFicha pieza={escribe} onClose={() => setEscribe(null)} onGuardada={() => { const id = claveDe(escribe); void carga().then(() => setViaje((v) => [...v, id])); }} />}
    </Pantalla>
  );
}
