import {apiFetch,captureSession,ApiError,isDemoSession} from "./client";
import { txt } from "../i18n";

export type ObserverOrigin={threadId:string;runId:string;inputEventId:string};
export type ObserverPurpose="observer"|"observer-semantic";
type Entry={stage:string;code:string;classification:"recorded"|"derived"|"missing";refs:string[]};
export type Dossier={schemaVersion:"1.0";sourceDigest:string;coverage:"partial";authority:"none";
  modelAnswerClassification:"unverified-interpretation";statements:Entry[];gaps:Entry[]};
export type DossierResult={corpus:ObserverOrigin;authority:"none";evidence:unknown;dossier:Dossier};
export type DiagnosticResult=DossierResult&{answer:string;messageId:string;purpose:ObserverPurpose};
type HistoryMessage=ObserverOrigin&{id:string;question:string;answer:string;tenantId:string;purpose:ObserverPurpose};
type ExportStats={observed:number;received:number;accepted:number;exported:number;rejected:number;discarded:number;
  uncertain:number;queued:number;inFlight:number;transportInFlight:number;retained:number;capacity:number;filtered:number;
  sampledOut:number;stalled:boolean;stopped:boolean};
type ExportHealth={status:"disabled"|"enabled"|"invalid_configuration";stats:ExportStats|null};
export type TelemetryHealth={scope:"process";role:"api"|"task-worker"|"cognition-worker";asOf:string;
  otlp:ExportHealth;sentry:ExportHealth;stopped:boolean;authority:"none"};
const stages=new Set(["human","fast","slow","kernel","business","representation"]);
function entry(value:unknown,missing:boolean):value is Entry{
  if(!value||typeof value!=="object")return false;
  const e=value as Entry;
  return stages.has(e.stage)&&typeof e.code==="string"&&/^[a-z0-9_.-]{1,120}$/.test(e.code)&&
    (missing?e.classification==="missing":["recorded","derived"].includes(e.classification))&&Array.isArray(e.refs)&&e.refs.length<=10&&
    e.refs.every(r=>typeof r==="string"&&r.length>0&&r.length<=200);
}
export function validateDossierResult(raw:unknown,origin:ObserverOrigin):DossierResult{
  const result=raw as DossierResult;
  const d=result?.dossier,e=result?.evidence as {inputEventId?:string;coverage?:string;authority?:string;runKey?:string}|undefined;
  if(result?.authority!=="none"||!result.corpus||!Object.keys(origin).every(k=>result.corpus[k as keyof ObserverOrigin]===origin[k as keyof ObserverOrigin])||e?.inputEventId!==origin.inputEventId||e.coverage!=="partial"||e.authority!=="none"||
    typeof e.runKey!=="string"||!d||d.authority!=="none"||d.schemaVersion!=="1.0"||d.coverage!=="partial"||
    d.modelAnswerClassification!=="unverified-interpretation"||! /^[a-f0-9]{64}$/.test(d.sourceDigest)||
    !Array.isArray(d.statements)||!Array.isArray(d.gaps)||d.statements.length>2000||d.gaps.length>2000||
    !d.statements.every(v=>entry(v,false))||!d.gaps.every(v=>entry(v,true)))
    throw Error(txt("Expediente no verificable"));
  return result;
}
async function request<T>(path:string,method:string,signal:AbortSignal,body?:unknown){
  const pending=captureSession();
  if(!pending.session?.tenantId||isDemoSession())throw new ApiError(403,txt("Sesión real requerida"));
  const result=await apiFetch<T>(path,{method,signal,body,redirect:"error",cache:"no-store"});
  pending.assertCurrent();signal.throwIfAborted();return result;
}
export async function readDossier(origin:ObserverOrigin,signal:AbortSignal){
  const result=validateDossierResult(await request("/api/cognition-v2/turn-dossier","POST",signal,origin),origin);
  if((result.evidence as {conversation?:unknown}).conversation!==undefined)throw Error(txt("Expediente local no debe incluir conversación"));
  return result;
}
export async function askObserver(origin:ObserverOrigin,purpose:ObserverPurpose,question:string,signal:AbortSignal){
  const raw=await request<DiagnosticResult>("/api/observer/ask","POST",signal,{...origin,purpose,question});
  validateDossierResult(raw,origin);
  if(raw.purpose!==purpose||typeof raw.answer!=="string"||!raw.answer.trim()||raw.answer.length>24000||typeof raw.messageId!=="string"||!raw.messageId)throw Error(txt("Respuesta diagnóstica inválida"));
  return raw;
}
export async function setObserverConsent(origin:ObserverOrigin,purpose:ObserverPurpose,enabled:boolean,signal:AbortSignal){
  const response=await request<{enabled:boolean;purpose:ObserverPurpose;corpus:ObserverOrigin;expiresAt:string}>("/api/observer/consent","PUT",signal,
    {enabled,purpose,corpus:origin,...(enabled?{expiresAt:new Date(Date.now()+86400000).toISOString()}:{})});
  if(response?.enabled!==enabled||response.purpose!==purpose||!response.corpus||
    !Object.keys(origin).every(k=>response.corpus[k as keyof ObserverOrigin]===origin[k as keyof ObserverOrigin])||
    !Number.isFinite(Date.parse(response.expiresAt))||(enabled&&Date.parse(response.expiresAt)<=Date.now()))throw Error(txt("Consentimiento no verificado"));
  return response;
}
export async function readObserverHistory(origin:ObserverOrigin,purpose:ObserverPurpose,signal:AbortSignal){
  const tenant=captureSession().session?.tenantId;
  const result=await request<{messages:HistoryMessage[];truncated:boolean}>("/api/observer/history/"+encodeURIComponent(origin.threadId),"GET",signal);
  if(!Array.isArray(result?.messages)||result.messages.length>50||typeof result.truncated!=="boolean")throw Error(txt("Historial inválido"));
  return {messages:result.messages.filter(m=>m&&m.tenantId===tenant&&m.threadId===origin.threadId&&m.runId===origin.runId&&
    m.inputEventId===origin.inputEventId&&m.purpose===purpose&&typeof m.id==="string"&&typeof m.question==="string"&&m.question.length<=4000&&
    typeof m.answer==="string"&&m.answer.length<=24000),truncated:result.truncated||result.messages.some(m=>m?.runId!==origin.runId)};
}
export function validateTelemetryHealth(raw:unknown):TelemetryHealth{
  const h=raw as TelemetryHealth;
  if(h?.scope!=="process"||h.authority!=="none"||!["api","task-worker","cognition-worker"].includes(h.role)||
     typeof h.stopped!=="boolean"||!Number.isFinite(Date.parse(h.asOf)))throw Error(txt("Estado técnico inválido"));
  for(const p of [h.otlp,h.sentry]){
    if(!p||!["disabled","enabled","invalid_configuration"].includes(p.status))throw Error(txt("Estado técnico inválido"));
    if(p.stats===null){if(p.status==="enabled")throw Error(txt("Estado técnico incompleto"));continue;}
    const s=p.stats;
    if(!s||p.status!=="enabled"||!["observed","received","accepted","exported","rejected","discarded","uncertain","queued","inFlight","transportInFlight","retained","capacity","filtered","sampledOut"].every(k=>{
      const n=s[k as keyof ExportStats];return typeof n==="number"&&Number.isSafeInteger(n)&&n>=0;
    })||typeof s.stalled!=="boolean"||typeof s.stopped!=="boolean"||
      s.observed!==s.received+s.filtered+s.sampledOut||s.received!==s.accepted+s.rejected||
      s.accepted!==s.exported+s.discarded+s.uncertain+s.queued+s.inFlight||
      s.retained!==s.queued+s.transportInFlight||s.retained>s.capacity||s.inFlight>s.transportInFlight)throw Error(txt("Contabilidad técnica inválida"));
  }
  return h;
}
export async function readTelemetryHealth(signal:AbortSignal){
  return validateTelemetryHealth(await request("/api/cognition-v2/telemetry-health","GET",signal));
}

export async function readCognitiveJourney(after:string,signal:AbortSignal){
 const {validateJourney}=await import("../workspaces/observability-v1/observability-read-model");
 return validateJourney(await request("/api/cognition-v2/journey?after="+encodeURIComponent(after),"GET",signal),after);
}

/** ESTADO_INTELIGENCIA_V1 - color y motivo de cada pieza. Sin claves ni contenido. */
export interface IntelligencePiece{id:string;nombre:string;color:"verde"|"ambar"|"rojo";motivo:string;interruptor:string}
export const readIntelligence=(signal:AbortSignal)=>request<{piezas:IntelligencePiece[];at:string}>("/api/observer/inteligencia","GET",signal);
