import {ApiError,apiFetch,captureSession,isDemoSession} from "./client";
import type {NotebookBlock,NotebookPage} from "../workspaces/company-v2/notebook-model";
export type SavedPage={tenantId:string;id:string;version:number;blocks:NotebookBlock[]|null};
export class NotebookVersionConflict extends Error {
  constructor(public readonly current:SavedPage){
    super("Otra sesión guardó una versión diferente. Tu borrador sigue aquí.");
    this.name="NotebookVersionConflict";
  }
}
const sameBlocks=(a:NotebookBlock[]|null,b:NotebookBlock[])=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>v.id===b[i].id&&v.kind===b[i].kind&&v.text===b[i].text);
function validate(value:SavedPage,id:string,tenant:string):SavedPage{
  if(!value||value.tenantId!==tenant||value.id!==id||!Number.isSafeInteger(value.version)||value.version<0||(value.version===0?value.blocks!==null:!Array.isArray(value.blocks)))throw Error("Respuesta de documento no válida");
  if(value.blocks&&(!value.blocks.length||value.blocks.length>256||value.blocks.some(b=>!b||typeof b.id!=="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(b.id)||typeof b.text!=="string"||b.text.length>20000||!["text","heading","list","quote","link"].includes(b.kind))||new Set(value.blocks.map(b=>b.id)).size!==value.blocks.length||value.blocks.reduce((n,b)=>n+b.text.length,0)>200000))throw Error("Bloques no válidos");
  return value;
}
async function request(id:string,save?:{expectedVersion:number;blocks:NotebookBlock[]}){
  const session=captureSession(),tenant=session.session?.tenantId;
  if(!tenant||isDemoSession()||session.session?.mode!=="live")throw Error("Guardado real no disponible");
  if(!/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/.test(id))throw Error("Documento no válido");
  const path="/api/company/notebook/"+id;
  const read=async()=>{
    session.assertCurrent();
    const result=await apiFetch<SavedPage>(path);
    session.assertCurrent();
    return validate(result,id,tenant);
  };
  if(!save)return read();
  try{
    session.assertCurrent();
    const result=await apiFetch<SavedPage>(path,{method:"PUT",body:save});
    session.assertCurrent();
    const verified=validate(result,id,tenant);
    if(verified.version!==save.expectedVersion+1||!sameBlocks(verified.blocks,save.blocks))throw Error("El servidor no confirmó el contenido guardado");
    return verified;
  }catch(error){
    session.assertCurrent();
    // A 409 may also be an unverified tenant response. Only a fresh,
    // authorized read proves that the stored revision actually changed.
    // A lost successful response must not trigger another blind PUT.
    if(error instanceof ApiError&&error.status<500&&error.status!==409)throw error;
    const current=await read();
    if(current.version===save.expectedVersion+1&&sameBlocks(current.blocks,save.blocks))return current;
    if(current.version>save.expectedVersion)throw new NotebookVersionConflict(current);
    throw error;
  }
}
export const loadNotebookPage=(id:string)=>request(id);
export const saveNotebookPage=(id:string,version:number,page:NotebookPage)=>request(id,{expectedVersion:version,blocks:page.blocks});

export type DefinitionReview = {
  state:"source_unavailable"|"incomplete"|"unresolved"|"resolved_preview";
  issues?:{path?:string;code:string}[];
  digest?:string;
  source?:{documentId:string;revision:number;sourceDigest:string};
  effectiveDomain?:{id:string;revision:number;digest:string;kind:string}|null;
  authority:"none";installable:false;
  domainChange?:"unknown"|"unchanged"|"different";
  decisions?:{pin:{id:string;revision:number;digest:string};entry:{kind:string};description:string}[];
};
export type EditorialSelection = {kind:"profile"|"businessSchema"|"enterpriseDomain"|"organization"|"sop"|"trigger"|"schedule";exerciseId:string;revision:number;blockId:string};
export async function reviewNotebookDefinition(id:string,revision:number,definition:unknown,selections:EditorialSelection[]=[]):Promise<DefinitionReview>{
  const session=captureSession(),tenant=session.session?.tenantId;
  if(!tenant||isDemoSession()||session.session?.mode!=="live"||
    !/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/.test(id)||
    !Number.isSafeInteger(revision)||revision<1)throw Error("Guarda primero el documento");
  const path="/api/company/notebook/"+id;
  session.assertCurrent();
  const evidence=await apiFetch<{tenantId:string;state:string;source?:{tenantId:string;documentId:string;revision:number};sourceDigest?:string}>(path+"/definition-source?revision="+revision);
  session.assertCurrent();
  if(evidence.tenantId!==tenant||evidence.source?.tenantId!==tenant||evidence.source.documentId!==id||
    evidence.source.revision!==revision||!evidence.sourceDigest||!/^[a-f0-9]{64}$/.test(evidence.sourceDigest))
    throw Error("No se pudo verificar la revisión guardada");
  if(evidence.state!=="saved_editorial")return {state:"source_unavailable",authority:"none",installable:false};
  const result=await apiFetch<{tenantId:string;preview:DefinitionReview;decisions?:DefinitionReview["decisions"]}>(path+"/definition-preview",{method:"POST",body:{revision,sourceDigest:evidence.sourceDigest,definition,selections}});
  session.assertCurrent();
  const p=result.preview;
  if(result.tenantId!==tenant||!p||p.authority!=="none"||p.installable!==false||
    !["source_unavailable","incomplete","unresolved","resolved_preview"].includes(p.state)||
    (p.state!=="source_unavailable"&&(p.source?.documentId!==id||p.source.revision!==revision||p.source.sourceDigest!==evidence.sourceDigest)))
    throw Error("Respuesta de revisión no válida");
  return {...p,decisions:result.decisions};
}
