import type {TurnTrace,ObservationAlert,ReportRunMeta,ReportRun,ObservationOverview} from "../../api/observation";
import { txt } from "../../i18n";
const validDate=(v:unknown):v is string=>typeof v==="string"&&Number.isFinite(Date.parse(v));
export function inspectTrace(raw:TurnTrace,tenant:string,inputEventId:string){
 if(raw?.kind!=="turn-trace"||raw.tenantId!==tenant||raw.inputEventId!==inputEventId||!Array.isArray(raw.timeline)||!Array.isArray(raw.slow)||!Array.isArray(raw.knowledge)||!Array.isArray(raw.edges)||!Number.isFinite(raw.durationMs)||raw.durationMs<0)throw Error(txt("Invalid trace"));
 const seen=new Set<number>();
 for(const e of raw.timeline){
  if(!e||!Number.isSafeInteger(e.sequence)||seen.has(e.sequence)||!validDate(e.at)||!Number.isFinite(e.offsetMs)||typeof e.stage!=="string"||typeof e.type!=="string"||typeof e.detail!=="string"||typeof e.source!=="string")throw Error(txt("Invalid event"));
  seen.add(e.sequence);
 }
 return {...raw,timeline:[...raw.timeline].sort((a,b)=>a.sequence-b.sequence)};
}
export function alertLabel(state:ObservationAlert["state"]){
 return state==="ok"?txt("Dentro del umbral"):state==="firing"?txt("Requiere atención"):txt("Sin datos");
}
export function inspectAlerts(raw:{alerts:ObservationAlert[];evaluatedAt:string}){
 if(!raw||!Array.isArray(raw.alerts)||!validDate(raw.evaluatedAt))throw Error(txt("Invalid alerts"));
 const seen=new Set<string>();
 for(const a of raw.alerts){
  if(!a||typeof a.id!=="string"||!a.id||seen.has(a.id)||typeof a.title!=="string"||typeof a.explanation!=="string"||!["info","warning","critical"].includes(a.severity)||!["ok","firing","no-data"].includes(a.state)||!Number.isFinite(a.threshold)||(a.state==="no-data"?a.value!==null:a.value===null||!Number.isFinite(a.value)))throw Error(txt("Invalid alert"));
  seen.add(a.id);
 }
 const rank=(a:ObservationAlert)=>a.state==="firing"?0:a.state==="no-data"?1:2;
 const severity={critical:0,warning:1,info:2};
 return {...raw,alerts:[...raw.alerts].sort((a,b)=>rank(a)-rank(b)||severity[a.severity]-severity[b.severity]||a.id.localeCompare(b.id))};
}
export function inspectReportMeta(row:ReportRunMeta,tenant:string){
 if(!row||row.tenantId!==tenant||typeof row.id!=="string"||!row.id||typeof row.reportId!=="string"||typeof row.title!=="string"||!validDate(row.generatedAt)||!validDate(row.period?.from)||!validDate(row.period?.until)||Date.parse(row.period.from)>=Date.parse(row.period.until))throw Error(txt("Invalid report"));
 return row;
}
const validHttps=(v:unknown)=>typeof v==="string"&&(()=>{try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password&&!u.search&&!u.hash}catch{return false}})();
export function inspectOverview(raw:ObservationOverview,tenant:string):ObservationOverview{
  if(!raw||raw.kind!=="observation-overview"||raw.schemaVersion!==1||raw.authority!=="none"||raw.tenantId!==tenant||!validDate(raw.generatedAt)||!validDate(raw.period?.from)||!validDate(raw.period?.until)||Date.parse(raw.period.from)>=Date.parse(raw.period.until)||!["ok","attention","degraded","no-data"].includes(raw.state)||typeof raw.headline!=="string"||!raw.headline||raw.headline.length>300)throw Error(txt("Overview no verificable"));
  if(!Array.isArray(raw.sources)||raw.sources.length>20)throw Error(txt("Fuentes no verificables"));
  const sourceIds=new Set<string>();
  for(const s of raw.sources){
    if(!s||typeof s.id!=="string"||!s.id||sourceIds.has(s.id)||!["ok","no-data","unavailable","forbidden"].includes(s.state)||(s.observedAt!==null&&!validDate(s.observedAt))||typeof s.ref!=="string")throw Error(txt("Fuentes no verificables"));
    sourceIds.add(s.id);
  }
  if(!Array.isArray(raw.findings)||raw.findings.length>100)throw Error(txt("Hallazgos no verificables"));
  const ids=new Set<string>();
  for(const f of raw.findings){
    if(!f||typeof f.id!=="string"||!f.id||ids.has(f.id)||![ "info","warning","critical"].includes(f.severity)||typeof f.title!=="string"||typeof f.summary!=="string"||!f.evidence||typeof f.evidence.ref!=="string"||typeof f.evidence.metric!=="string"||(f.evidence.value!==null&&!Number.isFinite(f.evidence.value))||(f.evidence.threshold!==null&&!Number.isFinite(f.evidence.threshold))||(f.since!==null&&!validDate(f.since))||!f.next||typeof f.next.workspace!=="string"||typeof f.next.label!=="string")throw Error(txt("Hallazgo no verificable"));
    ids.add(f.id);
  }
  if(!Array.isArray(raw.connections)||raw.connections.length>20)throw Error(txt("Conexiones no verificables"));
  const connectionIds=new Set<string>();
  for(const c of raw.connections){
    if(!c||typeof c.id!=="string"||!c.id||connectionIds.has(c.id)||typeof c.label!=="string"||!["configured","disabled","invalid","degraded","unknown"].includes(c.state)||(c.url!==null&&!validHttps(c.url))||typeof c.detail!=="string")throw Error(txt("Conexiones no verificables"));
    connectionIds.add(c.id);
  }
  if(!Array.isArray(raw.workspaces)||raw.workspaces.length!==30)throw Error(txt("Espacios no verificables"));
  const wsIds=new Set<string>();
  for(const w of raw.workspaces){
    if(!w||typeof w.id!=="string"||wsIds.has(w.id)||typeof w.label!=="string"||!["ready","partial","no-source","error"].includes(w.state)||(w.source!==null&&typeof w.source!=="string"))throw Error(txt("Espacio no verificable"));
    wsIds.add(w.id);
  }
  if(raw.findings.some(f=>!wsIds.has(f.next.workspace)))throw Error(txt("Hallazgo no verificable"));
  const rank=(f:ObservationOverview["findings"][number])=>f.severity==="critical"?0:f.severity==="warning"?1:2;
  return {...raw,findings:[...raw.findings].sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id))};
}
export function inspectReport(row:ReportRun,tenant:string,expected:{id?:string;reportId?:string}){
 inspectReportMeta(row,tenant);
 if((expected.id!==undefined&&row.id!==expected.id)||(expected.reportId!==undefined&&row.reportId!==expected.reportId)||typeof row.markdown!=="string")throw Error(txt("Invalid report content"));
 return row;
}
