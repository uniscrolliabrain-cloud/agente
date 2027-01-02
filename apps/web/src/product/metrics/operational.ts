import type {AnalyticsOverview,AnalyticsRange} from "../../api/analytics";
import {operationalCounts} from "../../workspaces/analytics-v1/analytics-read-model";
import type {Measure} from "./calculation";
import { txt } from "../../i18n";
export type OperationalMetric={id:string;label:string;measure:Measure;period:string;scope:string};
/** Existing validated server aggregates, not new business facts. */
export function operationalMetrics(data:AnalyticsOverview,tenant:string,range:AnalyticsRange):OperationalMetric[]{
 const ids=["tasks-updated-completed","tasks-open","leads-registered","projects-active","actions-review-or-scheduled"] as const;
 const labels=[txt("Tareas finalizadas actualizadas"),txt("Tareas abiertas"),txt("Contactos comerciales registrados"),txt("Proyectos activos"),txt("Acciones pendientes o programadas")] as const;
 return operationalCounts(data,tenant,range).map((row,i)=>({
  id:ids[i]!,label:labels[i]!,measure:{value:row.value,coverage:row.value===null?"unknown":"partial",unit:"count",basis:ids[i]!},
  period:i===0?txt("Últimos {n} días · por actualización", { n: range.slice(0,-1) }):txt("Estado actual"),
  scope:row.value===null?"":row.truncated?txt("Hay más registros de los consultados"):txt("Registros consultados · total no confirmado")
 }));
}
