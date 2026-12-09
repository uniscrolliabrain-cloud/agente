import type {WhatsAppDraft} from "../../api/whatsapp";
export function draftStatusLabel(d:Pick<WhatsAppDraft,"status"|"needsReprepare"|"requiresReconciliation">):string{
 if(d.requiresReconciliation||d.status==="outcome_unknown")return "Resultado incierto · requiere conciliación";
 if(d.needsReprepare)return "Borrador antiguo · requiere nueva preparación";
 switch(d.status){
 case "awaiting_review":return "Pendiente de revisión";
 case "dispatching":return "Despacho en curso · sin confirmación";
 case "accepted":return "Aceptado por el proveedor · entrega no verificada";
 case "rejected":return "Rechazado por revisión";
 case "failed":return "Operación fallida · no reintentar automáticamente";
 default:return "Estado no reconocido";
 }
}
