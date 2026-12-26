import {useEffect,useState} from "react";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {laneFor,lanes,validatePage,type TaskRow,type TaskCursor} from "./live-task-model";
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
 const visible=rows.filter(t=>(!owner||t.assignedTo===owner)&&[t.title,t.id,t.goalId??"",t.assignedTo??""].join(" ").toLowerCase().includes(query.toLowerCase()));
 const detail=rows.find(t=>t.id===selected),today=new Date().toDateString();
 const filtered=view==="Hoy"?visible.filter(t=>new Date(t.updatedAt).toDateString()===today):view==="Calendario"?visible.filter(t=>t.nextRunAt!==null):visible;
 const columns=view==="Kanban"?lanes:[view];
 const cards=(lane:string)=>filtered.filter(t=>view!=="Kanban"||laneFor(t.status)===lane).sort((a,b)=>view==="Calendario"?(a.nextRunAt??"").localeCompare(b.nextRunAt??""):b.updatedAt.localeCompare(a.updatedAt));
 return <><p>Trabajo nativo de tu ámbito personal en la empresa activa. No incluye todos los trabajos de la organización ni actividades diseñadas.</p>
 <div className="ta-toolbar"><input aria-label="Buscar tareas" placeholder="Buscar tareas o relaciones" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={refresh}>Actualizar</button><button onClick={()=>setInspect(v=>!v)}>{inspect?"Ocultar detalle":"Mostrar detalle"}</button><select aria-label="Filtrar responsable" value={owner} onChange={e=>setOwner(e.target.value)}><option value="">Todos los responsables</option>{[...new Set(rows.flatMap(t=>t.assignedTo?[t.assignedTo]:[]))].map(id=><option key={id}>{id}</option>)}</select></div>
 <nav className="ta-tabs">{["Hoy","Kanban","Timeline","Calendario","Mi trabajo"].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</nav>
 {view==="Hoy"&&<p>Actualizadas hoy según la fecha local.</p>}{view==="Calendario"&&<p>Próximas ejecuciones registradas; no son citas ni vencimientos.</p>}{view==="Mi trabajo"&&<p>Registros de tu ámbito de almacenamiento, no necesariamente asignados a ti.</p>}
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando tareas…</p>:<><p>{filtered.length} de {rows.length} registros cargados{cursor?" · Hay más registros":""}</p>
 <div className={"ta-task-layout "+(!inspect?"ta-wide":"")}><section className="ta-board">{columns.map(lane=><div className="ta-lane" key={lane}><h3>{lane}<span>{cards(lane).length}</span></h3>{cards(lane).map(t=><button className="ta-task" key={t.id} aria-pressed={selected===t.id} onClick={()=>{setSelected(t.id);setInspect(true)}}><small>{t.kind} · {t.status}</small><strong>{t.title}</strong><span>Responsable: {t.assignedTo??"Sin asignación"}</span><span>{view==="Calendario"?t.nextRunAt:t.updatedAt}</span></button>)}</div>)}</section>{inspect&&detail&&<aside className="ta-panel"><small>REGISTRO DE TAREA · RUNTIME</small><h2>{detail.title}</h2><p>Estado: {detail.status}</p><p>Responsable: {detail.assignedTo??"Sin asignación"}</p><p>Objetivo: {detail.goalId??"Sin referencia"}</p><p>Referencia de tarea: {detail.id}</p><p>Revisión de lectura: {detail.updatedAt}</p><p>Acción vinculada: {detail.actionId??"Sin referencia"}</p><p>Este registro describe trabajo del Runtime; no es una declaración humana de trabajo realizado. Una tarea finalizada no acredita por sí sola el logro empresarial.</p><p>Registro manual de resultados e inspección de operaciones pendientes de conexión autorizada. Esta vista no crea, ejecuta ni modifica tareas.</p></aside>}</div>
 {!filtered.length&&<p>No hay tareas en esta selección.</p>}{cursor&&<button onClick={()=>setRequest(old=>({cursor,revision:old.revision+1}))}>Cargar más</button>}</>}</>;
}
