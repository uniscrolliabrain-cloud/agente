import InkTitle from "../../components/InkTitle";
import {useState,useSyncExternalStore} from "react";
import {getSessionRevision,subscribeToSessionChanges,captureSession} from "../../api/client";
import LiveTaskBoard from "../tasks-automations-v1/LiveTaskBoard";
import LivePortfolio from "../cartera-v1/LivePortfolio";
import "../tasks-automations-v1/workspace.css";
import "../cartera-v1/portfolio.css";
import "./studio.css";

/** Explicit pilot: reuse the existing authorized reads, not the ACME simulator. */
export default function LiveOperationsStudio(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedStudio key={revision}/>;
}
function ScopedStudio(){
 const [session]=useState(captureSession);
 const [tab,setTab]=useState<"work"|"projects">("work");
 if(!session.isCurrent()||session.session?.mode!=="live"||!session.session.tenantId)return null;
 return <div className="agntia-workspace bcs-workspace">
  <header className="bcs-header"><div><h1><InkTitle>Estudio de operaciones<span>.</span></InkTitle></h1><p>Observa el trabajo y los proyectos disponibles en tu cuenta.</p></div></header>
  <nav className="bcs-tabs" aria-label="Vistas del estudio">
   <button aria-pressed={tab==="work"} onClick={()=>setTab("work")}>Trabajo y agenda</button>
   <button aria-pressed={tab==="projects"} onClick={()=>setTab("projects")}>Proyectos</button>
  </nav>
  <section className="bcs-panel" aria-label={tab==="work"?"Trabajo y agenda":"Proyectos"}>
   {tab==="work"?<LiveTaskBoard/>:<LivePortfolio/>}
  </section>
  <p>La edición de planificación y las relaciones del grafo todavía no están disponibles en esta vista.</p>
 </div>;
}
