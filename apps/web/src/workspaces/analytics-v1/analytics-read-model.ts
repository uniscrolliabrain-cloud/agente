import type {AnalyticsOverview,AnalyticsRange} from "../../api/analytics";
import { txt } from "../../i18n";
export function operationalCounts(data:AnalyticsOverview,tenant:string,range:AnalyticsRange){
 if(data.tenantId!==tenant||data.range!==range||!Number.isFinite(Date.parse(data.generatedAt)))throw Error(txt("Analítica de empresa o periodo no verificable"));
 const valid=(n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0;
 const row=(label:string,value:number,source:"tasks"|"business"|"projects"|"actions",period:string)=>{
  const coverage=data.coverage?.[source];
  const known= data.coverage?.kind==="bounded-scan"&&coverage&&valid(coverage.scanned)&&valid(coverage.limit)&&coverage.limit>0&&coverage.scanned<=coverage.limit&&coverage.possiblyTruncated===(coverage.scanned>=coverage.limit)&&valid(value)&&value<=coverage.scanned;
  return {label,value:known?value:null,truncated:known?coverage.possiblyTruncated:false,scope:known?(coverage.possiblyTruncated?txt("Muestra posiblemente truncada"):txt("Registros del escaneo; cobertura global no certificada")):txt("Cobertura desconocida"),period:period==="Estado actual"?txt("Estado actual"):txt("{rango} · por última actualización", { rango: period.replace(txt(" · por última actualización"), "") })};
 };
 return [row(txt("Tareas con estado completado"),data.kpis.done,"tasks",range+txt(" · por última actualización")),row(txt("Tareas abiertas"),data.kpis.openTasks,"tasks","Estado actual"),row(txt("Leads registrados"),data.kpis.leads,"business","Estado actual"),row(txt("Proyectos activos"),data.kpis.activeProjects,"projects","Estado actual"),row(txt("Decisiones pendientes"),data.kpis.pendingActions,"actions","Estado actual")];
}
