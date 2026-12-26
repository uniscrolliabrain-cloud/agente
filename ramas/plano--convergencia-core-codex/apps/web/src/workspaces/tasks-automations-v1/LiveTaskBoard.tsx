import {useEffect,useRef,useState} from "react";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {laneFor,lanes,validatePage,mergeTaskPage,taskCursorKey,taskTime,taskEvidence,type TaskRow,type TaskCursor} from "./live-task-model";
export default function LiveTaskBoard(){
 const [session]=useState(captureSession),[rows,setRows]=useState<TaskRow[]>([]),[cursor,setCursor]=useState<TaskCursor|null>(null);
 const [request,setRequest]=useState<{cursor:TaskCursor|null;revision:number}>({cursor:null,revision:0});
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [query,setQuery]=useState(""),[selected,setSelected]=useState<string|null>(null),[view,setView]=useState("Kanban"),[owner,setOwner]=useState(""),[inspect,setInspect]=useState(true);
 const traversal=useRef<{rows:TaskRow[];seen:Set<string>}>({rows:[],seen:new Set()});
 const generation=useRef(0);
 const refresh=()=>{
  generation.current++;traversal.current={rows:[],seen:new Set()};
  setRows([]);setSelected(null);setCursor(null);setOwner("");setState("loading");
  setRequest(old=>({cursor:null,revision:old.revision+1}));
 };
 useEffect(()=>{
  const controller=new AbortController();const revision=generation.current;setState("loading");setSelected(null);setError("");
  if(!session.session?.tenantId||session.session.mode!=="live"||!session.isCurrent()){setState("error");setError("Empresa de sesión no resuelta");return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/agent/tasks"+suffix,{signal:controller.signal}).then(raw=>{
   if(controller.signal.aborted||!session.isCurrent()||revision!==generation.current)return;
   const page=validatePage(raw,tenant),previous=request.cursor?traversal.current:{rows:[],seen:new Set<string>()};
   const next=mergeTaskPage(previous.rows,page,request.cursor,previous.seen);
   const seen=new Set(previous.seen);if(page.nextCursor)seen.add(taskCursorKey(page.nextCursor));
   traversal.current={rows:next,seen};setRows(next);setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent()||revision!==generation.current)return;traversal.current={rows:[],seen:new Set()};setRows([]);setOwner("");setCursor(null);setSelected(null);setState("error");setError(e instanceof ApiError&&e.status===403?"Acceso denegado":"No se pudo verificar el trabajo");});
  return()=>controller.abort();
 },[request,session]);
 useEffect(()=>{
  const timer=window.setTimeout(refresh,15000);
  const visible=()=>{if(document.visibilityState==="visible")refresh();};
  window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",visible);
  return()=>{window.clearTimeout(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",visible);};
 },[request,session]);
 if(!session.isCurrent())return null;
 const visible=rows.filter(t=>(!owner||t.assignedTo===owner)&&[t.title,t.id,t.goalId??"",t.assignedTo??""].join(" ").toLowerCase().includes(query.toLowerCase()));
 const detail=rows.find(t=>t.id===selected),today=new Date().toDateString();
 const filtered=view==="Hoy"?visible.filter(t=>new Date(t.updatedAt).toDateString()===today):view==="Calendario"?visible.filter(t=>t.status==="scheduled"&&t.nextRunAt!==null):visible;
 const columns=view==="Kanban"?lanes:[view];
 const cards=(lane:string)=>filtered.filter(t=>view!=="Kanban"||laneFor(t.status)===lane).sort((a,b)=>view==="Calendario"?taskTime(a,true)-taskTime(b,true):taskTime(b)-taskTime(a));
 return <><p>Trabajo nativo de tu ámbito personal en la empresa activa. No incluye todos los trabajos de la organización ni actividades diseñadas.</p>
 <div className="ta-toolbar"><input aria-label="Buscar tareas" placeholder="Buscar tareas o relaciones" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={refresh}>Actualizar</button><button onClick={()=>setInspect(v=>!v)}>{inspect?"Ocultar detalle":"Mostrar detalle"}</button><select aria-label="Filtrar responsable" value={owner} onChange={e=>setOwner(e.target.value)}><option value="">Todos los responsables</option>{[...new Set((state==="ready"?rows:[]).flatMap(t=>t.assignedTo?[t.assignedTo]:[]))].map(id=><option key={id}>{id}</option>)}</select></div>
 <nav className="ta-tabs">{["Hoy","Kanban","Timeline","Calendario","Mi trabajo"].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</nav>
 {view==="Hoy"&&<p>Actualizadas hoy según la fecha local.</p>}{view==="Calendario"&&<p>Programación registrada de tareas; no son citas ni vencimientos.</p>}{view==="Mi trabajo"&&<p>Registros de tu ámbito de almacenamiento, no necesariamente asignados a ti.</p>}
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando tareas…</p>:<><p>{filtered.length} de {rows.length} registros cargados{cursor?" · Hay más registros":""}</p>
 <div className={"ta-task-layout "+(!inspect?"ta-wide":"")}><section className="ta-board">{columns.map(lane=><div className="ta-lane" key={lane}><h3>{lane}<span>{cards(lane).length}</span></h3>{cards(lane).map(t=><button className="ta-task" key={t.id} aria-pressed={selected===t.id} onClick={()=>{setSelected(t.id);setInspect(true)}}><small>{t.kind==="operation"?"Operación":t.kind==="sop"?"Proceso":t.kind} · {t.status}</small><strong>{t.title}</strong><span>Responsable: {t.assignedTo??"Sin asignación"}</span><span>{view==="Calendario"?t.nextRunAt:t.updatedAt}</span></button>)}</div>)}</section>{inspect&&detail&&<aside className="ta-panel"><small>DETALLE NATIVO</small><h2>{detail.title}</h2><p>Estado: {detail.status}</p><p>Responsable: {detail.assignedTo??"Sin asignación"}</p><p>Objetivo: {detail.goalId??"Sin referencia"}</p><p>Acción vinculada: {detail.actionId??"Sin referencia"}</p><p>{taskEvidence(detail)}</p><p>Controles, evidencia y revisión de aprobaciones pendientes de integración certificada.</p></aside>}</div>
 {!filtered.length&&<p>No hay tareas en los registros cargados para esta selección.</p>}{cursor&&<button onClick={()=>{generation.current++;setSelected(null);setState("loading");setRequest(old=>({cursor,revision:old.revision+1}));}}>Cargar más</button>}</>}</>;
}
