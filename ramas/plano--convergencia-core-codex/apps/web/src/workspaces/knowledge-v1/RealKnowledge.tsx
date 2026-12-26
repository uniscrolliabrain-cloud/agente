import {useEffect,useState,useSyncExternalStore,useRef} from "react";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {recallKnowledge,readKnowledge} from "../../api/cognitive-knowledge";
import StudyPanel from "./StudyPanel";
import {memoryKinds,memoryLabels,validateRecall,matchingReference,validateDetail,epistemicLabel,validRef,type MemoryKind,type Ref,type Detail} from "./knowledge-read-model";
export default function RealKnowledge(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedKnowledge key={revision}/>;
}
function ScopedKnowledge(){
 const [session]=useState(captureSession),[kind,setKind]=useState<MemoryKind>("semantic"),[query,setQuery]=useState(""),[reload,setReload]=useState(0);
 const [rows,setRows]=useState<Ref[]>([]),[partial,setPartial]=useState(false),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 const [selected,setSelected]=useState<Ref|null>(null),[detail,setDetail]=useState<Detail|null>(null),[detailError,setDetailError]=useState("");
 const tenant=session.session?.tenantId;
 const listGeneration=useRef(0),detailGeneration=useRef(0);
 const clear=()=>{listGeneration.current++;detailGeneration.current++;setRows([]);setSelected(null);setDetail(null);setError("");setDetailError("");setPartial(false);setLoading(true);};
 const refresh=()=>{clear();setReload(n=>n+1);};
 useEffect(()=>{
  const ctrl=new AbortController(),generation=listGeneration.current;setRows([]);setSelected(null);setDetail(null);setDetailError("");setLoading(true);setError("");setPartial(false);
  if(!tenant||session.session?.mode!=="live"){setError("Empresa autorizada no resuelta");setLoading(false);return;}
  void recallKnowledge(kind,ctrl.signal).then(result=>{
   if(ctrl.signal.aborted||!session.isCurrent()||generation!==listGeneration.current)return;
   const validated=validateRecall(result,tenant,kind);setRows(validated.hits);setPartial(validated.degraded);setLoading(false);
  }).catch(e=>{if(!ctrl.signal.aborted&&session.isCurrent()&&generation===listGeneration.current){setRows([]);setError(e instanceof Error?e.message:"Recuperación no disponible");setLoading(false);}});
  return ()=>ctrl.abort();
 },[kind,reload,session,tenant]);
 useEffect(()=>{
  const ctrl=new AbortController(),generation=detailGeneration.current;setDetailError("");setDetail(null);
  if(!selected||!tenant)return;
  void readKnowledge(selected.id,ctrl.signal).then(result=>{
   if(!ctrl.signal.aborted&&session.isCurrent()&&generation===detailGeneration.current)setDetail(validateDetail(result,selected,tenant));
  }).catch(e=>{if(!ctrl.signal.aborted&&session.isCurrent()&&generation===detailGeneration.current){setDetail(null);setRows(old=>old.filter(r=>r.id!==selected.id));setDetailError(e instanceof Error?e.message:"Referencia no disponible");setSelected(null);setError("La referencia ya no está disponible o no pudo verificarse.");}});
  return ()=>ctrl.abort();
 },[selected,session,tenant]);
 // Expiry is enforced for the entire recalled list, not just the open detail.
 // Revalidation clears old content before requesting a fresh authorized snapshot.
 useEffect(()=>{
  const timer=window.setTimeout(refresh,15000);
  const visible=()=>{if(document.visibilityState==="visible")refresh();};
  window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",visible);
  return ()=>{window.clearTimeout(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",visible);};
 },[kind,reload,session]);
 useEffect(()=>{
  const expiry=Math.min(...rows.flatMap(row=>row.expiresAt?[Date.parse(row.expiresAt)]:[]));
  if(!Number.isFinite(expiry))return;
  const timer=window.setTimeout(refresh,Math.max(0,Math.min(15000,expiry-Date.now())));
  return ()=>window.clearTimeout(timer);
 },[rows,kind,reload]);
 if(!session.isCurrent())return null;
 const currentSelection=selected&&matchingReference(rows,selected,tenant??"");
 return <div className="agntia-workspace kw"><header className="kw-top"><span>Mi empresa / Conocimiento</span><button onClick={refresh}>Actualizar</button></header><div className="kw-body"><main className="kw-main"><article className="kw-paper"><h1>Conocimiento</h1><p>Piloto de lectura · memorias autorizadas del actor actual. No es el patrimonio completo de la empresa.</p><nav className="kw-tabs">{memoryKinds.map(k=><button key={k} aria-current={kind===k?"page":undefined} onClick={()=>{if(k!==kind){clear();setKind(k);}}}>{memoryLabels[k]}</button>)}</nav><label className="kw-search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Filtrar títulos recuperados"/></label>
 {loading&&<p role="status">Consultando memorias…</p>}{error&&<p role="alert">{error}</p>}{partial&&<p>Recuperación parcial, no es un censo.</p>}{!loading&&!error&&!rows.length&&<p>Sin memorias disponibles en esta consulta.</p>}
 {rows.filter(r=>validRef(r,tenant??"")&&r.title.toLowerCase().includes(query.toLowerCase())).map(r=><button className="kw-result" key={r.id} onClick={()=>{detailGeneration.current++;setDetail(null);setDetailError("");setSelected({...r});}}>{r.title}<small>{epistemicLabel(r.epistemic)} · rev. {r.revision}</small></button>)}
 {currentSelection&&<section><h2>{currentSelection.title}</h2><button onClick={()=>{detailGeneration.current++;setSelected(null);setDetail(null);}}>Cerrar</button>{detailError&&<p role="alert">{detailError}</p>}{!detail&&!detailError&&<p>Verificando referencia…</p>}{detail&&matchingReference([detail],currentSelection,tenant??"")&&<><p>{epistemicLabel(detail.epistemic)} · rev. {detail.revision}</p><p style={{whiteSpace:"pre-wrap"}}>{detail.body}</p><p>{detail.evidence.length} referencias declaradas; disponibilidad individual no certificada.</p><StudyPanel key={detail.id+":"+detail.revision} root={{id:detail.id,revision:detail.revision,kind:"memory"}}/>{detail.runtimeOutcome&&<p>Alcance del resultado: {detail.runtimeOutcome.scope}; no equivale a logro empresarial.</p>}</>}</section>}
 <section className="kw-related"><h2>Biblioteca, mapa y edición</h2><p>Montaje editorial y revisión gobernada pendientes. El estudio de relaciones se abre desde una referencia autorizada. No se crean, editan ni eliminan recuerdos desde este piloto.</p></section></article></main></div></div>;
}
