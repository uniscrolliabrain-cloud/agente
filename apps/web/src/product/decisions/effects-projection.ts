import type {CognitiveCensus} from "../../api/observation";
import { txt } from "../../i18n";
import type {EffectReceipt,EffectState} from "./model";
type Effects=NonNullable<CognitiveCensus["effects"]>;
export function projectPendingEffects(effects:Effects):EffectReceipt[]{
 if(!Array.isArray(effects.toReconcile)||effects.toReconcile.length>50)throw Error(txt("Invalid effects sample"));
 const seen=new Set<string>();
 return effects.toReconcile.map(row=>{
  if(!row||typeof row.id!=="string"||!row.id||seen.has(row.id)||typeof row.capability!=="string"||!Number.isFinite(Date.parse(row.at)))throw Error(txt("Invalid receipt"));
  seen.add(row.id);
  const state:EffectState=row.state==="pending"||row.state==="accepted_unconfirmed"||row.state==="uncertain"?row.state:"unknown";
  return {ref:{source:"observation-effects",kind:"effect-receipt",id:row.id},title:row.capability.trim()?txt("Operación registrada · {capability}", { capability: row.capability }):txt("Operación registrada"),state,at:row.at};
 });
}
