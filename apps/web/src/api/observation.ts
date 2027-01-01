import {apiFetch} from "./client";
import { txt } from "../i18n";

// OBSERVATION_CENSUS_V1 - censo cognitivo de la empresa activa (solo administradores).
type Counts=Record<string,number>;
type Diff={added:string[];removed:string[];changed:string[]};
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
  slow:{jobsInPeriod:number;finished:number;p50Ms:number|null;p95Ms:number|null;maxMs:number|null;stillOpen:number;retried:number;
    bySkill:{skill:string;state:string;count:number;attempts:number}[]};
  consumption:{lanes:{lane:string;day:string;calls:number}[];totalCalls:number;tokens:number|null;costEur:number|null;note:string};
  procedures:{sops:{sop:string;status:string;count:number}[];triggersFired:{sop:string;lastFiredAt:string}[];
    runsByRole:{role:string;count:number;failed:number;avgMs:number|null}[]};
  notebook?:{exercises:{total:number;filled:number;edited:number;editedInPeriod:number};areas:{area:string;filled:number;of:number;versions:number;chars:number}[];
    recent:{id:string;version:number;blocks:number;chars:number;updatedAt:string|null}[];methods:{heads:number;confirmed:number;withdrawn:number;revisions:Counts;list:{id:string;state:string;revision:unknown;methodId:unknown;purpose:unknown}[]}};
  capabilities?:{total:number;byKind:Counts;byRisk:Counts;requiresApproval:number;withEffects:number;executors:number;withoutExecutor:string[];
    installed:{packageName:string;nativeId:string;version:string;contractDigest:string;state:string;artifactDigest:string|null;origin:string|null}[];packages:string[];
    list:{id:string;kind:string;risk:string;requiresApproval:boolean;effects:number;family:string|null;executor:boolean|null}[]}|null;
  effects?:{total:number;totals:Counts;byCapability:{capability:string;states:Counts}[];toReconcile:{id:string;capability:string;state:string;operation:string;at:string}[]};
  learning?:{methodUse:{method:string;revision:number;uses:number;last:string;current:{revision:number;state:string}|null;stale:boolean|null}[];
    consumption:{estimated:boolean;priced:boolean;lanes:{lane:string;prompts:number;inTokens:number;outTokens:number;costEur:number|null}[];byPersona:{persona:string;turns:number;inTokens:number;outTokens:number;costEur:number|null}[]}};
  evolution?:{snapshots:number;last:{id:string;exercises:number;filled:number;methods:number;sops:number;publication:{version:number;digest:string}|null;capabilities:number|null}|null;
    steps:{from:string|null;to:string;exercises:Diff;methods:Diff;sops:Diff;publication:{before:unknown;after:unknown}|null;capabilities:{before:number|null;after:number|null}|null}[]};
  agents:{roles:{id:string;name:string;active:boolean;tone:string;objective:string;memories:number;memoryKinds:Counts;
    memoryPolicy:{read:boolean;write:boolean;maxRecall:number|null};sops:number;skills:number;allowedTools:number;permissions:number;personalityRevisions:number}[];
    personalityRevisions:Counts;storedIn:string}};

export function validateCensus(raw:unknown):CognitiveCensus{
  const c=raw as CognitiveCensus;
  if(!c||c.kind!=="cognitive-census"||c.schemaVersion!==1||typeof c.tenantId!=="string"||!c.circuit||!c.cards||!c.memory||!c.graph||!c.attention)
    throw Error(txt("Censo no verificable"));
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
  if(!/^[a-z0-9-]{1,60}$/.test(id))throw Error(txt("Informe inválido"));
  return apiFetch<ReportRun>(`/api/observation/reports/${id}/runs`,{method:"POST",signal});
}
export async function listRuns(signal?:AbortSignal){return (await apiFetch<{runs:ReportRunMeta[]}>("/api/observation/reports/runs",{signal})).runs;}
export async function readRun(id:string,signal?:AbortSignal){
  if(!/^[a-f0-9-]{36}$/.test(id))throw Error(txt("Informe inválido"));
  return apiFetch<ReportRun>(`/api/observation/reports/runs/${id}`,{signal});
}

// OBSERVATION_OVERVIEW_V1 - informe de entrada: hallazgos, fuentes, conexiones y espacios.
export type OverviewState="ok"|"attention"|"degraded"|"no-data";
export type OverviewFinding={id:string;severity:"info"|"warning"|"critical";title:string;summary:string;
  evidence:{ref:string;metric:string;value:number|null;threshold:number|null};since:string|null;next:{workspace:string;label:string}};
export type ObservationOverview={kind:"observation-overview";schemaVersion:1;authority:"none";generatedAt:string;tenantId:string;
  period:{from:string;until:string};state:OverviewState;headline:string;
  sources:{id:string;state:"ok"|"no-data"|"unavailable"|"forbidden";observedAt:string|null;ref:string}[];
  findings:OverviewFinding[];
  connections:{id:string;label:string;state:"configured"|"disabled"|"invalid"|"degraded"|"unknown";url:string|null;detail:string}[];
  workspaces:{id:string;label:string;state:"ready"|"partial"|"no-source"|"error";source:string|null}[]};
export async function readOverview(window:"24h"|"7d"|"30d",signal?:AbortSignal){
  return apiFetch<ObservationOverview>(`/api/observation/overview?window=${window}`,{signal});
}

// OBSERVATION_TURN_TRACE_V1 - replay de un turno: todo lo que provoco, en orden.
export type TurnSummary={inputEventId:string;at:string;owner:string;state:string|null;persona:string|null};
export type TurnTrace={kind:"turn-trace";tenantId:string;inputEventId:string;
  fast:{runId:string;state:string;persona:string|null;pendingSlowObservation:boolean;personaDigest?:string|null;responseChars?:number;receiptId?:string|null}|null;
  prompts?:{lane:string;at:string;tokens:number;messageTokens:number;messages:number;snapshotId:string|null;digest:string;segments:{id:string;revision:number;tokens:number}[];
    turnContext:{location:Record<string,unknown>|null;method:Record<string,unknown>|null;sources:{kind:string;documentId:string;revision:string|null;fragmentId:string}[];omitted:string[]}|null}[];
  slow:{jobId:string;state:string;attempts:number;failureCode:string|null;skill:string|null}[];
  knowledge:{id:string;kind:string;revision:number;title:string|null;epistemic:string|null;lifecycle:string|null}[];
  edges:{relation:string;from:string;to:string}[];
  timeline:{sequence:number;at:string;offsetMs:number;stage:string;type:string;source:string;detail:string}[];durationMs:number};
export async function listTurns(signal?:AbortSignal){return (await apiFetch<{turns:TurnSummary[]}>("/api/observation/turns",{signal})).turns;}
export async function readTurn(id:string,signal?:AbortSignal){
  if(!/^[A-Za-z0-9:_.-]{1,200}$/.test(id))throw Error(txt("Turno inválido"));
  const t=await apiFetch<TurnTrace>(`/api/observation/turns/${encodeURIComponent(id)}`,{signal});
  if(t?.kind!=="turn-trace"||!Array.isArray(t.timeline))throw Error(txt("Traza no verificable"));
  return t;
}

// OBSERVATION_ALERTS_V1 - reglas de alerta como datos, evaluadas sobre el censo.
export type ObservationAlert={id:string;title:string;severity:"info"|"warning"|"critical";state:"ok"|"firing"|"no-data";value:number|null;threshold:number;explanation:string};
export async function readAlerts(signal?:AbortSignal){return (await apiFetch<{alerts:ObservationAlert[];evaluatedAt:string}>("/api/observation/alerts",{signal}));}

// OBSERVATION_SOP_INSPECTOR_V1 - SOPs de la empresa con su ensayo (lectura, no ejecuta nada).
export type SopInspection={id:string;name:string;category:string;description:string;active:boolean;version:number;assignedTo:string|null;valid:boolean;problems:string[];
  trigger:{type:string;value:string;text:string};steps:{n:number;id:string;title:string;tool:string;kind:"lectura"|"cognitivo"|"humano"|"efecto";does:string;when:string|null;required:boolean;prompt:string}[];
  effects:string[];humanSteps:number;executions:Record<string,number>;lastExecutionAt:string|null;lastTriggerAt:string|null;kernel:Record<string,number>;rehearsal:string[]};
export async function listSops(signal?:AbortSignal){return (await apiFetch<{sops:SopInspection[]}>("/api/observation/sops",{signal})).sops;}

// OBSERVATION_DETERMINISTIC_CIRCUIT_V1 - bus, cadena causal, Slow por trabajo, JEV, thoughts y grafo.
const enc=(v:string)=>{if(!/^[A-Za-z0-9:_.\-]{1,200}$/.test(v))throw Error(txt("Identificador inválido"));return encodeURIComponent(v);};
export const readBus=(signal?:AbortSignal)=>apiFetch<any>("/api/observation/bus",{signal});
export const readJev=(signal?:AbortSignal)=>apiFetch<any>("/api/observation/jev",{signal});
export const readThoughts=(signal?:AbortSignal)=>apiFetch<any>("/api/observation/thoughts?limit=40",{signal});
export const readChain=(id:string,signal?:AbortSignal)=>apiFetch<any>(`/api/observation/events/${enc(id)}/chain`,{signal});
export const readSlowJob=(id:string,signal?:AbortSignal)=>apiFetch<any>(`/api/observation/slow/${enc(id)}`,{signal});
export const readGraphNode=(id:string,depth=1,signal?:AbortSignal)=>apiFetch<any>(`/api/observation/graph/${enc(id)}?depth=${depth}`,{signal});
