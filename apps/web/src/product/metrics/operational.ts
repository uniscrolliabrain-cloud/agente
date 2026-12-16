import type {AnalyticsOverview,AnalyticsRange} from "../../api/analytics";
import {operationalCounts} from "../../workspaces/analytics-v1/analytics-read-model";
import type {Measure} from "./calculation";
export type OperationalMetric={id:string;label:string;measure:Measure;period:string;scope:string};
/** Existing validated server aggregates, not new business facts. */
export function operationalMetrics(data:AnalyticsOverview,tenant:string,range:AnalyticsRange):OperationalMetric[]{
 const ids=["tasks-updated-completed","tasks-open","leads-registered","projects-active","actions-review-or-scheduled"] as const;
 const labels=["Tareas finalizadas actualizadas","Tareas abiertas","Contactos comerciales registrados","Proyectos activos","Acciones pendientes o programadas"] as const;
 return operationalCounts(data,tenant,range).map((row,i)=>({
  id:ids[i]!,label:labels[i]!,measure:{value:row.value,coverage:row.value===null?"unknown":"partial",unit:"count",basis:ids[i]!},
  period:i===0?"Últimos "+range.slice(0,-1)+" días · por actualización":"Estado actual",
  scope:row.value===null?"":row.truncated?"Hay más registros de los consultados":"Registros consultados · total no confirmado"
 }));
}
