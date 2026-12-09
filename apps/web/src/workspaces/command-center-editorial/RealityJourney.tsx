import {useEffect,useState} from "react";
import {captureSession} from "../../api/client";
import {mergeJourneyPage,selectedJourney,type JourneyItem,type JourneyPage} from "./reality-journey-model";
export type JourneyRead=(cursor:string|null,signal:AbortSignal)=>Promise<JourneyPage>;
// The host must inject the certified read port. No browser package import or fallback fixtures.
export default function RealityJourney({read,onOpenChat}:{read?:JourneyRead;onOpenChat?:(()=>void)|undefined}){
 const [session]=useState(captureSession),[items,setItems]=useState<JourneyItem[]>([]),[selected,setSelected]=useState<string|null>(null),[cursor,setCursor]=useState<string|null>(null),[request,setRequest]=useState<{cursor:string|null;rev:number}>({cursor:null,rev:0}),[state,setState]=useState("loading");
 useEffect(()=>{
  if(!read||!session.session?.tenantId){setState("unavailable");return;}
  const controller=new AbortController(),tenant=session.session.tenantId;setState("loading");
  void read(request.cursor,controller.signal).then(page=>{
   if(controller.signal.aborted||!session.isCurrent())return;
   const safe=mergeJourneyPage([],page,tenant,"0.3.0-rc.9","eb01eb56ab9f4c936cf4c50cd26f57a27954646f");
   setItems(old=>request.cursor?[...new Map([...old,...safe].map(x=>[x.id,x])).values()]:safe);
   setCursor(page.nextCursor);setState("ready");
  }).catch(()=>{if(!controller.signal.aborted&&session.isCurrent()){setItems([]);setSelected(null);setCursor(null);setState("error");}});
  return()=>controller.abort();
 },[read,request,session]);
 if(!session.isCurrent())return null;
 const item=selectedJourney(items,selected);
 return <section className="cce-section" aria-label="Recorridos de trabajo"><h2>Tu próximo paso</h2><p>Elige una actividad según tu situación. Orientación de trabajo, no tareas asignadas ni resultados reales.</p>
 {state==="unavailable"?<p>Biblioteca empresarial pendiente de conexión autorizada.</p>:state==="error"?<p role="alert">No se pudo verificar el recorrido.</p>:state==="loading"?<p role="status">Consultando…</p>:<>
 <div className="cce-grid">{items.filter(x=>x.kind!=="knowledge").map(x=><button type="button" className="cce-card" key={x.id} aria-pressed={selected===x.id} onClick={()=>setSelected(x.id)}>{x.title}</button>)}</div>
 {item&&<article className="cce-card"><h3>{item.title}</h3><p>{item.method??item.text??item.summary??"Orientación sin detalle disponible"}</p>{item.resultGuide&&<><h4>Entregable esperado</h4><p>{item.resultGuide.expectedOutput}</p><ol>{item.resultGuide.steps.map(s=><li key={s.id}>{s.text}</li>)}</ol><p>{item.resultGuide.humanDecision}</p></>}<h4>Referencias disponibles</h4>{[...new Set([...item.sourceIds,...(item.items??[]),...(item.resultGuide?.nextCandidateIds??[])])].map(id=>{const target=items.find(x=>x.id===id);return target?<button key={id} type="button" onClick={()=>setSelected(id)}>{target.title}</button>:null;})}{onOpenChat&&<button type="button" className="cce-btn" onClick={onOpenChat}>Abrir LAIA (sin enviar contexto)</button>}</article>}
 {!items.length&&<p>No hay piezas autorizadas en esta consulta.</p>}{cursor&&<button type="button" onClick={()=>setRequest(old=>({cursor,rev:old.rev+1}))}>Cargar más</button>}</>}
 </section>;
}
