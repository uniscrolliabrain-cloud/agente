import {refKey,type Ref,type Intent,type Outcome} from "../base/contracts";
import { txt } from "../../i18n";
export type DecisionChoice="approve"|"reject";
export type Decision = Readonly<{ref:Ref;title:string;expiresAt:string;description?:string;exactContentAvailable:boolean;allowed:readonly DecisionChoice[]}>;
export type DecisionInput={choice:DecisionChoice};
export function availableChoices(d:Decision,now:number):DecisionChoice[]{
 const expires=Date.parse(d.expiresAt);
 if(!Number.isFinite(now)||!Number.isFinite(expires)||expires<=now||!d.ref.revision?.trim())return [];
 return (["approve","reject"] as const).filter(choice=>d.allowed.includes(choice)&&(choice!=="approve"||(d.exactContentAvailable&&!!d.description?.trim())));
}
export function prepareDecision(d:Decision,choice:DecisionChoice,intentId:string,now:number):Intent<DecisionInput>|null{
 if(!intentId.trim()||!availableChoices(d,now).includes(choice)||!d.ref.revision)return null;
 return {intentId,ref:d.ref,expectedRevision:d.ref.revision,input:{choice}};
}
export type EffectState="pending"|"accepted_unconfirmed"|"confirmed"|"uncertain"|"no_effect"|"unknown";
export type EffectReceipt=Readonly<{ref:Ref;title:string;state:EffectState;evidence?:Ref;at?:string}>;
/** A record that only points to itself proves nothing: confirmation needs separate evidence. */
export function effectLabel(r:EffectReceipt):string{
 switch(r.state){
 case "pending":return txt("Pendiente");
 case "accepted_unconfirmed":return txt("Aceptado, pendiente de confirmación");
 case "confirmed":return r.evidence?.id&&refKey(r.evidence)!==refKey(r.ref)?txt("Resultado confirmado"):txt("Pendiente de comprobar");
 case "uncertain":return txt("Resultado incierto");
 case "no_effect":return txt("Sin efecto");
 default:return txt("Sin información suficiente");
 }
}
export function decisionResultLabel(result:Outcome):string{
 switch(result.state){
 case "confirmed":return txt("Decisión registrada. No implica que el trabajo haya terminado.");
 case "admitted":return txt("Decisión recibida, pendiente de confirmar.");
 case "requiresDecision":return txt("Se necesita una decisión adicional.");
 case "rejected":return txt("No se ha aceptado la solicitud.");
 case "uncertain":return txt("Comprueba el estado antes de volver a decidir.");
 case "unavailable":return txt("Esta acción no está disponible.");
 }
}
