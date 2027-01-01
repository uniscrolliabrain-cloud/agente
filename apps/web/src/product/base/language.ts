import type {Coverage,Outcome,Read} from "./contracts";
import { txt, local } from "../../i18n";
export function readMessage<T>(read:Read<T>):string|null {
 switch(read.state){
 case "ready":return read.coverage==="complete"?null:read.coverage==="partial"?txt("Mostrando parte de la información disponible."):txt("No puedo confirmar que la información esté completa.");
 case "unavailable":return txt("Esta función todavía no está disponible.");
 case "forbidden":return txt("No tienes acceso a esta información.");
 case "failed":return txt("No he podido consultar la información.");
 }
}
export function outcomeMessage(outcome:Outcome):string {
 switch(outcome.state){
 case "confirmed":return txt("Cambio confirmado.");
 case "admitted":return txt("Solicitud recibida.");
 case "requiresDecision":return txt("Necesito tu decisión.");
 case "rejected":return txt("No se ha aceptado la solicitud.");
 case "uncertain":return txt("El resultado está pendiente de comprobar.");
 case "unavailable":return txt("Esta acción todavía no está disponible.");
 }
}
/** Count of the actual supplied selection; never extrapolate a total. */
export function countLabel(count:number,coverage:Coverage):string {
 if(!Number.isSafeInteger(count)||count<0)return txt("Sin datos suficientes");
 return coverage==="complete"?String(count):count+(count===1?txt(" registro consultado"):txt(" registros consultados"));
}
export function metricLabel(value:number|null,locale=local()):string {
 return value===null||!Number.isFinite(value)?txt("Sin datos suficientes"):new Intl.NumberFormat(locale).format(value);
}
