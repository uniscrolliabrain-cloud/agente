import InkTitle from "../../components/InkTitle";
import {useEffect,useState,useSyncExternalStore} from "react";
import {isRealSession,captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {recallKnowledge,readKnowledge} from "../../api/cognitive-knowledge";
import StudyPanel from "./StudyPanel";
import {KnowledgeList} from "../../product/knowledge/KnowledgeList";
import {projectKnowledge,projectSources} from "../../product/knowledge/projection";
import {sourceSummary} from "../../product/knowledge/library";
import {memoryKinds,memoryLabels,validateList,validateDetail,epistemicLabel,validRef,type MemoryKind,type Ref,type Detail} from "./knowledge-read-model";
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
  if(!tenant||!isRealSession(session.session)){setError("No he podido identificar tu empresa.");setLoading(false);return;}
  void recallKnowledge(kind,ctrl.signal).then(result=>{
   if(ctrl.signal.aborted||!session.isCurrent())return;
   setRows(validateList(result.hits,tenant,kind));setPartial(result.degraded!==false);setLoading(false);
  }).catch(()=>{if(!ctrl.signal.aborted&&session.isCurrent()){setRows([]);setError("No he podido consultar el conocimiento disponible.");setLoading(false);}});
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
 const clear=()=>{setRows([]);setSelected(null);setDetail(null);setError("");setDetailError("");setLoading(true);};
 return <div className="agntia-workspace kw"><header className="kw-top"><span>Mi empresa / Conocimiento</span><button onClick={()=>{clear();setReload(n=>n+1);}}>Actualizar</button></header><div className="kw-body"><main className="kw-main"><article className="kw-paper"><h1><InkTitle>Conocimiento</InkTitle></h1><p>Consulta el conocimiento disponible en tu cuenta de esta empresa.</p><nav className="kw-tabs">{memoryKinds.map(k=><button key={k} aria-current={kind===k?"page":undefined} onClick={()=>{if(k!==kind){clear();setKind(k);}}}>{memoryLabels[k]}</button>)}</nav><label className="kw-search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por título"/></label>
 {loading&&<p role="status">Consultando conocimiento…</p>}{error&&<p role="alert">{error}</p>}{partial&&<p>La consulta puede no incluir toda la información disponible.</p>}
 {!loading&&!error&&<KnowledgeList items={rows.flatMap(r=>{const item=projectKnowledge(r,tenant??"");return item?[item]:[];})} query={query} coverage="partial" now={Date.now()} onOpen={ref=>{const r=rows.find(r=>r.id===ref.id&&String(r.revision)===ref.revision&&validRef(r,tenant??""));if(r){setDetail(null);setDetailError("");setSelected({...r});}}}/>}
 {selected&&<section><h2>{selected.title}</h2><button onClick={()=>{setSelected(null);setDetail(null);}}>Cerrar</button>{detailError&&<p role="alert">{detailError}</p>}{!detail&&!detailError&&<p>Verificando referencia…</p>}{detail&&detail.id===selected.id&&detail.revision===selected.revision&&validRef(detail,tenant??"")&&<><p>{epistemicLabel(detail.epistemic)}</p><p style={{whiteSpace:"pre-wrap"}}>{detail.body}</p><p>{sourceSummary(projectSources(detail,tenant??""),"partial").declared} {sourceSummary(projectSources(detail,tenant??""),"partial").declared===1?"fuente citada":"fuentes citadas"}. Su disponibilidad todavía no está comprobada.</p><StudyPanel key={detail.id+":"+detail.revision} root={{id:detail.id,revision:detail.revision,kind:"memory"}}/>{detail.runtimeOutcome&&<p>Este registro describe un resultado, no necesariamente un objetivo empresarial conseguido.</p>}</>}</section>}
 </article></main></div></div>;
}
