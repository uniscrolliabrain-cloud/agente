import {useEffect,useState,useSyncExternalStore} from "react";
import {apiFetch,ApiError,captureSession,isSyntheticWorkspace,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {parseSopCatalog,type SopSummary} from "./sop-catalog-model";
export default function SopCatalogChip({disabled}:{disabled:boolean}){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedChip key={revision} disabled={disabled}/>;
}
function ScopedChip({disabled}:{disabled:boolean}){
 const [open,setOpen]=useState(false),[items,setItems]=useState<SopSummary[]>([]),[truncated,setTruncated]=useState(false);
 const [status,setStatus]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [session]=useState(captureSession);
 useEffect(()=>{
  if(!open)return;
  const controller=new AbortController();setItems([]);setStatus("loading");setError("");
  if(isSyntheticWorkspace()||!session.session?.tenantId||!session.isCurrent()){setStatus("error");setError("Catálogo real no disponible en esta sesión");return;}
  const tenant=session.session.tenantId;
  void apiFetch<unknown>("/api/chat-sop-catalog",{signal:controller.signal}).then(raw=>{
   const page=parseSopCatalog(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   setItems(page.items);setTruncated(page.truncated);setStatus("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;setStatus("error");setError(e instanceof ApiError&&e.status===403?"Acceso al catálogo no autorizado":"No se pudo verificar el catálogo");});
  return()=>controller.abort();
 },[open,session]);
 if(!session.isCurrent())return null;
 return <><button className="v2-composer-chip cux-sop" type="button" disabled={disabled} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>SOPs de Mi empresa</button>
 {open&&<div role="region" aria-label="Procedimientos de mi empresa" className="v2-composer-chip" style={{display:"block",maxHeight:180,overflowY:"auto",whiteSpace:"normal"}}>
 <button type="button" onClick={()=>setOpen(false)}>Cerrar catálogo</button>
 {status==="loading"?<p role="status">Consultando…</p>:status==="error"?<p role="alert">{error}</p>:<>
 <p>Definiciones registradas en tu ámbito. Activación no acredita ejecución ni permiso.</p>
 {items.map(x=><p key={x.id}>{x.name} · v{x.version} · {x.active?"Activo declarado":"Inactivo"}</p>)}
 {!items.length&&<p>No hay definiciones visibles.</p>}{truncated&&<p>Consulta limitada a 50 registros.</p>}
 <p>Delegación y aprobación pendientes de certificación.</p></>}
 </div>}</>;
}
