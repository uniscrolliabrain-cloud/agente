import {useEffect,useState} from "react";
import { txt } from "../../i18n";
import {captureSession} from "../../api/client";
import {mergeJourneyPage,selectedJourney,candidateReference,type JourneyItem,type JourneyPage} from "./reality-journey-model";
const PACKAGE_VERSION="0.3.0-rc.9",PACKAGE_COMMIT="eb01eb56ab9f4c936cf4c50cd26f57a27954646f";
export type JourneyRead=(cursor:string|null,signal:AbortSignal)=>Promise<JourneyPage>;
// The host must inject the certified read port. No browser package import or fallback fixtures.
export default function RealityJourney({read,onOpenChat}:{read?:JourneyRead;onOpenChat?:(()=>void)|undefined}){
 const [session]=useState(captureSession),[items,setItems]=useState<JourneyItem[]>([]),[selected,setSelected]=useState<string|null>(null),[cursor,setCursor]=useState<string|null>(null),[request,setRequest]=useState<{cursor:string|null;rev:number}>({cursor:null,rev:0}),[state,setState]=useState("loading");
 useEffect(()=>{
  if(!read||!session.session?.tenantId){setItems([]);setSelected(null);setCursor(null);setState("unavailable");return;}
  const controller=new AbortController(),tenant=session.session.tenantId;setState("loading");
  void read(request.cursor,controller.signal).then(page=>{
   if(controller.signal.aborted||!session.isCurrent())return;
   const safe=mergeJourneyPage([],page,tenant,PACKAGE_VERSION,PACKAGE_COMMIT);
   setItems(old=>request.cursor?[...new Map([...old,...safe].map(x=>[x.id,x])).values()]:safe);
   setCursor(page.nextCursor);setState("ready");
  }).catch(()=>{if(!controller.signal.aborted&&session.isCurrent()){setItems([]);setSelected(null);setCursor(null);setState("error");}});
  return()=>controller.abort();
 },[read,request,session]);
 if(!session.isCurrent())return null;
 const item=selectedJourney(items,selected);
 const reference=read&&state==="ready"&&session.session?.tenantId?candidateReference(item,{tenantId:session.session.tenantId,packageVersion:PACKAGE_VERSION,packageCommit:PACKAGE_COMMIT}):undefined;
 return <section className="cce-section" aria-label={txt("Recorridos de trabajo")}><h2>{txt("Tu próximo paso")}</h2><p>{txt("Elige una actividad según tu situación. Orientación de trabajo, no tareas asignadas ni resultados reales.")}</p>
 {!read||state==="unavailable"?<p>{txt("Biblioteca empresarial pendiente de conexión autorizada.")}</p>:state==="error"?<p role="alert">{txt("No se pudo verificar el recorrido.")}</p>:state==="loading"?<p role="status">{txt("Consultando…")}</p>:<>
 <div className="cce-grid">{items.filter(x=>x.kind!=="knowledge").map(x=><button type="button" className="cce-card" key={x.id} aria-pressed={selected===x.id} onClick={()=>setSelected(x.id)}>{x.title}</button>)}</div>
 {item&&<article className="cce-card"><h3>{item.title}</h3><p>{item.method??item.text??item.summary??txt("Orientación sin detalle disponible")}</p>{item.resultGuide&&<><h4>{txt("Entregable esperado")}</h4><p>{item.resultGuide.expectedOutput}</p><ol>{item.resultGuide.steps.map(s=><li key={s.id}>{s.text}</li>)}</ol><p>{item.resultGuide.humanDecision}</p></>}{reference&&<section aria-label={txt("Continuidad del trabajo")}><h4>{txt("Del trabajo humano al procedimiento")}</h4><p>{txt("Realiza la actividad manualmente con tus herramientas e IAs. Conserva los resultados reales en los espacios operativos autorizados. Después, reflexiona sobre pasos, decisiones, excepciones y posibles mejoras.")}</p><p>{txt("Una reconstrucción post-simulada es una hipótesis de procedimiento, no evidencia ni ejecución. Una futura propuesta de SOP requiere verificación y aprobación independiente.")}</p><details><summary>{txt("Referencia de la actividad diseñada")}</summary><p>{reference.externalKey} · {reference.packageVersion}</p><p>{reference.packageCommit}</p></details><p>{txt("Seleccionar esta actividad no registra progreso, crea tareas ni delega trabajo. El registro y la promoción gobernados aún no están conectados.")}</p></section>}<h4>{txt("Referencias disponibles")}</h4>{[...new Set([...item.sourceIds,...(item.items??[]),...(item.resultGuide?.nextCandidateIds??[])])].map(id=>{const target=items.find(x=>x.id===id);return target?<button key={id} type="button" onClick={()=>setSelected(id)}>{target.title}</button>:null;})}{onOpenChat&&<button type="button" className="cce-btn" onClick={onOpenChat}>{txt("Abrir LAIA (sin enviar contexto)")}</button>}</article>}
 {!items.length&&<p>{txt("No hay piezas autorizadas en esta consulta.")}</p>}{cursor&&<button type="button" onClick={()=>setRequest(old=>({cursor,rev:old.rev+1}))}>{txt("Cargar más")}</button>}</>}
 </section>;
}
