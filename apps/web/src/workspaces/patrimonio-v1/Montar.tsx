// TALLER_V1 - montar una versión con lo mejor de cada agente: se toca un párrafo y se elige de quién es.
import { useState, type CSSProperties } from "react";
import { txt } from "../../i18n";
import { ArrowRight, Lock } from "lucide-react";
import { llevarAPropuesta, type Tanda } from "../../api/tandas";
import { said } from "../piel-v1/Pedir";
import { Cara } from "./Cara";
import { enNota, montajeInicial, montajeListo, pasa, quien } from "./taller";

export default function Montar({ tanda, onPropuesta }: { tanda: Tanda; onPropuesta: (id: string) => void }) {
  const [elegidas, setElegidas] = useState(() => montajeInicial(tanda)), [abierta, setAbierta] = useState(tanda.partes[0]?.id ?? ""), [bad, setBad] = useState(""), [ocupado, setOcupado] = useState(false);
  const autores = [...new Set(tanda.partes.map((p) => elegidas[p.id]).filter((x): x is string => Boolean(x)))], listo = montajeListo(tanda, elegidas);
  const lleva = async () => { setOcupado(true); setBad(""); try { onPropuesta(await llevarAPropuesta(tanda, elegidas)); } catch (e) { setBad(said(e)); setOcupado(false); } };
  return <>
    <div className="tl-cinta" role="img" aria-label={txt("Hecha con {autores}", { autores: autores.map((a) => quien(a).nombre).join(", ") || txt("nadie todavía") })}>{tanda.partes.map((p) => <i key={p.id} data-on={abierta === p.id || undefined} style={{ background: elegidas[p.id] ? quien(elegidas[p.id]!).color : undefined, flexGrow: Math.max(12, (tanda.versiones.find((v) => v.agente === elegidas[p.id])?.textos[p.id] ?? p.original).length) }} />)}</div>
    <p className="pz-quiet">{txt("Toca un párrafo y elige de quién lo quieres.")}</p>
    <div className="tl-papel tl-mesa">{tanda.partes.map((p, i) => {
      const autor = elegidas[p.id], q = autor ? quien(autor) : null, on = abierta === p.id;
      return <section key={p.id} data-on={on || undefined} style={{ "--c": q?.color ?? "#cbc5cf" } as CSSProperties}>
        <button type="button" aria-expanded={on} onClick={() => setAbierta(on ? "" : p.id)}><small>{p.titulo}{q && <b>{q.nombre}</b>}</small><span data-titulo={i === 0 || undefined}>{(autor && tanda.versiones.find((v) => v.agente === autor)?.textos[p.id]) || p.original}</span></button>
        {on && <div className="tl-voces" role="group" aria-label={txt("Quién escribe «{titulo}»", { titulo: p.titulo })}>{tanda.versiones.map((v) => { const vale = pasa(v, tanda.flujo.minima) && Boolean(v.textos[p.id]); return <button key={v.agente} type="button" disabled={!vale} aria-pressed={autor === v.agente} aria-label={`${quien(v.agente).nombre}${vale ? "" : txt(", no llega a la nota")}`} onClick={() => setElegidas({ ...elegidas, [p.id]: v.agente })}><Cara id={v.agente} size={38} />{!vale && <Lock size={13} aria-hidden="true" />}<small>{enNota(v.nota)}</small></button>; })}</div>}
      </section>;
    })}</div>
    {bad && <p className="pz-error" role="alert">{bad}</p>}
    {tanda.puede.montar && <button type="button" className="pt-oro" disabled={!listo || ocupado} onClick={() => void lleva()}>{ocupado ? txt("Llevando…") : txt("Llevar a propuesta")}<ArrowRight size={20} aria-hidden="true" /></button>}
    <p className="pz-quiet tl-pie">{listo ? txt("El original no cambia hasta que la propuesta se apruebe y el kernel la firme.") : txt("Falta algún párrafo de una versión que llegue a la nota.")}</p>
  </>;
}
