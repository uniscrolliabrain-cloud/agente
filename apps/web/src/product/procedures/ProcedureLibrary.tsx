// Lo que cada profesional sabe hacer: la lista del catálogo de la empresa y a quién pedírselo.
import {ListChecks,Search} from "lucide-react";
import { txt } from "../../i18n";
import {Hoja} from "../../workspaces/piel-v1/Piel";
import {useEffect,useState} from "react";
import {useAppBridge} from "../../lib/app-bridge";
import {useTeam} from "../../hooks/useTalkTo";
import {personOf} from "../../workspaces/agenda-v1/model";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {projectCatalog,filterProcedures,type ProcedureCatalog} from "./catalog";
const ESTADO={active:txt("Listo para usar"),inactive:txt("Apagado"),unknown:txt("Sin confirmar")} as const;
export function ProcedureLibrary(){
 const [session]=useState(captureSession);
 const [catalog,setCatalog]=useState<ProcedureCatalog|null>(null);
 const [query,setQuery]=useState("");
 const [selected,setSelected]=useState<string|null>(null);
 const [refresh,setRefresh]=useState(0);
 const [state,setState]=useState<"loading"|"ready"|"error">("loading");
 const [error,setError]=useState("");
 useEffect(()=>{
  const controller=new AbortController();
  setCatalog(null);setSelected(null);setState("loading");
  const tenant=session.session?.tenantId;
  if(!tenant||!session.isCurrent()){setState("error");setError(txt("No se pudo confirmar la empresa."));return;}
  void apiFetch<unknown>("/api/chat-sop-catalog",{signal:controller.signal}).then(raw=>{
   if(controller.signal.aborted||!session.isCurrent())return;
   setCatalog(projectCatalog(raw,tenant));setState("ready");
  }).catch(e=>{if(!controller.signal.aborted&&session.isCurrent()){setCatalog(null);setState("error");setError(e instanceof ApiError&&e.status===403?txt("No tienes acceso a esta biblioteca."):txt("No se pudo consultar la biblioteca."));}});
  return()=>controller.abort();
 },[refresh,session]);
 const team=useTeam(),bridge=useAppBridge();
 if(!session.isCurrent())return null;
 const items=filterProcedures(catalog?.items??[],query);
 const detail=items.find(p=>p.ref.id===selected);
 const owners=detail?(team??[]).filter(t=>t.procedures.includes(detail.ref.id)):[];
 const again=()=>{setCatalog(null);setSelected(null);setState("loading");setRefresh(n=>n+1);};
 return <section className="es-body" aria-label={txt("Lo que saben hacer")}>
 {(catalog?.items.length??0)>0&&<label className="es-search"><Search size={18} aria-hidden="true"/><input type="search" aria-label={txt("Buscar")} placeholder={txt("Buscar lo que saben hacer")} value={query} onChange={e=>setQuery(e.target.value)}/></label>}
 {state==="loading"?<p className="pz-quiet" role="status">{txt("Abriendo…")}</p>:state==="error"?<div className="pz-empty"><p role="alert">{error}</p><button type="button" className="pz-second" onClick={again}>{txt("Probar otra vez")}</button></div>
 :!items.length?<div className="pz-empty"><p>{catalog?.items.length?txt("No encuentro nada con eso."):txt("Tu equipo todavía no tiene procesos guardados.")}</p></div>
 :<>{items.map(p=><div className="es-row" key={p.ref.id}><button type="button" onClick={()=>setSelected(p.ref.id)}><span className="es-icon"><ListChecks size={20}/></span><span><b className="cu-two">{p.name}</b><small>{ESTADO[p.configuration]}</small></span></button></div>)}{catalog?.coverage==="partial"&&<p className="cu-foot">{txt("Aquí salen los primeros")}{" "}{catalog.items.length}{txt(". Saben más: pregúntaselo en el chat.")}</p>}</>}
 {detail&&<Hoja title={detail.name} onClose={()=>setSelected(null)}><p className="pz-quiet">{ESTADO[detail.configuration]}</p>{team&&(owners.length?<><p>{txt("Lo sabe hacer")}{" "}{owners.map(o=>personOf(o.person).name).join(", ")}.</p>{bridge&&<div className="pz-wrap">{owners.filter(o=>o.talk).map(o=><button key={o.person} type="button" className="pz-main" onClick={()=>{setSelected(null);bridge.talk(o.talk,txt("Quiero que hagas «{nombre}». ¿Qué necesitas de mí?", { nombre: detail.name }));}}>{txt("Pedírselo a")}{" "}{personOf(o.person).name}</button>)}</div>}</>:<p>{txt("Todavía no lo tiene nadie del equipo.")}</p>)}</Hoja>}
 </section>;
}
