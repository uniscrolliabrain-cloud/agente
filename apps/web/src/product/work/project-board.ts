import type {PortfolioProject} from "../../workspaces/cartera-v1/live-portfolio-model";
export const projectStages=["active","paused","completed","archived","unknown"] as const;
export type ProjectStage=typeof projectStages[number];
export const projectStageLabels:Record<ProjectStage,string>={active:"Activos",paused:"En pausa",completed:"Completados",archived:"Archivados",unknown:"Sin estado confirmado"};
/** Project lifecycle is not a task execution state. No inferred percentage,
 * pending work, approval, business outcome, or permission to move. */
export function projectStage(status:string):ProjectStage{
 return status==="active"||status==="paused"||status==="completed"||status==="archived"?status:"unknown";
}
export function groupProjects(rows:readonly PortfolioProject[]){
 const groups:Record<ProjectStage,PortfolioProject[]>={active:[],paused:[],completed:[],archived:[],unknown:[]};
 for(const row of rows)groups[projectStage(row.status)].push(row);
 return groups;
}
