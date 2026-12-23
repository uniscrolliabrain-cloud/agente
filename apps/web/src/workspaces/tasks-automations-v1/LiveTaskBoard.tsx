import {useEffect,useRef,useState} from "react";
import {useLiveRefresh} from "../../hooks/useLiveRefresh";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {validatePage,type TaskRow,type TaskCursor} from "./live-task-model";
import {WorkBoard} from "../../product/work/WorkBoard";
import {WorkSchedule} from "../../product/work/WorkSchedule";
import {scheduledWork} from "../../product/work/schedule";
import {projectRuntimeTask} from "../../product/work/task-projection";
import {filterWork,sortWork,workStatusLabel,type WorkItem} from "../../product/work/model";
import {useAppBridge} from "../../lib/app-bridge";
import {useTalkTo} from "../../hooks/useTalkTo";
import {listAgents} from "../../api/agents";
const when=(iso:string|undefined)=>iso&&Number.isFinite(Date.parse(iso))?new Date(iso).toLocaleString("es-ES",{dateStyle:"medium",timeStyle:"short"}):"Sin fecha";
export default function LiveTaskBoard(){
 const [session]=useState(captureSession),[rows,setRows]=useState<TaskRow[]>([]),[cursor,setCursor]=useState<TaskCursor|null>(null);
 const [request,setRequest]=useState<{cursor:TaskCursor|null;revision:number;quiet?:boolean}>({cursor:null,revision:0}),paged=useRef(false);
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [query,setQuery]=useState(""),[selected,setSelected]=useState<string|null>(null),[view,setView]=useState("Kanban"),[owner,setOwner]=useState("all"),[inspect,setInspect]=useState(true);
 useEffect(()=>{
  const controller=new AbortController();if(!request.quiet)setState("loading");
  if(!session.session?.tenantId||!session.isCurrent()){setState("error");setError("Empresa de sesión no resuelta");return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/agent/tasks"+suffix,{signal:controller.signal}).then(raw=>{
   const page=validatePage(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   const more=paged.current=Boolean(request.cursor)||(paged.current&&Boolean(request.quiet));
   setRows(old=>more?[...new Map([...old,...page.items].map(t=>[t.id,t])).values()]:page.items);if(!request.quiet||!more)setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;if(request.quiet&&!(e instanceof ApiError&&e.status===403))return;setRows([]);setCursor(null);setSelected(null);setState("error");setError(e instanceof ApiError&&e.status===403?"Acceso denegado":"No se pudo verificar el trabajo");});
  return()=>controller.abort();
 },[request,session]);
 // Names only improve the labels: if they cannot be read, tasks are still listed without them.
 const [names,setNames]=useState<ReadonlyMap<string,string>>(new Map());
 useEffect(()=>{
  let active=true;
  if(session.isCurrent()&&session.session?.tenantId)void listAgents().then(list=>{if(active&&session.isCurrent()&&Array.isArray(list))setNames(new Map(list.filter(r=>typeof r?.id==="string"&&typeof r.name==="string"&&r.name.trim()).map(r=>[r.id,r.name])));}).catch(()=>{});
  return()=>{active=false;};
 },[session]);
 // Lo que se pausa, responde o cancela en el detalle se vuelve a leer aquí.
 const bridge=useAppBridge(),talk=useTalkTo("laia"),changes=bridge?.tasksRevision??0,seen=useRef(changes);
 useEffect(()=>{if(seen.current!==changes){seen.current=changes;setRequest(old=>({cursor:null,revision:old.revision+1,quiet:true}));}},[changes]);
 useLiveRefresh(()=>{if(state==="ready")setRequest(old=>({cursor:null,revision:old.revision+1,quiet:true}));});
 if(!session.isCurrent())return null;
 const refresh=()=>{setRows([]);setSelected(null);setCursor(null);setRequest(old=>({cursor:null,revision:old.revision+1}));};
 const today=new Date().toDateString();
 const assigned=rows.filter(t=>owner==="all"||(owner==="assigned"?!!t.assignedTo:owner==="unassigned"?!t.assignedTo:t.assignedTo===owner.slice(5)));
 const inView=view==="Hoy"?assigned.filter(t=>new Date(t.updatedAt).toDateString()===today):assigned;
 const filtered=filterWork(inView.map(t=>projectRuntimeTask(t,names)),{query});
 const projected=view==="Calendario"?scheduledWork(filtered,Date.now()).map(e=>e.item):filtered;
 const listed=sortWork(projected);
 const detailRow=rows.find(t=>t.id===selected&&projected.some(i=>i.ref.id===t.id)),detail=detailRow?projectRuntimeTask(detailRow,names):null;
 const hasOwner=new Set(rows.filter(t=>t.assignedTo).map(t=>t.id));
 const ownerLabel=(i:WorkItem)=>i.assignee?.name??(hasOwner.has(i.ref.id)?"Con responsable":"Sin asignar");
 const people=[...new Set(rows.flatMap(t=>t.assignedTo&&names.has(t.assignedTo)?[t.assignedTo]:[]))].sort((x,y)=>names.get(x)!.localeCompare(names.get(y)!,"es"));
 return <><p>Lo que tu equipo tiene entre manos.</p>
 <div className="ta-toolbar"><input aria-label="Buscar tareas" placeholder="Buscar tareas" value={query} onChange={e=>setQuery(e.target.value)}/>{talk&&<button onClick={()=>talk("Quiero encargar un trabajo: ")}>Encargar algo</button>}<button onClick={refresh}>Actualizar</button><button onClick={()=>setInspect(v=>!v)}>{inspect?"Ocultar detalle":"Mostrar detalle"}</button><select aria-label="Filtrar responsable" value={owner} onChange={e=>setOwner(e.target.value)}><option value="all">Todos los responsables</option><option value="assigned">Con responsable</option><option value="unassigned">Sin responsable</option>{people.map(id=><option key={id} value={"role:"+id}>{names.get(id)}</option>)}</select></div>
 <nav className="ta-tabs">{["Hoy","Kanban","Cronología","Calendario","Mi trabajo"].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</nav>
 {view==="Hoy"&&<p>Actualizadas hoy según la fecha local.</p>}{view==="Calendario"&&<p>Próximas ejecuciones registradas; no son citas ni vencimientos.</p>}{view==="Mi trabajo"&&<p>Trabajos disponibles en tu cuenta, no necesariamente asignados a ti.</p>}
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando tareas…</p>:<><p>{projected.length} de {rows.length} registros cargados{cursor?" · Hay más registros":""}</p>
 <div className={"ta-task-layout "+(!inspect?"ta-wide":"")}>{view==="Kanban"?<WorkBoard ownerLabel={ownerLabel} items={projected} coverage="partial" query={query} selected={selected?{source:"runtime-tasks",kind:"task",id:selected}:undefined} onSelect={ref=>{setSelected(ref.id);setInspect(true);}}/>:view==="Calendario"?<WorkSchedule items={projected} ownerLabel={ownerLabel} selected={selected?{source:"runtime-tasks",kind:"task",id:selected}:undefined} onSelect={ref=>{setSelected(ref.id);setInspect(true)}}/>:<section className="ta-board"><div className="ta-lane"><h3>{view}<span>{listed.length}</span></h3>{listed.map(i=><button className="ta-task" key={i.ref.id} aria-pressed={selected===i.ref.id} onClick={()=>{setSelected(i.ref.id);setInspect(true)}}><small>{workStatusLabel(i)}</small><strong>{i.title}</strong><span>{ownerLabel(i)}</span><span>{when(view==="Calendario"?i.scheduledAt:i.updatedAt)}</span></button>)}</div></section>}{inspect&&detail&&<aside className="ta-panel"><small>Detalle del trabajo</small><h2>{detail.title}</h2><p>Estado: {workStatusLabel(detail)}</p><p>Responsable: {ownerLabel(detail)}</p><p>Actualizado: {when(detail.updatedAt)}</p>{detail.scheduledAt&&<p>Próxima ejecución: {when(detail.scheduledAt)}</p>}{bridge&&<button onClick={()=>bridge.openTask(detail.ref.id)}>Abrir trabajo</button>}</aside>}</div>
 {!projected.length&&<p>No hay tareas en esta selección.</p>}{cursor&&<button onClick={()=>setRequest(old=>({cursor,revision:old.revision+1}))}>Cargar más</button>}</>}</>;
}
