import InkTitle from "../../components/InkTitle";
import {useState,useSyncExternalStore} from "react";
import {isSyntheticWorkspace,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import LiveTaskBoard from "./LiveTaskBoard";
import TaskBoard from "./TaskBoard";
import AutomationStudio from "./AutomationStudio";
import {ProcedureLibrary} from "../../product/procedures/ProcedureLibrary";
import "./workspace.css";
export default function TasksAutomationsWorkspace(){const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);return isSyntheticWorkspace()?<DemoTasks key={revision}/>:<LiveTasks key={revision}/>;}
function LiveTasks(){const [mode,setMode]=useState<"tasks"|"automation">("tasks");return <main className="ta-root"><header><small>MI EMPRESA / OPERACIONES</small><h1><InkTitle>{mode==="tasks"?"Tareas":"Automatizaciones"}</InkTitle></h1><p>Tu criterio. El trabajo coordinado por LAIA.</p><nav className="ta-tabs"><button aria-pressed={mode==="tasks"} onClick={()=>setMode("tasks")}>Tareas</button><button aria-pressed={mode==="automation"} onClick={()=>setMode("automation")}>Automatizaciones</button></nav></header>{mode==="tasks"?<LiveTaskBoard/>:<ProcedureLibrary/>}</main>}
function DemoTasks(){const [mode,setMode]=useState<"tasks"|"automation">("tasks");return <main className="ta-root"><header><small>MI EMPRESA / OPERACIONES · DEMO</small><h1><InkTitle>{mode==="tasks"?"Tareas":"Automatizaciones"}</InkTitle></h1><p>Tu criterio. El trabajo coordinado por LAIA.</p><nav className="ta-tabs"><button aria-pressed={mode==="tasks"} onClick={()=>setMode("tasks")}>Tareas</button><button aria-pressed={mode==="automation"} onClick={()=>setMode("automation")}>Automatizaciones</button></nav></header><div hidden={mode!=="tasks"}><TaskBoard onAutomation={()=>setMode("automation")}/></div><div hidden={mode!=="automation"}><AutomationStudio/></div></main>}
