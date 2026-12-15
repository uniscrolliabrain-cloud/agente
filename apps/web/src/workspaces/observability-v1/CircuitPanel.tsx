/* eslint-disable @typescript-eslint/no-explicit-any */
import {useEffect,useRef,useState} from "react";
import {captureSession,ApiError} from "../../api/client";
import {readBus,readChain,readGraphNode,readJev,readSlowJob,readThoughts} from "../../api/observation";

// OBSERVATION_DETERMINISTIC_CIRCUIT_V1 - el corazón determinista: bus, JEV, thoughts y grafo.
// Solo lectura y sin cuerpos de texto.
export type CircuitMode="bus"|"jev"|"thoughts"|"grafo";
const kv=(o:Record<string,number>)=>Object.entries(o??{}).map(([k,v])=>`${k} ${v}`).join(" · ")||"—";
const errText=(e:unknown)=>e instanceof ApiError?(e.status===403?"Solo para administradores de la empresa":e.status===404?"No encontrado en esta empresa":"Consulta fallida (HTTP "+e.status+")"):"Lectura no verificable";
function useRead(){
  const [busy,setBusy]=useState(false),[error,setError]=useState("");const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  const go=async<T,>(fn:(s:AbortSignal)=>Promise<T>,set:(v:T)=>void)=>{pending.current?.abort();const s=captureSession(),c=new AbortController();pending.current=c;setBusy(true);setError("");
    try{const v=await fn(c.signal);if(!c.signal.aborted&&s.isCurrent())set(v);}catch(e){if(!c.signal.aborted&&s.isCurrent())setError(errText(e));}finally{if(pending.current===c){pending.current=null;setBusy(false);}}};
  return {busy,error,go};
}
function Lookup({label,onGo}:{label:string;onGo:(v:string)=>void}){
  const [v,setV]=useState("");
  return <p><label>{label} <input value={v} maxLength={200} onChange={e=>setV(e.target.value.trim())}/></label> <button className="ob-btn" disabled={!v} onClick={()=>onGo(v)}>Ver</button></p>;
}
function Node({id}:{id:string}){
  const r=useRead(),[g,setG]=useState<any>(null),[depth,setDepth]=useState(1);
  useEffect(()=>{void r.go(s=>readGraphNode(id,depth,s),setG);},[id,depth]); // eslint-disable-line react-hooks/exhaustive-deps
  return <article className="ob-report"><header><b>{g?.node?.kind}:{id}</b>{g?.node?.title?` · ${g.node.title}`:""} · profundidad <select value={depth} onChange={e=>setDepth(Number(e.target.value))}>{[1,2,3].map(d=><option key={d}>{d}</option>)}</select></header>
    {r.busy&&<p role="status">Leyendo grafo…</p>}{r.error&&<p role="alert">{r.error}</p>}
    {g&&<><p>{g.neighbors} vecinos · capas: {kv(g.layers)}</p><table className="ob-table"><tbody>{g.edges.map((e:any,i:number)=><tr key={i}><td>{e.fromKind}:{e.from} —{e.relation}→ {e.toKind}:{e.to}</td><td><small>nivel {e.depth}{e.sourceEventId?` · evento ${e.sourceEventId}`:""}</small></td></tr>)}</tbody></table></>}
  </article>;
}
export default function CircuitPanel({mode}:{mode:CircuitMode}){
  const r=useRead(),[data,setData]=useState<any>(null),[chain,setChain]=useState<any>(null),[job,setJob]=useState<any>(null),[node,setNode]=useState<string|null>(null);
  const load=()=>void r.go(s=>mode==="bus"?readBus(s):mode==="jev"?readJev(s):readThoughts(s),setData);
  useEffect(()=>{if(mode!=="grafo")load();},[mode]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel">
    <h2>{mode==="bus"?"Bus: transporte de eventos":mode==="jev"?"JEV y clasificación de Slow":mode==="thoughts"?"Thoughts":"Explorador del grafo"}</h2>
    {mode!=="grafo"&&<button className="ob-btn" disabled={r.busy} onClick={load}>Actualizar</button>}
    {r.busy&&<p role="status">Leyendo…</p>}{r.error&&<p role="alert">{r.error}</p>}
    {mode==="bus"&&data&&<>
      <p>Último evento: secuencia {data.lastSequence} · {data.events} eventos</p>
      <table className="ob-table"><tbody>{data.consumers.map((c:any)=><tr key={c.consumer}><td><b>{c.consumer}</b><br/><small>cursor {c.sequence??"—"}{c.leaseOwner?` · lease ${c.leaseOwner}`:""}</small></td><td>retraso {c.lag??"—"}<br/><small>{kv(c.inbox)}</small></td></tr>)}</tbody></table>
      <h3>Reintentos y cartas muertas</h3>{data.problems.length?<table className="ob-table"><tbody>{data.problems.map((p:any,i:number)=><tr key={i}><td>{p.status} · {p.consumer}<br/><small>{p.type} · {p.attempts} intentos</small></td><td><button className="ob-btn" onClick={()=>void r.go(s=>readChain(p.eventId,s),setChain)}>Cadena</button></td></tr>)}</tbody></table>:<p>Ninguno.</p>}
      <Lookup label="Cadena causal del evento" onGo={id=>void r.go(s=>readChain(id,s),setChain)}/>
      {chain&&<article className="ob-report"><header><b>{chain.event.type}</b> · {chain.event.id} <button onClick={()=>setChain(null)}>Cerrar</button></header>
        <h4>Lo causó</h4><ol>{chain.ancestors.map((e:any)=><li key={e.id}>{e.type} · {e.id}</li>)}</ol>
        <h4>Lo que provocó</h4><ol>{chain.effects.map((e:any)=><li key={e.id}>{e.type} · {e.id} <small>{kv(e.refs)}</small></li>)}</ol>
        <h4>Consumidores</h4><table className="ob-table"><tbody>{chain.consumers.map((c:any)=><tr key={c.consumer}><td>{c.consumer}</td><td>{c.passed?"procesado":"pendiente"}{c.inbox?` · ${c.inbox.status} (${c.inbox.attempts})`:""}</td></tr>)}</tbody></table></article>}
    </>}
    {mode==="jev"&&data&&<>
      <p>{data.classified} trabajos clasificados · {kv(data.byClassifier)} · incertidumbre media {data.meanUncertainty??"—"}</p>
      <table className="ob-table"><tbody><tr><td>Familias</td><td>{kv(data.byFamily)}</td></tr><tr><td>Revisión</td><td>{kv(data.byReview)}</td></tr>
        {data.questions.map((q:any)=><tr key={q.question}><td>{q.question}</td><td>{kv(q.choices)}{q.meanConfidence!==null?` · confianza ${q.meanConfidence}`:""}</td></tr>)}
        <tr><td>Salidas a proveedor</td><td>{data.egress.map((e:any)=>`${e.state}${e.reason?`/${e.reason}`:""} ${e.count}`).join(" · ")||"—"}</td></tr></tbody></table>
      <h3>Recientes</h3><table className="ob-table"><tbody>{data.recent.map((j:any)=><tr key={j.jobId}><td>{j.family??"sin familia"} · {j.review} · {j.classifier}</td><td><button className="ob-btn" onClick={()=>void r.go(s=>readSlowJob(j.jobId,s),setJob)}>Trabajo</button></td></tr>)}</tbody></table>
      <Lookup label="Trabajo de Slow" onGo={id=>void r.go(s=>readSlowJob(id,s),setJob)}/>
    </>}
    {job&&<article className="ob-report"><header><b>Slow {job.jobId}</b> · {job.state} · {job.attempts} intentos{job.failureCode?` · ${job.failureCode}`:""} <button onClick={()=>setJob(null)}>Cerrar</button></header>
      <p>Fases: {job.phases.map((p:any)=>p.state).join(" → ")||"—"} · salida {job.output.present?(job.output.bound?"ligada":"sin ligar"):"no"} · {job.evidence} evidencias</p>
      {job.classification&&<p>JEV: {job.classification.family??"—"} · {job.classification.review} · {Object.entries(job.classification.answers).map(([k,a]:[string,any])=>`${k}=${a.choice}`).join(" · ")}</p>}
      <p>Propuesta: {job.proposal?job.proposal.id:"ninguna"} · objetos: {job.objects.map((o:any)=>`${o.kind}:${o.id}`).join(", ")||"—"}</p></article>}
    {mode==="thoughts"&&data&&<>
      <p>{data.total} thoughts</p>
      <table className="ob-table"><tbody>{data.list.map((t:any)=><tr key={t.id}><td><b>{t.title??t.id}</b> · rev {t.revision} · {t.epistemic}<br/><small>{t.evidence} evidencias · {t.edges.join("; ")||"sin aristas"}</small></td><td><button className="ob-btn" onClick={()=>setNode(t.id)}>Grafo</button></td></tr>)}</tbody></table>
    </>}
    {mode==="grafo"&&<Lookup label="Nodo (id de thought, tarjeta o memoria)" onGo={setNode}/>}
    {node&&<Node id={node}/>}
  </section>;
}
