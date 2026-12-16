import {useEffect,useState} from "react";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {validatePage,type TaskRow,type TaskCursor} from "./live-task-model";
import {WorkBoard} from "../../product/work/WorkBoard";
import {projectRuntimeTask} from "../../product/work/task-projection";
import {workStatusLabel} from "../../product/work/model";
export default function LiveTaskBoard(){
 const [session]=useState(captureSession),[rows,setRows]=useState<TaskRow[]>([]),[cursor,setCursor]=useState<TaskCursor|null>(null);
 const [request,setRequest]=useState<{cursor:TaskCursor|null;revision:number}>({cursor:null,revision:0});
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [query,setQuery]=useState(""),[selected,setSelected]=useState<string|null>(null),[view,setView]=useState("Kanban"),[owner,setOwner]=useState(""),[inspect,setInspect]=useState(true);
 useEffect(()=>{
  const controller=new AbortController();setState("loading");
  if(!session.session?.tenantId||!session.isCurrent()){setState("error");setError("Empresa de sesión no resuelta");return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/agent/tasks"+suffix,{signal:controller.signal}).then(raw=>{
   const page=validatePage(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   setRows(old=>request.cursor?[...new Map([...old,...page.items].map(t=>[t.id,t])).values()]:page.items);setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;setRows([]);setCursor(null);setSelected(null);setState("error");setError(e instanceof ApiError&&e.status===403?"Acceso denegado":"No se pudo verificar el trabajo");});
  return()=>controller.abort();
 },[request,session]);
 if(!session.isCurrent())return null;
 const refresh=()=>{setRows([]);setSelected(null);setCursor(null);setRequest(old=>({cursor:null,revision:old.revision+1}));};
 const visible=rows.filter(t=>(!owner||(owner==="__assigned"?!!t.assignedTo:!t.assignedTo))&&t.title.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").includes(query.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim()));
 const detail=rows.find(t=>t.id===selected),today=new Date().toDateString();
 const filtered=view==="Hoy"?visible.filter(t=>new Date(t.updatedAt).toDateString()===today):view==="Calendario"?visible.filter(t=>t.nextRunAt!==null):visible;
 const names=new Map<string,string>(); // No verified responsible-name source in this read contract.
 const projected=filtered.map(t=>projectRuntimeTask(t,names));
 const columns=[view];
 const cards=(lane:string)=>filtered.filter(()=>lane===view).sort((a,b)=>view==="Calendario"?(a.nextRunAt??"").localeCompare(b.nextRunAt??""):b.updatedAt.localeCompare(a.updatedAt));
 return <><p>Trabajos disponibles en tu cuenta de esta empresa.</p>
 <div className="ta-toolbar">{view!=="Kanban"&&<input aria-label="Buscar tareas" placeholder="Buscar tareas" value={query} onChange={e=>setQuery(e.target.value)}/>}<button onClick={refresh}>Actualizar</button><button onClick={()=>setInspect(v=>!v)}>{inspect?"Ocultar detalle":"Mostrar detalle"}</button><select aria-label="Filtrar asignación" value={owner} onChange={e=>setOwner(e.target.value)}><option value="">Todos los trabajos</option><option value="__assigned">Con responsable</option><option value="__unassigned">Sin responsable</option></select></div>
 <nav className="ta-tabs">{["Hoy","Kanban","Cronología","Calendario","Mi trabajo"].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</nav>
 {view==="Hoy"&&<p>Actualizadas hoy según la fecha local.</p>}{view==="Calendario"&&<p>Próximas ejecuciones registradas; no son citas ni vencimientos.</p>}{view==="Mi trabajo"&&<p>Trabajos disponibles en tu cuenta, no necesariamente asignados a ti.</p>}
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando tareas…</p>:<><p>{filtered.length} de {rows.length} registros cargados{cursor?" · Hay más registros":""}</p>
 <div className={"ta-task-layout "+(!inspect?"ta-wide":"")}>{view==="Kanban"?<WorkBoard items={projected} coverage="partial" query={query} onQueryChange={setQuery} selected={selected?{source:"runtime-tasks",kind:"task",id:selected}:undefined} onSelect={ref=>{setSelected(ref.id);setInspect(true);}}/>:<section className="ta-board">{columns.map(lane=><div className="ta-lane" key={lane}><h3>{lane}<span>{cards(lane).length}</span></h3>{cards(lane).map(t=><button className="ta-task" key={t.id} aria-pressed={selected===t.id} onClick={()=>{setSelected(t.id);setInspect(true)}}><small>{workStatusLabel(projectRuntimeTask(t,names))}</small><strong>{t.title}</strong><span>{t.assignedTo?"Con responsable":"Sin asignar"}</span><span>{view==="Calendario"?t.nextRunAt:t.updatedAt}</span></button>)}</div>)}</section>}{inspect&&detail&&<aside className="ta-panel"><small>Detalle del trabajo</small><h2>{detail.title}</h2><p>Estado: {workStatusLabel(projectRuntimeTask(detail,names))}</p><p>{detail.assignedTo?"Tiene responsable asignado":"Sin responsable asignado"}</p><p>Una tarea finalizada no acredita por sí sola el logro empresarial.</p><p>Los cambios de estado todavía no están disponibles desde este tablero.</p></aside>}</div>
 {!filtered.length&&<p>No hay tareas en esta selección.</p>}{cursor&&<button onClick={()=>setRequest(old=>({cursor,revision:old.revision+1}))}>Cargar más</button>}</>}</>;
}
