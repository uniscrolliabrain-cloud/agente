import {useEffect,useRef,useState} from "react";
import {ApiError,captureSession,subscribeToSessionChanges} from "../../api/client";
import {listOperationReviews,readOperationReview,rejectOperationReview,type ReviewCursor,type ReviewSnapshot} from "../../api/operations";
import {DecisionCard} from "../../product/decisions/DecisionCard";

/** Our own messages are already readable; schema errors are not and stay out of the screen. */
function reviewError(error:unknown,fallback:string):string{
 return error instanceof Error&&error.name==="Error"?error.message:error instanceof ApiError?error.message:fallback;
}
export default function GovernedReviewInbox(){
 const [session]=useState(captureSession);
 const [active,setActive]=useState(session.isCurrent);
 const [rows,setRows]=useState<ReviewSnapshot[]>([]);
 const [cursor,setCursor]=useState<ReviewCursor|null>(null);
 const [selected,setSelected]=useState<ReviewSnapshot|null>(null);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const [loaded,setLoaded]=useState(false);
 const controller=useRef<AbortController|null>(null);
 const seen=useRef(new Set<string>());
 useEffect(()=>{
  const unsubscribe=subscribeToSessionChanges(()=>{
   controller.current?.abort();setActive(false);setRows([]);setSelected(null);setCursor(null);setMessage("");setError("");
  });
  return()=>{unsubscribe();controller.current?.abort();controller.current=null;};
 },[]);
 function begin(){
  if(controller.current||!session.isCurrent())return null;
  const c=new AbortController();controller.current=c;setBusy(true);setError("");return c;
 }
 function current(c:AbortController){return !c.signal.aborted&&session.isCurrent()&&controller.current===c;}
 function finish(c:AbortController){if(controller.current===c){controller.current=null;if(!c.signal.aborted&&session.isCurrent())setBusy(false);}}
 async function load(next:ReviewCursor|null){
  const c=begin();if(!c)return;
  setSelected(null);setMessage("");
  if(!next){seen.current.clear();setRows([]);setCursor(null);setLoaded(false);}
  try{
   const page=await listOperationReviews(next,c.signal);
   if(!current(c))return;
   const key=page.nextCursor?JSON.stringify(page.nextCursor):null;
   if(key&&seen.current.has(key))throw Error("Cursor repetido; actualiza la bandeja");
   if(key)seen.current.add(key);
   setRows(page.items);setCursor(page.nextCursor);setLoaded(true);
  }catch(e){if(current(c)){setRows([]);setCursor(null);setLoaded(false);setError(reviewError(e,"Revisiones no verificables"));}}
  finally{finish(c);}
 }
 async function open(row:ReviewSnapshot){
  const c=begin();if(!c)return;setSelected(null);setMessage("");
  try{
   const detail=await readOperationReview(row.id,c.signal);
   if(!current(c))return;
   if(detail.revision!==row.revision||detail.proposalId!==row.proposalId)throw Error("La revisión cambió; actualiza la bandeja");
   setSelected(detail);
  }catch(e){if(current(c))setError(reviewError(e,"Revisión no disponible"));}
  finally{finish(c);}
 }
 async function reject(){
  if(!selected)return;
  if(Date.parse(selected.expiresAt)<=Date.now()){setSelected(null);setError("Revisión caducada; actualiza la bandeja.");return;}
  const c=begin();if(!c)return;
  try{
   const result=await rejectOperationReview(selected,c.signal);
   if(!current(c))return;
   setSelected(null);setRows([]);setCursor(null);setLoaded(false);
   setMessage(result.status==="denied"?"Decisión devuelta: denegada. Actualiza la bandeja para comprobar el estado.":"Estado devuelto: "+result.status+". No confirma ningún efecto. Actualiza la bandeja.");
  }catch(e){if(current(c)){setSelected(null);setRows([]);setCursor(null);setLoaded(false);setError(reviewError(e,"Decisión no verificable")+". Consulta de nuevo; no se reenvía automáticamente.");}}
  finally{finish(c);}
 }
 if(!active||!session.isCurrent()||session.session?.mode!=="live"||!session.session.tenantId)return null;
 return <section className="cce-section" aria-label="Revisiones gobernadas">
  <h3>Revisiones gobernadas</h3>
  <p>Operaciones que esperan una decisión. Rechazar registra tu decisión; no confirma ningún otro efecto.</p>
  <button className="v2-pill" disabled={busy} onClick={()=>void load(null)}>{loaded?"Actualizar revisiones":"Consultar revisiones"}</button>
  {busy&&<p role="status">Consultando…</p>}{error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
  {loaded&&!rows.length&&<p>{cursor?"Esta página no contiene revisiones visibles. Puedes continuar.":"No hay revisiones visibles en esta página."}</p>}
  {rows.map(row=><article key={row.id} className="v2-suggestion-card"><div><strong>{row.content.operation}</strong><p>Rol: {row.content.roleId} · Caduca: {new Date(row.expiresAt).toLocaleString("es-ES")}</p></div><button className="v2-pill" disabled={busy} onClick={()=>void open(row)}>Ver revisión</button></article>)}
  {cursor&&<button className="v2-pill" disabled={busy} onClick={()=>void load(cursor)}>Página siguiente</button>}
  {selected&&<DecisionCard decision={{ref:{source:"kernel",kind:"review",id:selected.id,revision:selected.revision},title:selected.content.operation,expiresAt:selected.expiresAt,exactContentAvailable:false,allowed:["reject"]}} now={Date.now()} busy={busy} onDecide={choice=>{if(choice==="reject")void reject();}} onClose={()=>{if(!busy)setSelected(null);}}>
   {selected.content.connection&&<p>Cuenta: {selected.content.connection.account} ({selected.content.connection.provider})</p>}
   <details style={{overflowWrap:"anywhere"}}><summary>Datos técnicos</summary>
    <p>Capacidad: {selected.content.capabilityId}</p><p>Propuesta: {selected.proposalId}</p><p>Principal: {selected.content.principal} · Rol: {selected.content.roleId}</p>
    <p>Revisión: {selected.revision}</p><p>Digest de entrada: {selected.content.inputDigest}</p>
    {selected.content.connection&&<p>Generación de la conexión: {selected.content.connection.connectionGeneration}</p>}
   </details>
  </DecisionCard>}
 </section>;
}
