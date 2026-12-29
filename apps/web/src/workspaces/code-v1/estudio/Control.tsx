// ESTUDIO_CONTROL_V1 - el control de la fábrica: qué toca, el plan, las piezas, lo que falta, las recetas y quién hace qué. Sale de agntia-gaming.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Check, Circle, CircleDot, Clock, MessageSquare, RefreshCw } from "lucide-react";
import type { Control as Todo, HalladoControl, PasoControl } from "../../../../../../packages/domain/src/estudio/tipos";
import { buscaControl, control } from "./api";
import { Campo } from "./piezas";
import type { EstudioVivo } from "./useEstudio";

const VER = [["hoy", "Hoy"], ["plan", "Plan"], ["piezas", "Piezas"], ["movimientos", "Movimientos"], ["falta", "Falta"], ["bajar", "Por bajar"], ["recetas", "Recetas"], ["equipo", "Equipo"], ["utensilios", "Utensilios"], ["puntos", "Puntos de control"], ["aspectos", "Cómo va"]] as const;
type Que = (typeof VER)[number][0];
const NIVEL = ["idea", "preparado", "hecho, sin probar en tu móvil", "probado en tu móvil", "redondo"];
/** Hecho, en marcha, toca (se puede empezar) o espera (le falta algo antes). */
export const comoVa = (p: PasoControl, todos: readonly PasoControl[]) => p.estado === "hecho" || p.estado === "en marcha" ? p.estado : p.necesita.every((n) => todos.find((x) => x.id === n)?.estado === "hecho") ? "toca" : "espera";

function Fila({ titulo, nota, datos, icono, boton }: { titulo: string; nota?: string; datos: readonly (readonly [string, ReactNode])[]; icono?: ReactNode; boton?: ReactNode }) {
  const [abre, setAbre] = useState(false);
  return <li><button type="button" className="agest-fila" aria-expanded={abre} onClick={() => setAbre(!abre)}>{icono}<span><b style={abre ? { whiteSpace: "normal" } : undefined}>{titulo}</b>{nota && <small>{nota}</small>}</span></button>
    {abre && <div className="agest-detalle"><dl className="agest-datos">{datos.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{boton && <div className="agest-botones">{boton}</div>}</div>}</li>;
}
export default function Control({ e, onEscribe }: { e: EstudioVivo; onEscribe?: (texto: string) => void }) {
  const [t, setT] = useState<Todo | null>(null), [ver, setVer] = useState<Que>("hoy"), [mal, setMal] = useState(false), falla = e.falla;
  const lee = useCallback(() => { setMal(false); void control().then(setT, (x) => { setMal(true); falla(x); }); }, [falla]); useEffect(lee, [lee]);
  if (!t) return mal ? <div className="agest-botones"><button type="button" onClick={lee}><RefreshCw size={16}/>Probar otra vez</button></div> : <p className="agest-nota">Leyendo agntia-gaming…</p>;
  const pasos = t.plan.fases.flatMap((f) => f.pasos), hechos = pasos.filter((p) => p.estado === "hecho").length, abierta = t.plan.fases.findIndex((f) => f.pasos.some((p) => p.estado !== "hecho")), tocan = t.plan.fases.slice(Math.max(0, abierta), abierta + 2).flatMap((f) => f.pasos).filter((p) => ["toca", "en marcha"].includes(comoVa(p, pasos)));
  const pide = (texto: string, como = "Pedírselo al chat") => onEscribe && <button type="button" data-main onClick={() => { onEscribe(texto); }}><MessageSquare size={16}/>{como}</button>;
  const paso = (p: PasoControl) => { const va = comoVa(p, pasos), mio = p.hace.includes("Alfonso"); return <Fila key={p.id} titulo={`${p.id} · ${p.que}`} nota={`${mio ? "Te toca a ti" : p.hace} · ${p.donde}`} icono={va === "hecho" ? <Check size={18}/> : va === "espera" ? <Clock size={18}/> : va === "en marcha" ? <CircleDot size={18}/> : <Circle size={18}/>}
    datos={[["Quién", p.hace], ["Dónde", p.donde], ["Cómo", p.con], ["Cuándo", p.necesita.length ? `Después de ${p.necesita.join(", ")}` : "Ya"], ["Qué sale", p.sale], ["Vale si", p.control], ["Está", va]]}
    boton={va !== "hecho" && va !== "espera" && (mio ? pide(`Agntia-gaming, paso ${p.id} (${p.que}). Lo he hecho y digo: `, "Contarlo en el chat") : pide(`En el repo agntia-gaming, haz el paso ${p.id} del plan: ${p.que}. Lee antes AGENTS.md y CONTROL.md, trabaja en una rama y enséñame el resultado antes de darlo por hecho.`))}/>; };
  return <><div className="agest-opciones agest-fijas" role="group" aria-label="Qué ver">{VER.map(([k, n]) => <button key={k} type="button" aria-pressed={ver === k} onClick={() => setVer(k)}>{n}</button>)}<button type="button" aria-label="Leer otra vez" onClick={lee}><RefreshCw size={16}/></button></div>
    {ver === "hoy" && <><div className="agest-caja"><b>{hechos} de {pasos.length} pasos hechos</b><progress max={pasos.length} value={hechos} aria-label="Pasos hechos"/><p className="agest-nota">{t.plan.estamos}</p></div><b>Toca ahora</b><ul className="agest-lista">{tocan.map(paso)}</ul></>}
    {ver === "plan" && t.plan.fases.map((f) => <section key={f.id} className="agest-caja"><b>{f.id} · {f.nombre}</b><p className="agest-nota">{f.cuando}. {f.objetivo}<br/>Se pasa a la siguiente cuando: {f.puerta}</p><ul className="agest-lista">{f.pasos.map(paso)}</ul></section>)}
    {(ver === "piezas" || ver === "movimientos") && <Buscar key={ver} que={ver} total={t.cuantas[ver]} falla={falla} pide={pide}/>}
    {ver === "falta" && <ul className="agest-lista">{t.faltan.map((x) => <Fila key={x.id} titulo={x.que} nota={`${x.clase} · ${x.estado}`} datos={[["Para", x.para], ["Cómo", x.como], ["Con", x.con], ["Quién", x.quien], ["En el paso", x.paso]]} boton={pide(`En agntia-gaming falta «${x.que}» (${x.id}). Mira antes si ya hay algo parecido con ./estudio buscar, y si no, dime cómo conseguirlo.`)}/>)}</ul>}
    {ver === "bajar" && <ul className="agest-lista">{t.descargas.map((x) => <Fila key={x.id} titulo={x.que} nota={`${x.estado} · ${x.tamano}`} datos={[["Quién", x.quien], ["Cómo", x.como], ["Dónde se guarda", x.donde], ["Licencia", x.licencia], ["Se comprueba", x.comprobar], ["En el paso", x.paso], ["Web", <a key="w" href={x.web} target="_blank" rel="noreferrer">{x.web}</a>]]}/>)}</ul>}
    {ver === "recetas" && <ul className="agest-lista">{t.recetas.map((x) => <Fila key={x.id} titulo={x.nombre} nota={x.plato} datos={[["Ingredientes", x.ingredientes.map((i) => i.que).join(", ")], ["Pasos", <ol key="p">{x.pasos.map((p) => <li key={p}>{p}</li>)}</ol>], ["Equipo", x.equipo.join(", ")], ["Está en su punto si", x.punto], ["Se quema si", x.se_quema]]} boton={pide(`Haz la receta «${x.nombre}» (${x.id}) de agntia-gaming. Quiero: `, "Cocinarla en el chat")}/>)}</ul>}
    {ver === "equipo" && <>{([["personas", "Personas"], ["agentes", "Agentes"], ["maquinas", "Máquinas"]] as const).map(([k, n]) => <section key={k} className="agest-caja"><b>{n}</b><ul className="agest-lista">{t.equipo[k].map((x) => <Fila key={x.quien} titulo={x.quien} nota={x.papel} datos={[["Hace", x.hace.join(". ")], ["No hace", x.no_hace?.join(". ")], ["Límite", x.limite]]}/>)}</ul></section>)}<section className="agest-caja"><b>Quién decide qué</b><ul className="agest-lista">{t.equipo.reparto.map((x) => <Fila key={x.trabajo} titulo={x.trabajo} nota={`Lo aprueba ${x.aprueba}`} datos={[["Lo pide", x.pide], ["Lo hace", x.hace], ["Lo revisa", x.revisa], ["Lo aprueba", x.aprueba]]}/>)}</ul></section></>}
    {ver === "utensilios" && <ul className="agest-lista">{t.utensilios.map((x) => <Fila key={x.id} titulo={x.que} nota={`${x.tipo} · ${x.quien}`} datos={[["Dónde", x.donde], ["Quién", x.quien], ["Cuándo", x.cuando], ["Cómo", x.como], ["Qué sale", x.sale], ["Probado", x.probado]]}/>)}</ul>}
    {ver === "puntos" && <ul className="agest-lista">{t.controles.map((x) => <Fila key={x.id} titulo={`${x.id} · ${x.nombre}`} nota={x.cuando} datos={[["Se mira", x.mira], ["Decide", x.decide], ["Si no", x.si_no]]}/>)}</ul>}
    {ver === "aspectos" && <ul className="agest-lista">{t.aspectos.map((x) => <Fila key={x.id} titulo={x.nombre} nota={`${x.nivel} de 4 · ${NIVEL[x.nivel] ?? ""}`} datos={[["Hoy", x.hoy], ["Queremos", x.meta], ["Falta", x.falta], ["Quién", x.dueno], ["Dónde", x.donde]]}/>)}</ul>}
    <p className="agest-nota">Leído de agntia-gaming a las {new Date(t.leido).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}.</p></>;
}
function Buscar({ que, total, falla, pide }: { que: "piezas" | "movimientos"; total: number; falla: (e: unknown) => void; pide: (t: string) => ReactNode }) {
  const [texto, setTexto] = useState(""), [clase, setClase] = useState(""), [r, setR] = useState<{ total: number; clases: string[]; hay: HalladoControl[] } | null>(null);
  useEffect(() => { let fin = false; void buscaControl(que, texto, clase).then((x) => { if (!fin) setR(x); }, falla); return () => { fin = true; }; }, [que, texto, clase, falla]);
  return <><Campo que={`Buscar en ${total.toLocaleString("es-ES")} ${que}`} valor={texto} largo={80} pista={que === "piezas" ? "farola, barca, árbol…" : "nadar, bailar, saltar…"} guarda={setTexto}/>{r && <label className="agest-campo"><span>Clase</span><select value={clase} onChange={(x) => setClase(x.target.value)}><option value="">Todas</option>{r.clases.map((c) => <option key={c}>{c}</option>)}</select></label>}
    {r && <p className="agest-nota">{r.total ? `${r.total.toLocaleString("es-ES")} encontradas${r.total > r.hay.length ? `. Enseño ${r.hay.length}: escribe algo para afinar` : ""}.` : "No hay ninguna así."}</p>}
    {r && <ul className="agest-lista">{r.hay.map((x) => <Fila key={x.id} titulo={x.nombre} nota={[x.clase, x.licencia].filter(Boolean).join(" · ")} datos={[["Datos", x.mas], ["Dónde está", x.donde], ["Su nombre", x.id]]} boton={pide(`Usa «${x.nombre}» (${x.id}) de la mediateca de agntia-gaming para: `)}/>)}</ul>}</>;
}
