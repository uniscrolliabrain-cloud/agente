// A17 consumer: a selection receipt describes a surface, not data access or execution.
import {apiFetch,captureSession,ApiError} from "./client";
import {isDemoToken} from "../demo/tenant";
import {semanticIdentitySchema,semanticKey,type SemanticIdentity} from "@agente/domain/semantic-lexicon";
export type RepresentationOrigin={threadId:string;runId:string;inputEventId:string};
type Mode="static"|"adaptive"|"served";
export type RepresentationRequest={target:SemanticIdentity;preferred?:SemanticIdentity;modes:Mode[]};
type RecordValue=Record<string,unknown>;
const object=(value:unknown):RecordValue=>{
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Selección de representación inválida");
 return value as RecordValue;
};
const hash=(value:unknown):value is string=>typeof value==="string"&&/^[a-f0-9]{64}$/.test(value);
const id=(value:unknown):value is string=>typeof value==="string"&&value.trim().length>0&&value.length<=200;
const rev=(value:unknown)=>typeof value==="number"&&Number.isSafeInteger(value)&&value>0;
const surfaceFamilies=new Set(["app","metaapp","workspace","view","component"]);
export function validateRepresentationSelection(raw:unknown,request:RepresentationRequest,tenantId:string){
 const row=object(raw),surface=object(row.surface),p=object(row.provenance);
 const target=semanticIdentitySchema.parse(p.target),selected=semanticIdentitySchema.parse(surface.identity);
 const mode=surface.mode as Mode;
 if(row.authority!=="none"||!hash(row.receiptId)||!hash(row.decisionDigest)||p.tenantId!==tenantId||
   !id(p.actorId)||!id(p.publicationEventId)||!hash(p.manifestDigest)||!hash(p.requestDigest)||
   !rev(p.lexiconRevision)||!rev(p.ontologyRevision)||p.truncated!==false||
   p.selectionRule!=="ordered-mode-semantic-key-v1"||!surfaceFamilies.has(selected.family)||
   !id(surface.revision)||surface.revision!==p.surfaceRevision||mode!==p.mode||!request.modes.includes(mode)||
   semanticKey(target)!==semanticKey(request.target)||semanticKey(selected)!==semanticKey(semanticIdentitySchema.parse(p.surface))||
   (request.preferred&&semanticKey(selected)!==semanticKey(request.preferred)))
  throw Error("Selección de representación no verificable");
 if(target.family==="actor"){
  const actor=object(p.actor);
  if(!id(actor.personaId)||!id(actor.activationReceiptId)||!rev(actor.activationRevision)||
     !hash(actor.profileDigest)||!hash(actor.publicationDigest)||!hash(actor.professionalContextDigest))
   throw Error("Perfil publicado no verificable");
 }else if(p.actor!==null)throw Error("Perfil ajeno a la selección");
 if(target.family==="capability"){
  const capability=object(p.capability);
  if(capability.id!==target.key||!id(capability.version)||!hash(capability.digest))throw Error("Capacidad no verificable");
 }else if(p.capability!==null)throw Error("Capacidad ajena a la selección");
 // Return only descriptive metadata. No route, HTML, permission or operation is inferred.
 return {receiptId:row.receiptId,decisionDigest:row.decisionDigest,identity:selected,revision:surface.revision,mode,authority:"none" as const};
}
export async function selectRepresentation(origin:RepresentationOrigin,request:RepresentationRequest,signal:AbortSignal){
 const session=captureSession(),tenant=session.session?.tenantId;
 if(!tenant||!session.session||isDemoToken(session.session.token))throw new ApiError(403,"Sesión real requerida");
 if(![origin.threadId,origin.runId,origin.inputEventId].every(id)||!request.modes.length||request.modes.length>3||
   new Set(request.modes).size!==request.modes.length||request.modes.some(m=>!["static","adaptive","served"].includes(m)))
  throw Error("Solicitud de representación inválida");
 const input={origin:structuredClone(origin),request:structuredClone(request)};
 semanticIdentitySchema.parse(input.request.target);
 if(input.request.preferred&&!surfaceFamilies.has(semanticIdentitySchema.parse(input.request.preferred).family))throw Error("Preferencia inválida");
 try{
  const result=await apiFetch<unknown>("/api/cognition-v2/representation/select",{method:"POST",body:input,signal});
  session.assertCurrent();signal.throwIfAborted();
  return {status:"selected" as const,selection:validateRepresentationSelection(result,input.request,tenant)};
 }catch(error){
  session.assertCurrent();signal.throwIfAborted();
  if(error instanceof ApiError&&error.status===503)return {status:"unavailable" as const};
  if(error instanceof ApiError&&error.status===404)return {status:"no-selection" as const};
  throw error;
 }
}
