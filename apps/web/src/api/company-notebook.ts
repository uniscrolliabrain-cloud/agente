import {apiFetch,captureSession,isRealSession,type AuthSession} from "./client";
import type {NotebookBlock,NotebookPage} from "../workspaces/company-v2/notebook-model";
import { txt } from "../i18n";
export function canUseCompanyNotebook(session:AuthSession|null):session is AuthSession & {tenantId:string}{
  return isRealSession(session);
}

type SavedPage={tenantId:string;id:string;version:number;blocks:NotebookBlock[]|null};
function validate(value:SavedPage,id:string,tenant:string):SavedPage{
  if(!value||value.tenantId!==tenant||value.id!==id||!Number.isSafeInteger(value.version)||value.version<0||(value.version===0?value.blocks!==null:!Array.isArray(value.blocks)))throw Error(txt("Respuesta de documento no válida"));
  if(value.blocks&&(!value.blocks.length||value.blocks.length>256||new Set(value.blocks.map(b=>b.id)).size!==value.blocks.length||value.blocks.some(b=>typeof b.id!=="string"||typeof b.text!=="string"||!["text","heading","list","quote","link"].includes(b.kind))))throw Error(txt("Bloques no válidos"));
  return value;
}
async function request(id:string,save?:{expectedVersion:number;blocks:NotebookBlock[]}){
  const session=captureSession();
  if(!canUseCompanyNotebook(session.session))throw Error(txt("Guardado real no disponible"));
  const tenant=session.session.tenantId;
  if(!/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/.test(id))throw Error(txt("Documento no válido"));
  const result=await apiFetch<SavedPage>("/api/company/notebook/"+id,save?{method:"PUT",body:save}:{});
  session.assertCurrent();
  const verified=validate(result,id,tenant);
  if(save&&(verified.version!==save.expectedVersion+1||!verified.blocks||verified.blocks.length!==save.blocks.length||verified.blocks.some((b,i)=>b.id!==save.blocks[i].id||b.kind!==save.blocks[i].kind||b.text!==save.blocks[i].text)))throw Error(txt("El servidor no confirmó el contenido guardado"));
  return verified;
}
export const loadNotebookPage=(id:string)=>request(id);
export const saveNotebookPage=(id:string,version:number,page:NotebookPage)=>request(id,{expectedVersion:version,blocks:page.blocks});

/** Qué versión de cada ejercicio tiene ya presente el equipo. */
export async function readTeamKnowledge(signal?:AbortSignal){
  const session=captureSession();
  const result=await apiFetch<{tenantId:string;preparedAt:string|null;exercises:{id:string;version:number;answered:number;pending:number}[]}>("/api/company/knowledge",{signal});
  session.assertCurrent();
  if(result.tenantId!==session.session?.tenantId)throw Error(txt("Respuesta de otra empresa"));
  return result;
}
export async function initializeAgntiaNotebook(){
  const session=captureSession();
  if(!canUseCompanyNotebook(session.session)||session.session.tenantId!=="agntia")throw Error(txt("Inicialización no disponible"));
  const result=await apiFetch<{tenantId:string;created:number;existing:number}>("/api/company/notebook/initialize-agntia",{method:"POST",body:{}});
  session.assertCurrent();
  if(result?.tenantId!=="agntia"||!Number.isSafeInteger(result.created)||!Number.isSafeInteger(result.existing)||result.created<0||result.existing<0||result.created+result.existing!==64)throw Error(txt("Respuesta de inicialización no válida"));
  return result;
}
