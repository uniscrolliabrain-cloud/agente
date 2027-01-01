import {refKey,type Ref,type Intent} from "../base/contracts";
import { txt } from "../../i18n";
export type Stage = "pending"|"running"|"review"|"done"|"interrupted"|"unknown";
export type WorkItem = Readonly<{
 ref:Ref;title:string;sourceKind:"runtime"|"planning";
 executionStatus?:string;planningStage?:Stage;
 assignee?:Readonly<{ref:Ref;name:string}>;
 project?:Readonly<{ref:Ref;name:string}>;
 scheduledAt?:string;updatedAt?:string;
 allowedMoves:readonly Stage[];
}>;
export const stages:readonly Stage[]=["pending","running","review","done","interrupted","unknown"];
export const stageLabels:Record<Stage,string>={pending:txt("Pendiente"),running:txt("En curso"),review:txt("En espera"),done:txt("Finalizado"),interrupted:txt("Interrumpido"),unknown:txt("Sin estado confirmado")};
const statusLabels:Record<string,string>={queued:txt("En cola"),scheduled:txt("Programado"),running:txt("En curso"),waiting_input:txt("Necesita información"),waiting_approval:txt("Necesita aprobación"),paused:txt("En pausa"),succeeded:txt("Finalizado"),failed:txt("Con incidencias"),cancelled:txt("Cancelado")};
export function classifyRuntimeStatus(status:string|undefined):Stage {
 switch(status){
 case "queued":case "scheduled":return "pending";
 case "running":return "running";
 case "waiting_input":case "waiting_approval":case "paused":return "review";
 case "succeeded":return "done";
 case "failed":case "cancelled":return "interrupted";
 default:return "unknown";
 }
}
export function stageOf(item:WorkItem):Stage{
 return item.sourceKind==="runtime"?classifyRuntimeStatus(item.executionStatus):item.planningStage??"unknown";
}
export function workStatusLabel(item:WorkItem):string{
 return item.sourceKind==="runtime"?(item.executionStatus&&Object.hasOwn(statusLabels,item.executionStatus)?statusLabels[item.executionStatus]:txt("Sin estado confirmado")):stageLabels[stageOf(item)];
}
const normalize=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
export type WorkFilter={query?:string;assignee?:Ref;project?:Ref};
export function filterWork(items:readonly WorkItem[],filter:WorkFilter):WorkItem[]{
 const q=normalize(filter.query??"");
 return items.filter(i=>(!filter.assignee||(i.assignee&&refKey(i.assignee.ref)===refKey(filter.assignee)))&&(!filter.project||(i.project&&refKey(i.project.ref)===refKey(filter.project)))&&(!q||normalize([i.title,i.assignee?.name??"",i.project?.name??""].join(" ")).includes(q)));
}
const time=(s:string|undefined)=>{const n=s?Date.parse(s):NaN;return Number.isFinite(n)?n:-Infinity;};
export function sortWork(items:readonly WorkItem[]):WorkItem[]{
 return [...items].sort((a,b)=>{const x=time(a.updatedAt),y=time(b.updatedAt);return x===y?refKey(a.ref).localeCompare(refKey(b.ref)):x>y?-1:1;});
}
export function groupWork(items:readonly WorkItem[]):Record<Stage,WorkItem[]>{
 const result:Record<Stage,WorkItem[]>={pending:[],running:[],review:[],done:[],interrupted:[],unknown:[]};
 const seen=new Set<string>();
 for(const i of sortWork(items)){const key=refKey(i.ref);if(seen.has(key))throw Error(txt("Duplicate work reference"));seen.add(key);result[stageOf(i)].push(i);}
 return result;
}
export type MoveInput={destination:Stage};
export type MovePreparation={ok:true;intent:Intent<MoveInput>}|{ok:false;reason:"runtime"|"missingRevision"|"sameStage"|"notAllowed"|"invalidIntent"};
export function prepareMove(item:WorkItem,destination:Stage,intentId:string):MovePreparation{
 if(item.sourceKind!=="planning")return {ok:false,reason:"runtime"};
 if(!item.ref.revision?.trim())return {ok:false,reason:"missingRevision"};
 if(destination===stageOf(item))return {ok:false,reason:"sameStage"};
 if(destination==="unknown"||!stages.includes(destination)||!item.allowedMoves.includes(destination))return {ok:false,reason:"notAllowed"};
 if(!intentId.trim())return {ok:false,reason:"invalidIntent"};
 return {ok:true,intent:{intentId,ref:item.ref,expectedRevision:item.ref.revision,input:{destination}}};
}
