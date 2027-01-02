// PERMISOS_AGENTES_V1 - la ventana de permisos: qué puede hacer cada agente con un archivo, una carpeta o con todo. Se abre desde varios sitios.
import { useEffect, useState } from "react";
import { txt } from "../../i18n";
import { contestaPedido, leePermisos, ponPermiso, type EstadoPermisos, type PedidoPermiso } from "../../api/archivos";
import { AGENTES, decide, DICE, OPERACIONES, type Operacion, type Quien, type Valor } from "../../../../../packages/domain/src/permisos-agentes";
import { personOf } from "../agenda-v1/model";
import { Foto, Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import "./permisos.css";

const nombre = (q: Quien) => q === "todos" ? txt("Todos") : q === "laia" ? "Laia" : personOf(q).name;
const VALORES: readonly [Valor, string][] = [["si", txt("Sí")], ["preguntar", txt("Pregunta")], ["no", txt("No")]];
const PIDE: Record<Operacion, string> = { ver: txt("ver"), leer: txt("leer"), memoria: txt("recordar"), ficha: txt("escribir la ficha de"), crear: txt("crear algo en"), editar: txt("cambiar"), organizar: txt("mover o renombrar"), papelera: txt("tirar a la papelera"), relacionar: txt("proponer conocimiento sobre"), borradores: txt("hacer un borrador de"), evaluar: txt("repasar"), publicar: txt("publicar") };
/** Lo que tiene sentido en cada sitio: a una foto de Conocimiento un agente no puede cambiarla ni tirarla. */
export const operacionesEn = (en: string, carpeta: boolean, ajeno: boolean): Operacion[] => OPERACIONES.filter((op) => ajeno ? ["ver", "leer", "editar"].includes(op) : /^(?:empresa|coleccion)/.test(en) ? ["ver", "leer", "memoria", "ficha", "relacionar", "evaluar"].includes(op) || op === "crear" && en === "empresa" : op !== "crear" || carpeta);

/** Lo que los agentes han pedido y espera un sí. */
export function Pedidos({ pedidos, onCambio }: { pedidos: readonly PedidoPermiso[]; onCambio: (p: PedidoPermiso[]) => void }) {
  const [ocupado, setOcupado] = useState(false), [mal, setMal] = useState("");
  const di = async (p: PedidoPermiso, vale: boolean) => { setOcupado(true); setMal(""); try { onCambio((await contestaPedido(p.id, vale)).pedidos); } catch (e) { setMal(said(e)); } finally { setOcupado(false); } };
  return <>{pedidos.map((p) => <section key={p.id} className="pm-pide"><Foto agent={p.agente} name={nombre(p.agente)} size={44} /><div><p><b>{nombre(p.agente)}</b> {txt("quiere")} {p.op === "persona" ? p.que : <>{PIDE[p.op]} «{p.nombre}»</>}.</p><small>{p.op === "persona" ? txt("Al decir que sí, díselo y lo hará. Vale una vez, durante una hora.") : txt("Vale una vez, durante una hora.")}</small><span><button type="button" className="pz-second" disabled={ocupado} onClick={() => void di(p, false)}>{txt("No")}</button><button type="button" className="pz-second" data-si disabled={ocupado} onClick={() => void di(p, true)}>{txt("Sí, esta vez")}</button></span></div></section>)}{mal && <p className="pz-error" role="alert">{mal}</p>}</>;
}

export default function Permisos({ en, titulo, quien = "todos", onClose }: { en: string; titulo: string; quien?: Quien; onClose: () => void }) {
  const [estado, setEstado] = useState<EstadoPermisos | null>(null), [sitio, setSitio] = useState(en), [q, setQ] = useState<Quien>(quien), [mal, setMal] = useState(""), [ocupado, setOcupado] = useState<Operacion | "todo" | null>(null);
  useEffect(() => { const c = new AbortController(); leePermisos(en, c.signal).then(setEstado, (e) => { if (!c.signal.aborted) setMal(said(e)); }); return () => c.abort(); }, [en]);
  const camino = estado?.camino ?? [], desde = camino.findIndex((x) => x.en === sitio), cadena = camino.slice(Math.max(0, desde)).map((x) => x.en), reglas = estado?.reglas ?? [], ops = operacionesEn(sitio, sitio !== en || Boolean(estado?.carpeta), sitio === en && Boolean(estado?.ajeno));
  const pon = async (que: Operacion | "todo", permisos: Partial<Record<Operacion, Valor | null>>, hasta?: string | null) => { setOcupado(que); setMal(""); try { const r = await ponPermiso(sitio, q, permisos, hasta); setEstado((x) => x && { ...x, reglas: r.reglas }); } catch (e) { setMal(said(e)); } finally { setOcupado(null); } };
  const todo = (f: (op: Operacion) => Valor | null) => void pon("todo", Object.fromEntries(ops.map((op) => [op, f(op)])));
  const sitioDe = (x: string) => camino.find((c) => c.en === x)?.nombre ?? txt("otro sitio"), efecto = (op: Operacion) => decide(reglas, cadena, q, op), dicho = (op: Operacion) => reglas.find((r) => r.en === sitio && r.quien === q)?.permisos[op];
  const porque = (op: Operacion) => {
    const e = efecto(op), d = dicho(op);
    if (d && d !== e.valor) return efecto("ver").valor === "no" ? txt("No puede: no lo ve.") : txt("No puede: depende de «Leerlo».");
    if (d) return null;
    return !e.de ? txt("De fábrica") : e.de.en === sitio && e.de.quien === q ? txt("Por lo que has dicho arriba") : txt("Heredado de {origen}", { origen: e.de.en === sitio ? txt("Todos") : txt("«{sitio}»{para}", { sitio: sitioDe(e.de.en), para: e.de.quien === "todos" ? "" : txt(" para {nombre}", { nombre: nombre(e.de.quien) }) }) });
  };
  const propia = OPERACIONES.some((op) => dicho(op)), alguna = (x: Quien) => reglas.some((r) => r.en === sitio && r.quien === x);
  return (
    <Hoja title={txt("Permisos")} onClose={onClose}>
      {estado && <Pedidos pedidos={estado.pedidos.filter((p) => en === "todo" || p.clave === en)} onCambio={(pedidos) => setEstado((x) => x && { ...x, pedidos })} />}
      {camino.length > 1 ? <div className="pm-camino" role="group" aria-label={txt("Dónde se aplica")}>{camino.map((x) => <button key={x.en} type="button" aria-pressed={x.en === sitio} onClick={() => setSitio(x.en)}>{x.nombre}</button>)}</div> : <p className="pz-quiet">{titulo}</p>}
      <div className="pm-caras" role="group" aria-label={txt("Para quién")}>{(["todos", ...AGENTES] as const).map((x) => <button key={x} type="button" aria-pressed={x === q} onClick={() => setQ(x)}>{x === "todos" ? <span className="pm-todos" aria-hidden="true">{AGENTES.slice(0, 4).map((a) => <i key={a} style={{ background: personOf(a).tone }} />)}</span> : <Foto agent={x} name={nombre(x)} size={52} />}<b>{nombre(x)}</b>{alguna(x) && <em aria-label={txt("Tiene permisos propios aquí")} />}</button>)}</div>
      {mal && <p className="pz-error" role="alert">{mal}</p>}
      {!estado && !mal && <p className="pz-quiet">{txt("Abriendo…")}</p>}
      {estado && <>
        <div className="pm-prisa"><button type="button" disabled={ocupado !== null} onClick={() => todo(() => "si")}>{txt("Todo")}</button><button type="button" disabled={ocupado !== null} onClick={() => todo((op) => ["ver", "leer", "memoria"].includes(op) ? "si" : "no")}>{txt("Solo leer")}</button><button type="button" disabled={ocupado !== null} onClick={() => todo(() => "no")}>{txt("Nada")}</button>{propia && <button type="button" data-quita disabled={ocupado !== null} onClick={() => todo(() => null)}>{txt("Quitar lo dicho aquí")}</button>}</div>
        <ul className="pm-lista">{ops.map((op) => { const e = efecto(op), p = porque(op); return <li key={op} data-espera={ocupado === op || ocupado === "todo" || undefined}><div><b id={`pm-${op}`}>{DICE[op].nombre}</b><small>{DICE[op].explica}</small></div><div className="pm-tres" role="radiogroup" aria-labelledby={`pm-${op}`} data-heredado={!dicho(op) || undefined}>{VALORES.filter(([v]) => v !== "preguntar" || DICE[op].pregunta).map(([v, t]) => <button key={v} type="button" role="radio" data-v={v} aria-checked={e.valor === v} disabled={ocupado !== null} onClick={() => void pon(op, { [op]: v })}>{t}</button>)}</div>{p && <em>{p}</em>}</li>; })}</ul>
        {propia && <label className="pz-field"><span>{txt("Lo dicho aquí vale hasta (vacío, siempre)")}</span><input type="date" value={reglas.find((r) => r.en === sitio && r.quien === q)?.hasta?.slice(0, 10) ?? ""} onChange={(e) => void pon("todo", {}, e.target.value ? new Date(`${e.target.value}T23:59:59`).toISOString() : null)} /></label>}
        {q !== "todos" && efecto("memoria").valor === "no" && ops.includes("memoria") && <p className="pz-quiet">{txt("La memoria es una para todo el equipo. Si")}{" "}{nombre(q)} {" "}{txt("no puede recordarlo, sale de ella: los demás tendrán que abrirlo para leerlo.")}</p>}
        <p className="pz-quiet">{estado.ajeno && sitio === en ? txt("Es de otra persona: también cuentan sus permisos.") + " " : ""}{txt("Compartir, publicar, firmar y borrar para siempre solo puedes hacerlo tú.")}</p>
      </>}
    </Hoja>
  );
}
