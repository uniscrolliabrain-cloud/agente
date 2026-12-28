import InkTitle from "../../components/InkTitle";
import {useState,useSyncExternalStore} from "react";
import {isSyntheticWorkspace,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import LiveTaskBoard from "./LiveTaskBoard";
import TaskBoard from "./TaskBoard";
import AutomationStudio from "./AutomationStudio";
import {ProcedureLibrary} from "../../product/procedures/ProcedureLibrary";
import {Plus} from "lucide-react";
import {useAppBridge} from "../../lib/app-bridge";
import {useTalkTo} from "../../hooks/useTalkTo";
import {Cabecera,Pantalla} from "../piel-v1/Piel";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";
import "./workspace.css";
export default function TasksAutomationsWorkspace(){const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);return isSyntheticWorkspace()?<DemoTasks key={revision}/>:<LiveTasks key={revision}/>;}
const PARTES=[["trabajo","Trabajo"],["calendario","Calendario"],["procesos","Lo que saben hacer"]] as const;
function LiveTasks(){
 const [parte,setParte]=useState<(typeof PARTES)[number][0]>("trabajo"),bridge=useAppBridge(),talk=useTalkTo("laia");
 return <Pantalla className="es-root cu-wide"><Cabecera title="Tareas" star onBack={()=>bridge?.go("apps")} action={talk&&<button type="button" className="pz-round" aria-label="Encargar algo" onClick={()=>talk("Quiero encargar un trabajo: ")}><Plus size={22}/></button>}/>
 <nav className="es-tabs" aria-label="Qué ver">{PARTES.map(([id,name])=><button key={id} type="button" aria-current={parte===id?"page":undefined} onClick={()=>setParte(id)}>{name}</button>)}</nav>
 {parte==="procesos"?<ProcedureLibrary/>:<LiveTaskBoard view={parte}/>}</Pantalla>;
}
function DemoTasks(){const [mode,setMode]=useState<"tasks"|"automation">("tasks");return <main className="ta-root"><header><small>MI EMPRESA / OPERACIONES · DEMO</small><h1><InkTitle>{mode==="tasks"?"Tareas":"Automatizaciones"}</InkTitle></h1><p>Tu criterio. El trabajo coordinado por LAIA.</p><nav className="ta-tabs"><button aria-pressed={mode==="tasks"} onClick={()=>setMode("tasks")}>Tareas</button><button aria-pressed={mode==="automation"} onClick={()=>setMode("automation")}>Automatizaciones</button></nav></header><div hidden={mode!=="tasks"}><TaskBoard onAutomation={()=>setMode("automation")}/></div><div hidden={mode!=="automation"}><AutomationStudio/></div></main>}
