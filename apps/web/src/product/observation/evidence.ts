import type {TurnTrace,ObservationAlert,ReportRunMeta,ReportRun} from "../../api/observation";
const validDate=(v:unknown):v is string=>typeof v==="string"&&Number.isFinite(Date.parse(v));
export function inspectTrace(raw:TurnTrace,tenant:string,inputEventId:string){
 if(raw?.kind!=="turn-trace"||raw.tenantId!==tenant||raw.inputEventId!==inputEventId||!Array.isArray(raw.timeline)||!Array.isArray(raw.slow)||!Array.isArray(raw.knowledge)||!Array.isArray(raw.edges)||!Number.isFinite(raw.durationMs)||raw.durationMs<0)throw Error("Invalid trace");
 const seen=new Set<number>();
 for(const e of raw.timeline){
  if(!e||!Number.isSafeInteger(e.sequence)||seen.has(e.sequence)||!validDate(e.at)||!Number.isFinite(e.offsetMs)||typeof e.stage!=="string"||typeof e.type!=="string"||typeof e.detail!=="string"||typeof e.source!=="string")throw Error("Invalid event");
  seen.add(e.sequence);
 }
 return {...raw,timeline:[...raw.timeline].sort((a,b)=>a.sequence-b.sequence)};
}
export function alertLabel(state:ObservationAlert["state"]){
 return state==="ok"?"Dentro del umbral":state==="firing"?"Requiere atención":"Sin datos";
}
export function inspectAlerts(raw:{alerts:ObservationAlert[];evaluatedAt:string}){
 if(!raw||!Array.isArray(raw.alerts)||!validDate(raw.evaluatedAt))throw Error("Invalid alerts");
 const seen=new Set<string>();
 for(const a of raw.alerts){
  if(!a||typeof a.id!=="string"||!a.id||seen.has(a.id)||typeof a.title!=="string"||typeof a.explanation!=="string"||!["info","warning","critical"].includes(a.severity)||!["ok","firing","no-data"].includes(a.state)||!Number.isFinite(a.threshold)||(a.state==="no-data"?a.value!==null:a.value===null||!Number.isFinite(a.value)))throw Error("Invalid alert");
  seen.add(a.id);
 }
 const rank=(a:ObservationAlert)=>a.state==="firing"?0:a.state==="no-data"?1:2;
 const severity={critical:0,warning:1,info:2};
 return {...raw,alerts:[...raw.alerts].sort((a,b)=>rank(a)-rank(b)||severity[a.severity]-severity[b.severity]||a.id.localeCompare(b.id))};
}
export function inspectReportMeta(row:ReportRunMeta,tenant:string){
 if(!row||row.tenantId!==tenant||typeof row.id!=="string"||!row.id||typeof row.reportId!=="string"||typeof row.title!=="string"||!validDate(row.generatedAt)||!validDate(row.period?.from)||!validDate(row.period?.until)||Date.parse(row.period.from)>=Date.parse(row.period.until))throw Error("Invalid report");
 return row;
}
export function inspectReport(row:ReportRun,tenant:string,expected:{id?:string;reportId?:string}){
 inspectReportMeta(row,tenant);
 if((expected.id!==undefined&&row.id!==expected.id)||(expected.reportId!==undefined&&row.reportId!==expected.reportId)||typeof row.markdown!=="string")throw Error("Invalid report content");
 return row;
}
