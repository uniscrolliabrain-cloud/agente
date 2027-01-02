import { txt } from "../../i18n";
import {useEffect,useRef,useState} from "react";
import {inspectTrace} from "../../product/observation/evidence";
import {captureSession,ApiError} from "../../api/client";
import {listTurns,readTurn,type TurnSummary,type TurnTrace} from "../../api/observation";

// OBSERVATION_TURN_TRACE_V1 - replay: elige un turno y ves, en orden, lo que provocó
// en Fast, Slow y el conocimiento. Nunca muestra el texto del chat.
const errorText=(e:unknown)=>e instanceof ApiError?(e.status===403?txt("Solo para administradores de la empresa"):e.status===404?txt("Turno no encontrado en esta empresa"):txt("No se pudo consultar la traza")):txt("Traza no verificable");
export default function ReplayPanel(){
  const [turns,setTurns]=useState<TurnSummary[]>([]),[trace,setTrace]=useState<TurnTrace|null>(null),[busy,setBusy]=useState(""),[error,setError]=useState("");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  const guard=async(label:string,fn:(signal:AbortSignal)=>Promise<void>)=>{pending.current?.abort();const s=captureSession(),c=new AbortController();pending.current=c;setBusy(label);setError("");
    try{await fn(c.signal);}catch(e){if(!c.signal.aborted&&s.isCurrent())setError(errorText(e));}finally{if(pending.current===c){pending.current=null;setBusy("");}}};
  const refresh=()=>{setTrace(null);setTurns([]);return guard(txt("Cargando turnos…"),async(signal)=>{const s=captureSession();const t=await listTurns(signal);if(!signal.aborted&&s.isCurrent())setTurns(t);});};
  useEffect(()=>{void refresh();},[]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel"><h2>{txt("Recorrido de un turno")}</h2>
    <p>{txt("Cada mensaje humano deja una clave de correlación. Aquí se consultan los registros vinculados, sin volver a ejecutar el turno: Fast, los trabajos de Slow, las tarjetas y memorias propuestas y sus aristas.")}</p>
    <button className="ob-btn" disabled={!!busy} onClick={()=>void refresh()}>{txt("Actualizar")}</button>
    {busy&&<p role="status">{busy}</p>}{error&&<p role="alert">{error}</p>}
    {turns.length?<table className="ob-table"><tbody>{turns.map(t=><tr key={t.inputEventId}><td>{new Date(t.at).toLocaleString()}<br/><small>{t.persona??txt("sin persona")} · {t.state??txt("sin run")}</small></td>
      <td><button className="ob-btn" disabled={!!busy} onClick={()=>{setTrace(null);void guard(txt("Consultando registros…"),async(signal)=>{const s=captureSession();const r=await readTurn(t.inputEventId,signal);if(!signal.aborted&&s.isCurrent()&&s.session?.tenantId)setTrace(inspectTrace(r,s.session.tenantId,t.inputEventId));});}}>{txt("Consultar")}</button></td></tr>)}</tbody></table>
      :!busy&&<p>{txt("Aún no hay turnos registrados en esta empresa.")}</p>}
    {trace&&<article className="ob-report"><header><b>{txt("Turno")}{" "}{trace.inputEventId.slice(0,16)}</b> · {trace.durationMs}{" "}{txt("ms · Fast")}{" "}{trace.fast?`${trace.fast.state}${trace.fast.persona?` · ${trace.fast.persona}`:""}`:txt("sin run")} <button onClick={()=>setTrace(null)}>{txt("Cerrar")}</button></header>
      <table className="ob-table"><tbody>{trace.timeline.map(e=><tr key={e.sequence}><td>+{e.offsetMs}{" "}{txt("ms ·")}{" "}<b>{e.stage}</b></td><td>{e.type}<br/><small>{e.detail||e.source}</small></td></tr>)}</tbody></table>
      {(trace.prompts??[]).map((p,i)=><div key={i}><h4>{txt("Metadatos del contexto ·")}{" "}{p.lane} · {p.tokens} + {p.messageTokens}{" "}{txt("bytes ·")}{" "}{p.messages}{" "}{txt("mensajes")}</h4>
        {p.turnContext&&<table className="ob-table"><tbody>
          <tr><td>{txt("Dónde estabas")}</td><td>{p.turnContext.location?Object.entries(p.turnContext.location).map(([k,v])=>`${k}: ${typeof v==="object"?JSON.stringify(v):String(v)}`).join(" · "):"—"}</td></tr>
          <tr><td>{txt("Método aplicado")}</td><td>{p.turnContext.method?`${String(p.turnContext.method.methodId)} rev ${String(p.turnContext.method.revision)} · doc ${String(p.turnContext.method.documentId)} rev ${String(p.turnContext.method.sourceRevision)}`:"ninguno"}</td></tr>
          <tr><td>{txt("Fuentes citadas")}</td><td>{p.turnContext.sources.map(x=>`${x.kind}:${x.documentId}${x.revision?` rev ${x.revision}`:""}#${x.fragmentId}`).join(" · ")||"ninguna"}</td></tr>
          {p.turnContext.omitted.length>0&&<tr><td>{txt("Omitido")}</td><td>{p.turnContext.omitted.join(", ")}</td></tr>}
        </tbody></table>}
        {p.segments.length>0&&<p><small>{txt("Contexto:")}{" "}{p.segments.map(x=>`${x.id} rev ${x.revision} (${x.tokens})`).join(" · ")}</small></p>}</div>)}
      {trace.slow.length>0&&<><h4>{txt("Slow")}</h4><table className="ob-table"><tbody>{trace.slow.map(j=><tr key={j.jobId}><td>{j.skill??txt("sin skill")} · {j.state}</td><td>{j.attempts}{" "}{txt("intento(s)")}{j.failureCode?` · ${j.failureCode}`:""}</td></tr>)}</tbody></table></>}
      {trace.knowledge.length>0&&<><h4>{txt("Conocimiento creado")}</h4><table className="ob-table"><tbody>{trace.knowledge.map(k=><tr key={k.id}><td>{k.title??k.id}</td><td>{k.kind} · {k.epistemic??"—"}{" "}{txt("· rev")}{" "}{k.revision}</td></tr>)}</tbody></table></>}
      {trace.edges.length>0&&<><h4>{txt("Aristas")}</h4><table className="ob-table"><tbody>{trace.edges.map((e,i)=><tr key={i}><td>{e.from}</td><td>—{e.relation}→ {e.to}</td></tr>)}</tbody></table></>}
    </article>}
  </section>;
}
