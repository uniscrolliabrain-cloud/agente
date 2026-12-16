import type {AnalyticsOverview,AnalyticsRange} from "../../api/analytics";
export function operationalCounts(data:AnalyticsOverview,tenant:string,range:AnalyticsRange){
 if(data.tenantId!==tenant||data.range!==range||!Number.isFinite(Date.parse(data.generatedAt)))throw Error("Analítica de empresa o periodo no verificable");
 const valid=(n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0;
 const row=(label:string,value:number,source:"tasks"|"business"|"projects"|"actions",period:string)=>{
  const coverage=data.coverage?.[source];
  const known= data.coverage?.kind==="bounded-scan"&&coverage&&valid(coverage.scanned)&&valid(coverage.limit)&&coverage.limit>0&&coverage.scanned<=coverage.limit&&coverage.possiblyTruncated===(coverage.scanned>=coverage.limit)&&valid(value)&&value<=coverage.scanned;
  return {label,value:known?value:null,truncated:known?coverage.possiblyTruncated:false,scope:known?(coverage.possiblyTruncated?"Muestra posiblemente truncada":"Registros del escaneo; cobertura global no certificada"):"Cobertura desconocida",period};
 };
 return [row("Tareas con estado completado",data.kpis.done,"tasks",range+" · por última actualización"),row("Tareas abiertas",data.kpis.openTasks,"tasks","Estado actual"),row("Leads registrados",data.kpis.leads,"business","Estado actual"),row("Proyectos activos",data.kpis.activeProjects,"projects","Estado actual"),row("Decisiones pendientes",data.kpis.pendingActions,"actions","Estado actual")];
}
