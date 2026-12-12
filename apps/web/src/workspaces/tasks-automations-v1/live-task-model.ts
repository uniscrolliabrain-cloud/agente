export type TaskRow={id:string;title:string;kind:string;status:string;assignedTo:string|null;goalId:string|null;createdAt:string;updatedAt:string;nextRunAt:string|null;actionId:string|null};
export type TaskCursor={cursorUpdatedAt:string;cursorId:string};
export type TaskPage={tenantId:string;items:TaskRow[];nextCursor:TaskCursor|null};
export const lanes=["Pendiente","En curso","Revisión / espera","Finalizada","Interrumpida","Estado no reconocido","Resultado incierto","Omitida"];
export function laneFor(status:string){
 if(status==="queued"||status==="scheduled")return lanes[0];
 if(status==="running")return lanes[1];
 if(["waiting_input","waiting_approval","paused"].includes(status))return lanes[2];
 if(status==="succeeded")return lanes[3];
 if(status==="outcome_unknown")return lanes[6];
 if(status==="skipped"||status==="omitted")return lanes[7];
 if(status==="failed"||status==="cancelled")return lanes[4];
 return lanes[5];
}
export function validatePage(raw:unknown,tenantId:string):TaskPage{
 const p=raw as TaskPage;
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||(p.items.length===0&&p.nextCursor!==null)||p.items.some(t=>!t||typeof t.id!=="string"||!t.id||typeof t.title!=="string"||typeof t.kind!=="string"||typeof t.status!=="string"||!validDate(t.createdAt)||!validDate(t.updatedAt)||(t.nextRunAt!==null&&!validDate(t.nextRunAt))||[t.assignedTo,t.goalId,t.nextRunAt,t.actionId].some(v=>v!==null&&typeof v!=="string"))||new Set(p.items.map(t=>t.id)).size!==p.items.length||(p.nextCursor!==null&&(!p.nextCursor||!validDate(p.nextCursor.cursorUpdatedAt)||typeof p.nextCursor.cursorId!=="string"||!p.nextCursor.cursorId.trim())))throw Error("Respuesta de tareas no verificable");
 return {tenantId:p.tenantId,items:p.items.map(({id,title,kind,status,assignedTo,goalId,createdAt,updatedAt,nextRunAt,actionId})=>({id,title,kind,status,assignedTo,goalId,createdAt,updatedAt,nextRunAt,actionId})),nextCursor:p.nextCursor?{cursorUpdatedAt:p.nextCursor.cursorUpdatedAt,cursorId:p.nextCursor.cursorId}:null};
}

function validDate(value:unknown):value is string{return typeof value==="string"&&Number.isFinite(Date.parse(value));}
export const taskCursorKey=(cursor:TaskCursor)=>JSON.stringify([cursor.cursorUpdatedAt,cursor.cursorId]);
export function assertPageAdvance(page:TaskPage,previous:TaskCursor|null,seen:ReadonlySet<string>=new Set()){
 if(page.nextCursor&&(seen.has(taskCursorKey(page.nextCursor))||(previous&&taskCursorKey(page.nextCursor)===taskCursorKey(previous))))throw Error("Cursor de tareas repetido");
}
export function mergeTaskPage(previous:TaskRow[],page:TaskPage,cursor:TaskCursor|null,seen:ReadonlySet<string>){
 assertPageAdvance(page,cursor,seen);
 if(!cursor)return page.items;
 const ids=new Set(previous.map(t=>t.id));
 if(page.items.some(t=>ids.has(t.id)))throw Error("Tarea duplicada entre páginas; actualizar consulta");
 return [...previous,...page.items];
}
export function taskTime(row:TaskRow,scheduled=false){return Date.parse(scheduled?row.nextRunAt??row.updatedAt:row.updatedAt);}
export function taskEvidence(row:TaskRow):string{
 if(row.status==="outcome_unknown")return "Resultado incierto: requiere reconciliación; no reintentar a ciegas.";
 if(row.status==="skipped"||row.status==="omitted")return "Omisión registrada, no efecto confirmado.";
 if(row.status==="succeeded")return "Finalización registrada; recibo terminal y efecto empresarial no verificados por esta consulta.";
 if(row.status==="waiting_approval")return "Espera de autorización; no acredita aprobación.";
 return "Estado del registro nativo; no acredita un efecto empresarial.";
}
