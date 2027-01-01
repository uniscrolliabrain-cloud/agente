import type {CodeWorkItem,CodeWorkView} from "../../api/codeWork";
import { txt } from "../../i18n";
import {ordered,statusLabel} from "../../components/code-work/model";
export function readCodeWork(raw:unknown):CodeWorkView{
 if(!raw||typeof raw!=="object")throw Error(txt("Invalid work"));
 const page=raw as CodeWorkView;
 if(typeof page.enabled!=="boolean"||!Array.isArray(page.items)||page.items.length>20)throw Error(txt("Invalid work"));
 const seen=new Set<string>();
 const items=page.items.map(row=>{
  if(!row||typeof row.taskId!=="string"||!row.taskId||seen.has(row.taskId)||typeof row.title!=="string"||typeof row.status!=="string"||typeof row.updatedAt!=="string"||!Array.isArray(row.recent)||row.recent.some(e=>typeof e!=="string"))throw Error(txt("Invalid work"));
  seen.add(row.taskId);
  return row;
 });
 return {enabled:page.enabled,items:ordered(items)};
}
export function workLabel(item:CodeWorkItem){
 if(item.status==="scheduled")return txt("En espera de ejecución");
 if(item.status==="outcome_unknown")return txt("Resultado sin confirmar");
 const label=statusLabel(item.status);
 return label===item.status?txt("Estado sin confirmar"):label;
}
export function workEvidence(item:CodeWorkItem):"unverified"|"pending"|"failed"|"unknown"{
 if(item.status==="succeeded")return "unverified";
 if(item.status==="failed"||item.status==="cancelled")return "failed";
 if(["queued","scheduled","running","waiting_input","waiting_approval","paused"].includes(item.status))return "pending";
 return "unknown";
}
export function filterCodeWork(items:readonly CodeWorkItem[],query:string){
 const norm=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
 return ordered(items.filter(item=>norm(item.title).includes(norm(query))));
}
