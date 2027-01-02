import {useEffect,useState,useSyncExternalStore} from "react";
import { txt } from "../../i18n";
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
  if(isSyntheticWorkspace()||!session.session?.tenantId||!session.isCurrent()){setStatus("error");setError(txt("Catálogo real no disponible en esta sesión"));return;}
  const tenant=session.session.tenantId;
  void apiFetch<unknown>("/api/chat-sop-catalog",{signal:controller.signal}).then(raw=>{
   const page=parseSopCatalog(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   setItems(page.items);setTruncated(page.truncated);setStatus("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;setStatus("error");setError(e instanceof ApiError&&e.status===403?txt("Acceso al catálogo no autorizado"):txt("No se pudo verificar el catálogo"));});
  return()=>controller.abort();
 },[open,session]);
 if(!session.isCurrent())return null;
 return <><button className="v2-composer-chip cux-sop" type="button" disabled={disabled} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{txt("SOPs de Mi empresa")}</button>
 {open&&<div role="region" aria-label={txt("Procedimientos de mi empresa")} className="v2-composer-chip" style={{display:"block",maxHeight:180,overflowY:"auto",whiteSpace:"normal"}}>
 <button type="button" onClick={()=>setOpen(false)}>{txt("Cerrar catálogo")}</button>
 {status==="loading"?<p role="status">{txt("Consultando…")}</p>:status==="error"?<p role="alert">{error}</p>:<>
 <p>{txt("Definiciones registradas en tu ámbito. Activación no acredita ejecución ni permiso.")}</p>
 {items.map(x=><p key={x.id}>{x.name} {" "}{txt("· v")}{x.version} · {x.active?txt("Activo declarado"):txt("Inactivo")}</p>)}
 {!items.length&&<p>{txt("No hay definiciones visibles.")}</p>}{truncated&&<p>{txt("Consulta limitada a 50 registros.")}</p>}
 <p>{txt("Delegación y aprobación pendientes de certificación.")}</p></>}
 </div>}</>;
}
