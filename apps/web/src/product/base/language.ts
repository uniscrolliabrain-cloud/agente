import type {Coverage,Outcome,Read} from "./contracts";
export function readMessage<T>(read:Read<T>):string|null {
 switch(read.state){
 case "ready":return read.coverage==="complete"?null:read.coverage==="partial"?"Mostrando parte de la información disponible.":"No puedo confirmar que la información esté completa.";
 case "unavailable":return "Esta función todavía no está disponible.";
 case "forbidden":return "No tienes acceso a esta información.";
 case "failed":return "No he podido consultar la información.";
 }
}
export function outcomeMessage(outcome:Outcome):string {
 switch(outcome.state){
 case "confirmed":return "Cambio confirmado.";
 case "admitted":return "Solicitud recibida.";
 case "requiresDecision":return "Necesito tu decisión.";
 case "rejected":return "No se ha aceptado la solicitud.";
 case "uncertain":return "El resultado está pendiente de comprobar.";
 case "unavailable":return "Esta acción todavía no está disponible.";
 }
}
/** Count of the actual supplied selection; never extrapolate a total. */
export function countLabel(count:number,coverage:Coverage):string {
 if(!Number.isSafeInteger(count)||count<0)return "Sin datos suficientes";
 return coverage==="complete"?String(count):count+(count===1?" registro consultado":" registros consultados");
}
export function metricLabel(value:number|null,locale="es-ES"):string {
 return value===null||!Number.isFinite(value)?"Sin datos suficientes":new Intl.NumberFormat(locale).format(value);
}
