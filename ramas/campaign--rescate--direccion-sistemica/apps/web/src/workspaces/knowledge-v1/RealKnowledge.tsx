import {useEffect,useLayoutEffect,useState,useSyncExternalStore} from "react";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {recallKnowledge,readKnowledge} from "../../api/cognitive-knowledge";
import StudyPanel from "./StudyPanel";
import {knowledgeNavigationContext,type KnowledgeNavigationContext} from "./navigation-reference";
type NavigationProps={onNavigationContext?:(context:KnowledgeNavigationContext|null)=>void};
import {memoryKinds,memoryLabels,validateList,validateDetail,epistemicLabel,validRef,type MemoryKind,type Ref,type Detail} from "./knowledge-read-model";
export default function RealKnowledge(props:NavigationProps){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedKnowledge key={revision} {...props}/>;
}
function ScopedKnowledge({onNavigationContext}:NavigationProps){
 const [session]=useState(captureSession),[kind,setKind]=useState<MemoryKind>("semantic"),[query,setQuery]=useState(""),[reload,setReload]=useState(0);
 const [rows,setRows]=useState<Ref[]>([]),[partial,setPartial]=useState(false),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 const [selected,setSelected]=useState<Ref|null>(null),[detailTick,setDetailTick]=useState(0),[detail,setDetail]=useState<Detail|null>(null),[detailError,setDetailError]=useState("");
 const tenant=session.session?.tenantId;
 useEffect(()=>{
  const ctrl=new AbortController();setRows([]);setSelected(null);setDetail(null);setDetailError("");setLoading(true);setError("");setPartial(false);
  if(!tenant||session.session?.mode!=="live"){setError("Empresa autorizada no resuelta");setLoading(false);return;}
  void recallKnowledge(kind,ctrl.signal).then(result=>{
   if(ctrl.signal.aborted||!session.isCurrent())return;
   setRows(validateList(result.hits,tenant,kind));setPartial(result.degraded!==false);setLoading(false);
  }).catch(e=>{if(!ctrl.signal.aborted&&session.isCurrent()){setRows([]);setError(e instanceof Error?e.message:"Recuperación no disponible");setLoading(false);}});
  return ()=>ctrl.abort();
 },[kind,reload,session,tenant]);
 useEffect(()=>{
  const ctrl=new AbortController();setDetailError("");
  if(!selected||!tenant)return;
  void readKnowledge(selected.id,ctrl.signal).then(result=>{
   if(!ctrl.signal.aborted&&session.isCurrent())setDetail(validateDetail(result,selected,tenant));
  }).catch(e=>{if(!ctrl.signal.aborted&&session.isCurrent()){setDetail(null);setDetailError(e instanceof Error?e.message:"Referencia no disponible");}});
  return ()=>ctrl.abort();
 },[selected,session,tenant,detailTick]);
 useEffect(()=>{
  if(!selected)return;
  const timer=window.setInterval(()=>{if(!validRef(selected,tenant??"")){setSelected(null);setDetail(null);}else{setDetail(null);setDetailTick(n=>n+1);}},15000);
  return ()=>window.clearInterval(timer);
 },[selected,tenant]);
 const navigation=knowledgeNavigationContext(tenant??"",selected,detail,session.isCurrent());
 const resourceId=navigation.resource?.id,resourceRevision=navigation.resource?.revision;
 useLayoutEffect(()=>{
  if(!onNavigationContext)return;
  if(session.isCurrent())onNavigationContext({surfaceId:"memory",...(resourceId&&resourceRevision?{resource:{id:resourceId,revision:resourceRevision}}:{})});
  return ()=>onNavigationContext(null);
 },[onNavigationContext,session,resourceId,resourceRevision]);
 if(!session.isCurrent())return null;
 const clear=()=>{setRows([]);setSelected(null);setDetail(null);setError("");setDetailError("");setLoading(true);};
 return <div className="agntia-workspace kw"><header className="kw-top"><span>Mi empresa / Conocimiento</span><button onClick={()=>{clear();setReload(n=>n+1);}}>Actualizar</button></header><div className="kw-body"><main className="kw-main"><article className="kw-paper"><h1>Conocimiento</h1><p>Piloto de lectura · memorias autorizadas del actor actual. No es el patrimonio completo de la empresa.</p><nav className="kw-tabs">{memoryKinds.map(k=><button key={k} aria-current={kind===k?"page":undefined} onClick={()=>{if(k!==kind){clear();setKind(k);}}}>{memoryLabels[k]}</button>)}</nav><label className="kw-search"><input value={query} onChange={e=>{setQuery(e.target.value);setSelected(null);setDetail(null);setDetailError("");}} placeholder="Filtrar títulos recuperados"/></label>
 {loading&&<p role="status">Consultando memorias…</p>}{error&&<p role="alert">{error}</p>}{partial&&<p>Recuperación parcial, no es un censo.</p>}{!loading&&!error&&!rows.length&&<p>Sin memorias disponibles en esta consulta.</p>}
 {rows.filter(r=>validRef(r,tenant??"")&&r.title.toLowerCase().includes(query.toLowerCase())).map(r=><button className="kw-result" key={r.id} onClick={()=>{setDetail(null);setDetailError("");setSelected({...r});}}>{r.title}<small>{epistemicLabel(r.epistemic)} · rev. {r.revision}</small></button>)}
 {selected&&<section><h2>{selected.title}</h2><button onClick={()=>{setSelected(null);setDetail(null);}}>Cerrar</button>{detailError&&<p role="alert">{detailError}</p>}{!detail&&!detailError&&<p>Verificando referencia…</p>}{detail&&detail.id===selected.id&&detail.revision===selected.revision&&validRef(detail,tenant??"")&&<><p>{epistemicLabel(detail.epistemic)} · rev. {detail.revision}</p><p style={{whiteSpace:"pre-wrap"}}>{detail.body}</p><p>{detail.evidence.length} referencias declaradas; disponibilidad individual no certificada.</p><StudyPanel key={detail.id+":"+detail.revision} root={{id:detail.id,revision:detail.revision,kind:"memory"}}/>{detail.runtimeOutcome&&<p>Alcance del resultado: {detail.runtimeOutcome.scope}; no equivale a logro empresarial.</p>}</>}</section>}
 <section className="kw-related"><h2>Biblioteca, mapa y edición</h2><p>Montaje editorial y revisión gobernada pendientes. El estudio de relaciones se abre desde una referencia autorizada. No se crean, editan ni eliminan recuerdos desde este piloto.</p></section></article></main></div></div>;
}
