import {useEffect,useState} from "react";
import {useAppBridge} from "../../lib/app-bridge";
import {useTeam} from "../../hooks/useTalkTo";
import {personOf} from "../../workspaces/agenda-v1/model";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {projectCatalog,filterProcedures,configurationLabel,type ProcedureCatalog,type Procedure} from "./catalog";
export function ProcedureLibrary(){
 const [session]=useState(captureSession);
 const [catalog,setCatalog]=useState<ProcedureCatalog|null>(null);
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState<Procedure["configuration"]| "all">("all");
 const [selected,setSelected]=useState<string|null>(null);
 const [refresh,setRefresh]=useState(0);
 const [state,setState]=useState<"loading"|"ready"|"error">("loading");
 const [error,setError]=useState("");
 useEffect(()=>{
  const controller=new AbortController();
  setCatalog(null);setSelected(null);setState("loading");
  const tenant=session.session?.tenantId;
  if(!tenant||!session.isCurrent()){setState("error");setError("No se pudo confirmar la empresa.");return;}
  void apiFetch<unknown>("/api/chat-sop-catalog",{signal:controller.signal}).then(raw=>{
   if(controller.signal.aborted||!session.isCurrent())return;
   setCatalog(projectCatalog(raw,tenant));setState("ready");
  }).catch(e=>{if(!controller.signal.aborted&&session.isCurrent()){setCatalog(null);setState("error");setError(e instanceof ApiError&&e.status===403?"No tienes acceso a esta biblioteca.":"No se pudo consultar la biblioteca.");}});
  return()=>controller.abort();
 },[refresh,session]);
 const team=useTeam(),bridge=useAppBridge();
 if(!session.isCurrent())return null;
 const items=filterProcedures(catalog?.items??[],query,filter==="all"?undefined:filter);
 const detail=items.find(p=>p.ref.id===selected);
 const owners=detail?(team??[]).filter(t=>t.procedures.includes(detail.ref.id)):[];
 return <section aria-label="Biblioteca de procedimientos"><div className="ta-toolbar"><input aria-label="Buscar procedimientos" placeholder="Buscar procedimiento" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Filtrar configuración" value={filter} onChange={e=>{const v=e.target.value;if(v==="all"||v==="active"||v==="inactive"||v==="unknown")setFilter(v);}}><option value="all">Todos</option><option value="active">Configurados como activos</option><option value="inactive">Configurados como inactivos</option><option value="unknown">Sin confirmar</option></select><button disabled={state==="loading"} onClick={()=>{setCatalog(null);setSelected(null);setState("loading");setRefresh(n=>n+1)}}>Actualizar</button></div>
 {state==="loading"?<p role="status">Consultando procedimientos…</p>:state==="error"?<p role="alert">{error}</p>:<><p>{items.length} de {catalog?.items.length??0} procedimientos consultados{catalog?.coverage==="partial"?" · Hay más registros":""}.</p><div className="ta-task-layout"><section className="ta-board"><div className="ta-lane"><h3>Biblioteca</h3>{items.map(p=><button key={p.ref.id} className="ta-task" aria-pressed={p.ref.id===selected} onClick={()=>setSelected(p.ref.id)}><strong>{p.name}</strong><small>{configurationLabel(p)}</small></button>)}{!items.length&&<p>No hay procedimientos en esta consulta.</p>}</div></section>{detail&&<aside className="ta-panel"><h2>{detail.name}</h2><p>{configurationLabel(detail)}</p>{team&&(owners.length?<><p>Lo sabe hacer {owners.map(o=>personOf(o.person).name).join(", ")}.</p>{bridge&&owners.filter(o=>o.talk).map(o=><button key={o.person} onClick={()=>bridge.talk(o.talk,`Quiero que hagas «${detail.name}». ¿Qué necesitas de mí?`)}>Pedírselo a {personOf(o.person).name}</button>)}</>:<p>Todavía no lo tiene nadie del equipo.</p>)}</aside>}</div></>}</section>;
}
