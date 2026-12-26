export type TaskRow={id:string;title:string;kind:string;status:string;assignedTo:string|null;goalId:string|null;createdAt:string;updatedAt:string;nextRunAt:string|null;actionId:string|null};
export type TaskCursor={cursorUpdatedAt:string;cursorId:string};
export type TaskPage={tenantId:string;items:TaskRow[];nextCursor:TaskCursor|null};
export const lanes=["Pendiente","En curso","Revisión / espera","Finalizada","Interrumpida","Estado no reconocido","Resultado incierto","Omitida","Aceptada sin confirmación"];
export function laneFor(status:string){
 if(status==="queued"||status==="scheduled")return lanes[0];
 if(status==="running")return lanes[1];
 if(["waiting_input","waiting_approval","paused"].includes(status))return lanes[2];
 if(status==="succeeded")return lanes[3];
 if(status==="outcome_unknown")return lanes[6];
 if(status==="skipped"||status==="omitted")return lanes[7];
 if(status==="accepted")return lanes[8];
 if(status==="failed"||status==="cancelled")return lanes[4];
 return lanes[5];
}
export function validatePage(raw:unknown,tenantId:string):TaskPage{
 const p=raw as TaskPage;
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||p.items.some(t=>!t||typeof t.id!=="string"||!t.id||typeof t.title!=="string"||typeof t.kind!=="string"||typeof t.status!=="string"||typeof t.createdAt!=="string"||typeof t.updatedAt!=="string"||[t.assignedTo,t.goalId,t.nextRunAt,t.actionId].some(v=>v!==null&&typeof v!=="string"))||new Set(p.items.map(t=>t.id)).size!==p.items.length||(p.nextCursor!==null&&(!p.nextCursor||typeof p.nextCursor.cursorUpdatedAt!=="string"||typeof p.nextCursor.cursorId!=="string")))throw Error("Respuesta de tareas no verificable");
 return p;
}

/** A task projection is not a provider receipt. */
export function taskEvidence(row:TaskRow):string{
 if(row.status==="outcome_unknown")return "Resultado incierto: requiere reconciliación; no reintentar a ciegas.";
 if(row.status==="accepted")return "Admisión registrada; efecto no confirmado.";
 if(row.status==="skipped"||row.status==="omitted")return "Omisión registrada, no efecto confirmado.";
 if(row.status==="succeeded")return "Finalización registrada; recibo terminal y efecto empresarial no verificados por esta consulta.";
 if(row.status==="waiting_approval")return "Espera de autorización; no acredita aprobación.";
 return "Estado del registro nativo; no acredita un efecto empresarial.";
}
