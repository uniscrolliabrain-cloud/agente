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
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||p.items.some(t=>!t||typeof t.id!=="string"||!t.id||typeof t.title!=="string"||typeof t.kind!=="string"||typeof t.status!=="string"||!validDate(t.createdAt)||!validDate(t.updatedAt)||(t.nextRunAt!==null&&!validDate(t.nextRunAt))||[t.assignedTo,t.goalId,t.nextRunAt,t.actionId].some(v=>v!==null&&typeof v!=="string"))||new Set(p.items.map(t=>t.id)).size!==p.items.length||(p.nextCursor!==null&&(!p.nextCursor||!validDate(p.nextCursor.cursorUpdatedAt)||typeof p.nextCursor.cursorId!=="string"||!p.nextCursor.cursorId.trim())))throw Error("Respuesta de tareas no verificable");
 return p;
}

function validDate(value:unknown):value is string{return typeof value==="string"&&Number.isFinite(Date.parse(value));}
export function assertPageAdvance(page:TaskPage,previous:TaskCursor|null){
 if(page.nextCursor&&previous&&page.nextCursor.cursorId===previous.cursorId&&page.nextCursor.cursorUpdatedAt===previous.cursorUpdatedAt)throw Error("Cursor de tareas repetido");
}
export function taskEvidence(row:TaskRow):string{
 if(row.status==="outcome_unknown")return "Resultado incierto: requiere reconciliación; no reintentar a ciegas.";
 if(row.status==="skipped"||row.status==="omitted")return "Omisión registrada, no efecto confirmado.";
 if(row.status==="succeeded")return "Finalización registrada; recibo terminal y efecto empresarial no verificados por esta consulta.";
 if(row.status==="waiting_approval")return "Espera de autorización; no acredita aprobación.";
 return "Estado del registro nativo; no acredita un efecto empresarial.";
}
