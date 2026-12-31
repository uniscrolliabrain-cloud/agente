import { txt } from "../../i18n";
/** Presentation of the existing bounded claim census, not an outcome verifier. */
export const claimStates=["adapter_confirmed","accepted_unconfirmed","pending","no_effect_declared","uncertain"] as const;
export type ClaimState=typeof claimStates[number];
export const claimLabels:Record<ClaimState,string>={
 adapter_confirmed:txt("Confirmado por el adaptador"),
 accepted_unconfirmed:txt("Aceptado, sin confirmación"),
 pending:txt("Pendiente"),
 no_effect_declared:txt("Ausencia de efecto declarada"),
 uncertain:txt("Resultado incierto"),
};
export function summarizeClaims(raw:unknown,total:number){
 if(!Number.isSafeInteger(total)||total<0||total>2000||!raw||typeof raw!=="object"||Array.isArray(raw))throw Error(txt("Invalid census"));
 const counts=new Map<ClaimState,number>();let other=0,sum=0;
 for(const [key,value] of Object.entries(raw)){
  if(typeof value!=="number"||!Number.isSafeInteger(value)||value<0||value>total)throw Error(txt("Invalid count"));
  sum+=value;
  if(claimStates.includes(key as ClaimState))counts.set(key as ClaimState,value);else other+=value;
 }
 if(sum!==total)throw Error(txt("Inconsistent census"));
 return {rows:claimStates.map(state=>({state,label:claimLabels[state],count:counts.get(state)??0})),other,atLimit:total===2000};
}
