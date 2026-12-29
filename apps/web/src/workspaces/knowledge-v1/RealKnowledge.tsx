// CONOCIMIENTO_V2 - lo que la empresa tiene guardado y sus profesionales pueden recordar.
import {useEffect,useState,useSyncExternalStore} from "react";
import {isRealSession,captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {recallKnowledge,readKnowledge} from "../../api/cognitive-knowledge";
import StudyPanel from "./StudyPanel";
import {Lightbulb,Search} from "lucide-react";
import {Hoja} from "../piel-v1/Piel";
import {projectKnowledge,projectSources} from "../../product/knowledge/projection";
import {searchLibrary,sourceSummary} from "../../product/knowledge/library";
import {validateList,validateDetail,validRef,type MemoryKind,type Ref,type Detail} from "./knowledge-read-model";
const CLASES:Record<MemoryKind,[string,string]>={semantic:["Datos","Todavía no hay datos guardados."],episodic:["Lo que ha pasado","Todavía no hay nada apuntado."],procedural:["Cómo se hace","Todavía no hay maneras de trabajar guardadas."],autobiographical:["Su historia","Todavía no hay nada de su historia."],working:["Ahora mismo","No tienen nada entre manos apuntado."]};
/** Cuánto hay que fiarse, dicho para una persona. */
const SEGURO:Record<string,string>={reported_fact:"Alguien lo dijo",inference:"Lo ha deducido tu equipo",hypothesis:"Es una suposición",contradicted:"Se ha desmentido",verified_fact:"Comprobado"};
export default function RealKnowledge(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedKnowledge key={revision}/>;
}
function ScopedKnowledge(){
 const [session]=useState(captureSession),[kind,setKind]=useState<MemoryKind>("semantic"),[query,setQuery]=useState(""),[reload,setReload]=useState(0);
 const [rows,setRows]=useState<Ref[]>([]),[partial,setPartial]=useState(false),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 const [selected,setSelected]=useState<Ref|null>(null),[detailTick,setDetailTick]=useState(0),[detail,setDetail]=useState<Detail|null>(null),[detailError,setDetailError]=useState("");
 const tenant=session.session?.tenantId;
 useEffect(()=>{
  const ctrl=new AbortController();setRows([]);setSelected(null);setDetail(null);setDetailError("");setLoading(true);setError("");setPartial(false);
  if(!tenant||!isRealSession(session.session)){setError("No he podido confirmar tu empresa.");setLoading(false);return;}
  void recallKnowledge(kind,ctrl.signal).then(result=>{
   if(ctrl.signal.aborted||!session.isCurrent())return;
   setRows(validateList(result.hits,tenant,kind));setPartial(result.degraded!==false);setLoading(false);
  }).catch(()=>{if(!ctrl.signal.aborted&&session.isCurrent()){setRows([]);setError("Ahora mismo no puedo leer lo que hay guardado.");setLoading(false);}});
  return ()=>ctrl.abort();
 },[kind,reload,session,tenant]);
 useEffect(()=>{
  // Opening another entry already cleared the previous one. Periodic revalidation keeps the
  // verified content on screen and removes it only if the source no longer confirms it.
  const ctrl=new AbortController();setDetailError("");
  if(!selected||!tenant)return;
  void readKnowledge(selected.id,ctrl.signal).then(result=>{
   if(!ctrl.signal.aborted&&session.isCurrent())setDetail(validateDetail(result,selected,tenant));
  }).catch(()=>{if(!ctrl.signal.aborted&&session.isCurrent()){setDetail(null);setDetailError("No he podido abrir esta información.");}});
  return ()=>ctrl.abort();
 },[selected,session,tenant,detailTick]);
 useEffect(()=>{
  if(!selected)return;
  const timer=window.setInterval(()=>{if(!validRef(selected,tenant??"")){setSelected(null);setDetail(null);}else{setDetailTick(n=>n+1);}},15000);
  return ()=>window.clearInterval(timer);
 },[selected,tenant]);
 if(!session.isCurrent())return null;
 const again=()=>{setRows([]);setSelected(null);setDetail(null);setError("");setLoading(true);setReload(n=>n+1);};
 const items=searchLibrary(rows.flatMap(r=>{const item=projectKnowledge(r,tenant??"");return item?[item]:[];}),query,Date.now());
 const open=detail&&selected&&detail.id===selected.id&&detail.revision===selected.revision&&validRef(detail,tenant??"")?detail:null;
 const sources=open?sourceSummary(projectSources(open,tenant??""),"partial").declared:0;
 return <section aria-label="Lo que sabe tu equipo">
 <div className="cu-filter" role="group" aria-label="Qué clase">{(Object.keys(CLASES) as MemoryKind[]).map(k=><button key={k} type="button" aria-pressed={kind===k} onClick={()=>{if(k!==kind){setRows([]);setLoading(true);setKind(k);}}}>{CLASES[k][0]}</button>)}</div>
 {rows.length>0&&<label className="es-search"><Search size={18} aria-hidden="true"/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por título" aria-label="Buscar"/></label>}
 {loading?<p className="pz-quiet" role="status">Abriendo…</p>:error?<div className="pz-empty"><p role="alert">{error}</p><button type="button" className="pz-second" onClick={again}>Probar otra vez</button></div>
 :!items.length?<div className="pz-empty"><p>{rows.length?"No encuentro nada con eso.":CLASES[kind][1]}</p></div>
 :items.map(i=><div className="es-row" key={i.ref.id}><button type="button" onClick={()=>{const r=rows.find(r=>r.id===i.ref.id&&String(r.revision)===i.ref.revision&&validRef(r,tenant??""));if(r){setDetail(null);setDetailError("");setSelected({...r});}}}><span className="es-icon"><Lightbulb size={20}/></span><span><b className="cu-two">{i.title}</b><small>{SEGURO[rows.find(r=>r.id===i.ref.id)?.epistemic??""]??"Sin confirmar"}</small></span></button></div>)}
 {partial&&!loading&&!error&&rows.length>0&&<p className="cu-foot">Aquí salen {rows.length}. Puede haber más guardado: pregúntaselo a tu equipo en el chat.</p>}
 {selected&&<Hoja title={selected.title} onClose={()=>{setSelected(null);setDetail(null);}}>{detailError?<p className="pz-error" role="alert">{detailError}</p>:!open?<p className="pz-quiet" role="status">Abriendo…</p>:<>
  <div className="cu-part"><p style={{whiteSpace:"pre-wrap"}}>{open.said??(/^[[{]/.test(open.body)?"Este recuerdo no tiene un texto que se pueda leer.":open.body)}</p></div>
  <p className="pz-quiet">{SEGURO[open.epistemic]??"Sin confirmar"}.{sources?` Se apoya en ${sources===1?"una fuente":`${sources} fuentes`}.`:""}{open.runtimeOutcome?" Cuenta cómo acabó un trabajo, no que el objetivo se haya cumplido.":""}</p>
  <StudyPanel key={open.id+":"+open.revision} root={{id:open.id,revision:open.revision,kind:"memory"}}/></>}</Hoja>}
 </section>;
}
