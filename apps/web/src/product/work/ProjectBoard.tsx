import {groupProjects,projectStages,projectStageLabels} from "./project-board";
import type {PortfolioProject} from "../../workspaces/cartera-v1/live-portfolio-model";
export function ProjectBoard({items,onOpen}:{items:readonly PortfolioProject[];onOpen:(id:string)=>void}){
 const groups=groupProjects(items);
 return <section aria-label="Tablero de proyectos"><p>Estado registrado de los proyectos cargados. No representa ejecuciones ni acredita resultados empresariales.</p><div className="ta-board">
 {projectStages.map(stage=><section className="ta-lane" key={stage}><h3>{projectStageLabels[stage]} <span>{groups[stage].length}</span></h3>{groups[stage].map(p=><button type="button" className="ta-task" style={{display:"grid",width:"100%",textAlign:"left",marginBottom:10,padding:14,borderRadius:15}} key={p.id} onClick={()=>onOpen(p.id)}><strong>{p.name}</strong></button>)}{!groups[stage].length&&<p>Sin proyectos en esta selección</p>}</section>)}
 </div></section>;
}
