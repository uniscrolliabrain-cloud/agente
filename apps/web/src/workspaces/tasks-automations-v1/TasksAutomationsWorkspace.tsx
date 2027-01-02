import InkTitle from "../../components/InkTitle";
import { txt } from "../../i18n";
import {useState,useSyncExternalStore} from "react";
import {isSyntheticWorkspace,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import LiveTaskBoard from "./LiveTaskBoard";
import TaskBoard from "./TaskBoard";
import AutomationStudio from "./AutomationStudio";
import {ProcedureLibrary} from "../../product/procedures/ProcedureLibrary";
import {useAppBridge} from "../../lib/app-bridge";
import {Cabecera,Pantalla} from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";
import "./workspace.css";
export default function TasksAutomationsWorkspace(){const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);return isSyntheticWorkspace()?<DemoTasks key={revision}/>:<LiveTasks key={revision}/>;}
const PARTES=[["trabajo",txt("Trabajo")],["calendario",txt("Calendario")],["procesos",txt("Lo que saben hacer")]] as const;
function LiveTasks(){
 const [parte,setParte]=useState<(typeof PARTES)[number][0]>("trabajo"),bridge=useAppBridge();
 return <Pantalla className="es-root cu-wide"><Cabecera title={txt("Tareas")} star onBack={()=>bridge?.go("apps")} action={null}/>
 <Abajo><nav className="es-tabs" aria-label={txt("Qué ver")}>{PARTES.map(([id,name])=><button key={id} type="button" aria-current={parte===id?"page":undefined} onClick={()=>setParte(id)}>{name}</button>)}</nav></Abajo>
 {parte==="procesos"?<ProcedureLibrary/>:<LiveTaskBoard view={parte}/>}</Pantalla>;
}
function DemoTasks(){const [mode,setMode]=useState<"tasks"|"automation">("tasks");return <main className="ta-root"><header><small>{txt("MI EMPRESA / OPERACIONES · DEMO")}</small><h1><InkTitle>{mode==="tasks"?txt("Tareas"):txt("Automatizaciones")}</InkTitle></h1><p>{txt("Tu criterio. El trabajo coordinado por LAIA.")}</p><nav className="ta-tabs"><button aria-pressed={mode==="tasks"} onClick={()=>setMode("tasks")}>{txt("Tareas")}</button><button aria-pressed={mode==="automation"} onClick={()=>setMode("automation")}>{txt("Automatizaciones")}</button></nav></header><div hidden={mode!=="tasks"}><TaskBoard onAutomation={()=>setMode("automation")}/></div><div hidden={mode!=="automation"}><AutomationStudio/></div></main>}
