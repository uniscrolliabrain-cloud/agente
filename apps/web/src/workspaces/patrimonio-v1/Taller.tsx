// TALLER_V1 - el taller de un archivo: siete versiones, una por agente. Notas, comparar, montar y flujo.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, Blend, Flower2, GitCompareArrows, Route, Sparkles } from "lucide-react";
import { leerTanda, pedirTanda, type Tanda, type VersionAgente } from "../../api/tandas";
import { BrandMark } from "../../components/BrandMark";
import { Hoja, Pantalla } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import type { Pieza } from "./modelo";
import Montar from "./Montar";
import Recorrido from "./Recorrido";
import { AGENTES, cambios, enNota, mejor, pasa, petalo, quien, radio } from "./taller";
import "./taller.css";

type Modo = "notas" | "comparar" | "montar" | "flujo";
const MODOS = [["notas", "Notas", Flower2], ["comparar", "Comparar", GitCompareArrows], ["montar", "Montar", Blend], ["flujo", "Flujo", Route]] as const;

export function Cara({ id, size = 40 }: { id: string; size?: number }) {
  const q = quien(id);
  return <span className="tl-cara" style={{ "--c": q.color, width: size, height: size, fontSize: size * .42 } as CSSProperties} aria-hidden="true">{q.foto ? <img src={`/equipo/${q.foto}.webp`} alt="" draggable={false} /> : q.nombre[0]}</span>;
}
export default function Taller({ pieza, onBack, onPropuesta }: { pieza: Pieza; onBack: () => void; onPropuesta: (id: string) => void }) {
  const [tanda, setTanda] = useState<Tanda | null | "sin_conectar" | undefined>(undefined), [modo, setModo] = useState<Modo>("notas"), [elegido, setElegido] = useState(""), [bad, setBad] = useState(""), [pide, setPide] = useState(false), [ocupado, setOcupado] = useState(false);
  const pon = useCallback((t: Tanda | null | "sin_conectar") => { setTanda(t); if (t && t !== "sin_conectar") setElegido((e) => t.versiones.some((v) => v.agente === e) ? e : mejor(t)?.agente ?? t.versiones[0]?.agente ?? ""); }, []);
  useEffect(() => { const c = new AbortController(); leerTanda(pieza.clave, c.signal).then((t) => { if (!c.signal.aborted) pon(t); }, (e) => { if (!c.signal.aborted) setBad(said(e)); }); return () => c.abort(); }, [pieza.clave, pon]);
  const hay = tanda && tanda !== "sin_conectar" ? tanda : null;
  const encarga = async () => { setOcupado(true); setBad(""); try { pon(await pedirTanda(pieza.clave, AGENTES)); } catch (e) { setBad(said(e)); } finally { setOcupado(false); setPide(false); } };
  return (
    <Pantalla className="es-root tl-root">
      <div className="tl-escena" data-corta={hay && modo !== "notas" ? true : undefined}>
        <svg className="tl-hilos" viewBox="0 0 390 420" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 330C90 250 150 390 250 280S360 90 420 60" /><path d="M-20 350C100 270 170 400 270 290S370 120 420 80" /><path d="M-20 372C110 292 190 410 290 302S380 150 420 104" /></svg>
        <header><button type="button" className="tl-vuelve" onClick={onBack} aria-label="Volver"><ArrowLeft size={21} /></button><div><h1>{hay && modo === "montar" ? "Monta la tuya" : hay && modo === "flujo" ? "El recorrido" : hay && modo === "comparar" ? "Cara a cara" : "Siete versiones"}</h1><p>{pieza.nombre}</p></div></header>
        {(!hay || modo === "notas") && <Roseta tanda={hay} elegido={elegido} onElegir={setElegido} />}
        {hay && <nav className="tl-modos" aria-label="Partes del taller">{MODOS.map(([id, t, I]) => <button key={id} type="button" aria-current={modo === id ? "page" : undefined} onClick={() => setModo(id)}><I size={18} aria-hidden="true" />{t}</button>)}</nav>}
      </div>
      <div className="tl-cuerpo">
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        {tanda === undefined && !bad && <p className="pz-quiet" role="status">Abriendo…</p>}
        {tanda === "sin_conectar" && <div className="tl-vacio"><h2>El taller aún no está conectado</h2><p>Aquí saldrán siete versiones de este archivo, una por agente, cada una con su nota. Falta la parte del servidor.</p></div>}
        {tanda === null && <div className="tl-vacio"><h2>Un archivo, siete miradas</h2><p>Cada agente escribe su versión en su propia rama. El original no se toca.</p><button type="button" className="pt-oro" onClick={() => setPide(true)}><Sparkles size={20} aria-hidden="true" />Pedir las siete</button></div>}
        {hay && modo === "notas" && <Detalle tanda={hay} v={hay.versiones.find((v) => v.agente === elegido)} />}
        {hay && modo === "comparar" && <Comparar tanda={hay} inicio={elegido} />}
        {hay && modo === "montar" && <Montar tanda={hay} onPropuesta={onPropuesta} />}
        {hay && modo === "flujo" && <Recorrido key={hay.revision} tanda={hay} onGuardado={pon} />}
      </div>
      {pide && <Hoja title="¿Pedir las siete?" onClose={() => setPide(false)}><p className="pz-quiet">Trabajan siete agentes y gasta como siete encargos. Cuando acaben, cada versión tendrá su nota.</p><button type="button" className="pt-oro" disabled={ocupado} onClick={() => void encarga()}>{ocupado ? "Encargando…" : "Sí, pedirlas"}</button></Hoja>}
    </Pantalla>
  );
}
/** Siete pétalos: el largo es la nota y el aro, la mínima. Gira hasta poner arriba a quien se toca. */
function Roseta({ tanda, elegido, onElegir }: { tanda: Tanda | null; elegido: string; onElegir: (id: string) => void }) {
  const lista: Pick<VersionAgente, "agente" | "nota" | "estado">[] = tanda?.versiones ?? AGENTES.map((agente) => ({ agente, nota: null, estado: "trabajando" })), paso = 360 / Math.max(1, lista.length), sitio = Math.max(0, lista.findIndex((v) => v.agente === elegido));
  const giro = useRef(0), antes = useRef(0);
  // Por el camino corto: del último al primero avanza uno, no da la vuelta entera.
  if (antes.current !== sitio) { const n = lista.length, d = ((sitio - antes.current) % n + n) % n; giro.current -= (d > n / 2 ? d - n : d) * paso; antes.current = sitio; }
  const minima = tanda?.flujo.minima, g = giro.current;
  return (
    <div className="tl-roseta" style={{ "--giro": `${g}deg` } as CSSProperties}>
      <svg viewBox="-170 -170 340 340" aria-hidden="true">
        {[7, 10].map((n) => <circle key={n} r={radio(n)} className="tl-aro" />)}
        <g className="tl-gira">{lista.map((v, i) => { const q = quien(v.agente), vale = minima !== undefined && pasa(v, minima); return <g key={v.agente} transform={`rotate(${i * paso})`}><path className="tl-petalo" data-vale={vale || undefined} data-on={(tanda && v.agente === elegido) || undefined} style={{ "--c": q.color, animationDelay: `${i * 60}ms` } as CSSProperties} d={petalo(v.nota === null ? 62 : radio(v.nota))} /></g>; })}</g>
        {minima !== undefined && <><circle r={radio(minima)} className="tl-minima" /><circle r="25" className="tl-corazon" /></>}
      </svg>
      <span className="tl-emblema"><BrandMark size={28} casa /></span>
      {lista.map((v, i) => { const q = quien(v.agente); return <button key={v.agente} type="button" className="tl-voz" disabled={!tanda} aria-pressed={tanda ? v.agente === elegido : undefined} aria-label={`${q.nombre}${tanda ? `, nota ${enNota(v.nota)}` : ""}`} style={{ "--a": `${i * paso}deg` } as CSSProperties} onClick={() => onElegir(v.agente)}><Cara id={v.agente} size={46} />{tanda && <b data-no={!pasa(v, tanda.flujo.minima) || undefined}>{enNota(v.nota)}</b>}</button>; })}
    </div>
  );
}
function Detalle({ tanda, v }: { tanda: Tanda; v: VersionAgente | undefined }) {
  if (!v) return null;
  const q = quien(v.agente), vale = pasa(v, tanda.flujo.minima), sops = (tanda.flujo.sops[v.agente] ?? []).map((id) => tanda.sops.find((s) => s.id === id)?.nombre ?? id);
  return (
    <article className="tl-detalle" key={v.agente} style={{ "--c": q.color } as CSSProperties}>
      <header><strong>{enNota(v.nota)}</strong><div><h2>{q.nombre}</h2><p>{v.estado === "trabajando" ? "Todavía trabaja" : v.estado === "fallo" ? "No ha podido terminar" : v.nota === null ? "Sin nota: no puede pasar" : vale ? `Pasa. La mínima es ${enNota(tanda.flujo.minima)}` : `No llega a ${enNota(tanda.flujo.minima)}`}</p></div></header>
      {v.juicio && <p className="tl-juicio">{v.juicio}</p>}
      {v.criterios.length > 0 && <dl className="tl-criterios">{v.criterios.map((c) => <div key={c.nombre}><dt>{c.nombre}</dt><dd>{enNota(c.nota)}</dd><i><u style={{ width: `${c.nota * 10}%` }} /></i></div>)}</dl>}
      <div className="tl-papel">{tanda.partes.map((p, i) => v.textos[p.id] && <p key={p.id} data-titulo={i === 0 || undefined}>{v.textos[p.id]}</p>)}</div>
      <footer><code>{v.rama}</code>{sops.map((s) => <span key={s}>{s}</span>)}</footer>
    </article>
  );
}
function Comparar({ tanda, inicio }: { tanda: Tanda; inicio: string }) {
  const otra = tanda.versiones.find((v) => v.agente !== inicio)?.agente ?? "", [a, setA] = useState(""), [b, setB] = useState(inicio || otra);
  const texto = (id: string, parte: string) => id ? tanda.versiones.find((v) => v.agente === id)?.textos[parte] ?? "" : tanda.partes.find((p) => p.id === parte)?.original ?? "", nombre = (id: string) => id ? quien(id).nombre : "Original";
  const fila = (valor: string, pon: (x: string) => void, titulo: string, original: boolean, no: string) => <div className="tl-fila" role="group" aria-label={titulo}><span>{titulo}<b>{nombre(valor)}</b></span><div>{original && <button type="button" aria-label="Original" aria-pressed={!valor} onClick={() => pon("")}><i className="tl-original">O</i></button>}{tanda.versiones.map((v) => <button key={v.agente} type="button" disabled={v.agente === no} aria-label={quien(v.agente).nombre} aria-pressed={valor === v.agente} onClick={() => pon(v.agente)}><Cara id={v.agente} size={36} /></button>)}</div></div>;
  return <>
    {fila(a, setA, "De", true, b)}{fila(b, setB, "A", false, a)}
    <div className="tl-papel tl-cambios" style={{ "--c": quien(b).color } as CSSProperties}>{tanda.partes.map((p) => <section key={p.id}><h3>{p.titulo}</h3><p>{cambios(texto(a, p.id), texto(b, p.id)).map((t, i) => t.que === "fuera" ? <del key={i}>{t.texto} </del> : t.que === "nuevo" ? <ins key={i}>{t.texto} </ins> : <span key={i}>{t.texto} </span>)}</p></section>)}</div>
    <p className="pz-quiet">Tachado, lo que quita {nombre(b)}. En color, lo que pone.</p>
  </>;
}
