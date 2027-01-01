import type {AnalyticsOverview,AnalyticsRange} from "../../api/analytics";
import { txt } from "../../i18n";
import type {OperationalMetric} from "./operational";
/** Additional counts describe only the bounded source scan, not business outcomes. */
export function activityMetrics(data:AnalyticsOverview,tenant:string,range:AnalyticsRange):OperationalMetric[]{
 if(data.tenantId!==tenant||data.range!==range||!Number.isFinite(Date.parse(data.generatedAt)))throw Error(txt("Invalid analytics scope"));
 const c=data.coverage?.tasks;
 const valid=(n:unknown):n is number=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0;
 const known=data.coverage?.kind==="bounded-scan"&&c&&valid(c.scanned)&&valid(c.limit)&&c.limit>0&&c.scanned<=c.limit&&c.possiblyTruncated===(c.scanned===c.limit);
 const open=data.kpis.openTasks,running=data.kpis.running,waiting=data.kpis.awaitingDecision;
 const consistent=Boolean(known)&&valid(open)&&valid(running)&&valid(waiting)&&running+waiting<=open&&open<=c!.scanned;
 const rows=[
  {id:"tasks-running",label:txt("Tareas en ejecución"),n:consistent?running:null,period:txt("Estado actual")},
  {id:"tasks-waiting",label:txt("Tareas pendientes de información o aprobación"),n:consistent?waiting:null,period:txt("Estado actual")},
  {id:"tasks-failed",label:txt("Tareas con incidencias"),n:data.kpis.failed,period:txt("Estado actual")},
  {id:"tasks-created-24h",label:txt("Tareas creadas"),n:data.kpis.newToday,period:txt("Últimas 24 horas")}
 ];
 return rows.map(row=>{
  const value=known&&valid(row.n)&&row.n<=c.scanned?row.n:null;
  return {id:row.id,label:row.label,measure:{value,unit:"count",basis:row.id,coverage:value===null?"unknown":"partial"},period:row.period,scope:value===null?txt("Cobertura desconocida"):c?.possiblyTruncated?txt("Muestra posiblemente truncada"):txt("Registros consultados · total no confirmado")};
 });
}
