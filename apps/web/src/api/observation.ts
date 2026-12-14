import {apiFetch} from "./client";

// OBSERVATION_CENSUS_V1 - censo cognitivo de la empresa activa (solo administradores).
type Counts=Record<string,number>;
export type CognitiveCensus={kind:"cognitive-census";schemaVersion:1;tenantId:string;period:{from:string;until:string};
  circuit:{fast:{turns:Counts;total:number;pendingSlowObservation:number};slow:{jobs:Counts;failures:Counts};
    kernel:{decisions:Counts};runtime:{tasks:{kind:string;status:string;count:number}[]};observedTurnRatio:number|null};
  personas:{persona:string;turns:number}[];
  cards:{byCertainty:{epistemic:string;lifecycle:string;count:number}[];byFamily:Counts;recent:{id:string;title:string;epistemic:string;createdAt:string}[];storedIn:string};
  memory:{byKind:{memoryKind:string;epistemic:string;count:number}[];fedBy:Counts;storedIn:string};
  objects:Counts;graph:{layers:{relation:string;from:string;to:string;count:number}[];storedIn:string};
  attention:{workspaces:{actor:string;count:number}[];storedIn:string;selectedItems:number;
    meanVector:{relevance:number;confidence:number;novelty:number;urgency:number;contradiction:number;score:number}|null;
    mostAttended:{id:string;kind:string;title:string|null;count:number;score:number}[]};journal:Counts;
  company:{recordsTouched:Counts;approvals:Counts};
  operations:{decisionId:string;status:string;reason:string|null;target:string;risk:string|null;roleId:string|null;rules:string[];taskId:string|null;taskStatus:string|null;taskError:string|null;at:string}[];
  agents:{roles:{id:string;name:string;active:boolean;tone:string;objective:string;memories:number;memoryKinds:Counts;
    memoryPolicy:{read:boolean;write:boolean;maxRecall:number|null};sops:number;skills:number;allowedTools:number;permissions:number;personalityRevisions:number}[];
    personalityRevisions:Counts;storedIn:string}};

export function validateCensus(raw:unknown):CognitiveCensus{
  const c=raw as CognitiveCensus;
  if(!c||c.kind!=="cognitive-census"||c.schemaVersion!==1||typeof c.tenantId!=="string"||!c.circuit||!c.cards||!c.memory||!c.graph||!c.attention)
    throw Error("Censo no verificable");
  return c;
}
export async function readCensus(days:number,signal?:AbortSignal):Promise<CognitiveCensus>{
  const until=new Date(),from=new Date(until.getTime()-days*86_400_000);
  const q=new URLSearchParams({from:from.toISOString(),until:until.toISOString()});
  return validateCensus(await apiFetch(`/api/observation/census?${q}`,{signal}));
}

// OBSERVATION_CATALOG_V1 - informes como datos: generar, guardar y releer.
export type ObservationReport={id:string;title:string;question:string;lenses:string[];defaultDays:number};
export type ReportRunMeta={id:string;reportId:string;tenantId:string;title:string;period:{from:string;until:string};generatedAt:string;generatedBy:string};
export type ReportRun=ReportRunMeta&{markdown:string};
export async function listReports(signal?:AbortSignal){return (await apiFetch<{reports:ObservationReport[]}>("/api/observation/reports",{signal})).reports;}
export async function runReport(id:string,signal?:AbortSignal){
  if(!/^[a-z0-9-]{1,60}$/.test(id))throw Error("Informe inválido");
  return apiFetch<ReportRun>(`/api/observation/reports/${id}/runs`,{method:"POST",signal});
}
export async function listRuns(signal?:AbortSignal){return (await apiFetch<{runs:ReportRunMeta[]}>("/api/observation/reports/runs",{signal})).runs;}
export async function readRun(id:string,signal?:AbortSignal){
  if(!/^[a-f0-9-]{36}$/.test(id))throw Error("Informe inválido");
  return apiFetch<ReportRun>(`/api/observation/reports/runs/${id}`,{signal});
}
