import type {WhatsAppDraft} from "../../api/whatsapp";
import { txt } from "../../i18n";
export function draftStatusLabel(d:Pick<WhatsAppDraft,"status"|"needsReprepare"|"requiresReconciliation">):string{
 if(d.requiresReconciliation||d.status==="outcome_unknown")return txt("Resultado incierto · requiere conciliación");
 if(d.needsReprepare)return txt("Borrador antiguo · requiere nueva preparación");
 switch(d.status){
 case "awaiting_review":return txt("Pendiente de revisión");
 case "dispatching":return txt("Despacho en curso · sin confirmación");
 case "accepted":return txt("Aceptado por el proveedor · entrega no verificada");
 case "rejected":return txt("Rechazado por revisión");
 case "failed":return txt("Operación fallida · no reintentar automáticamente");
 default:return txt("Estado no reconocido");
 }
}
