import {useEffect,useState} from "react";
import {captureSession,apiFetch,ApiError} from "../../api/client";
import {readCodeWork,filterCodeWork,workLabel,workEvidence} from "./work";
import type {CodeWorkView} from "../../api/codeWork";
import {pollInterval} from "../../components/code-work/model";
import "../../components/code-work/code-work.css";
export function CodeWorkLibrary(){
 const [session]=useState(captureSession);
 const [view,setView]=useState<CodeWorkView|null>(null);
 const [error,setError]=useState("");
 const [query,setQuery]=useState("");
 const [selected,setSelected]=useState<string|null>(null);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  let active=true;let timer:ReturnType<typeof setTimeout>|undefined;
  const abort=new AbortController();
  const poll=async()=>{
   let delay=60000;
   try{
    if(!session.session?.tenantId||!session.isCurrent())return;
    const page=readCodeWork(await apiFetch<unknown>("/api/agent/code-work",{signal:abort.signal}));
    if(!active||!session.isCurrent())return;
    setView(page);setError("");delay=pollInterval(page.items);
   }catch(e){if(active&&session.isCurrent()&&!abort.signal.aborted){setView(null);setSelected(null);setError(e instanceof ApiError&&e.status===403?"No tienes acceso a estos trabajos.":"No se pudieron consultar los trabajos.");}}
   finally{if(active&&session.isCurrent())timer=setTimeout(poll,delay);}
  };
  void poll();return()=>{active=false;abort.abort();clearTimeout(timer);};
 },[session,revision]);
 if(!session.isCurrent())return null;
 const items=filterCodeWork(view?.items??[],query);
 const detail=items.find(i=>i.taskId===selected);
 return <section className="code-work-dock" aria-label="Trabajos de desarrollo" style={{padding:16,overflowY:"auto",flex:1,minHeight:0}}>
  <h2>Trabajos de desarrollo</h2><p>Consulta de trabajos encargados desde el chat. No es un historial completo.</p>
  <input aria-label="Buscar trabajos de desarrollo" placeholder="Buscar trabajo" value={query} onChange={e=>setQuery(e.target.value)}/>
  <button onClick={()=>{setView(null);setError("");setRevision(n=>n+1)}}>Actualizar</button>
  {error?<p role="alert">{error}</p>:!view?<p role="status">Consultando trabajos…</p>:<>
   {!view.enabled&&<p>No se pueden encargar nuevos trabajos desde esta cuenta.</p>}
   <p>{items.length} trabajos en la consulta</p>
   {items.map(item=><article key={item.taskId} className="code-work-card"><button aria-pressed={selected===item.taskId} onClick={()=>setSelected(item.taskId)}><strong>{item.title}</strong> · {workLabel(item)}</button></article>)}
   {!items.length&&<p>No hay trabajos en esta consulta.</p>}
   {detail&&<article className="code-work-card"><h3>{detail.title}</h3><p>{workLabel(detail)}</p>
    {detail.step&&<p>{detail.step}</p>}
    {detail.question&&detail.status==="waiting_input"&&<p>{detail.question} · Revisa la petición en el chat.</p>}
    {detail.recent.length>0&&<><h4>Actividad registrada</h4>{detail.recent.map((event,i)=><p key={i}>{event}</p>)}</>}
    {detail.outcome&&<><h4>Resultado comunicado</h4><p>{detail.outcome}</p></>}
    {workEvidence(detail)==="unverified"&&<p>Trabajo terminado según el registro. Revisión, pruebas y publicación no acreditadas aquí.</p>}
    {workEvidence(detail)==="unknown"&&<p>No hay resultado confirmado.</p>}
    <button onClick={()=>setSelected(null)}>Cerrar detalle</button></article>}
  </>}
 </section>;
}
