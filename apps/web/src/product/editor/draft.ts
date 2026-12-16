import {sameRevision,type Ref} from "../base/contracts";
export type Draft<T>=Readonly<{ref:Ref;original:T;value:T;state:"editing"|"saving"|"conflict"|"uncertain"|"saved"}>;
export function createDraft<T>(ref:Ref,value:T):Draft<T>{return {ref,original:value,value,state:"editing"};}
export function editDraft<T>(draft:Draft<T>,value:T):Draft<T>{
 return draft.state==="saving"||draft.state==="conflict"||draft.state==="uncertain"?draft:{...draft,value,state:"editing"};
}
export function beginSave<T>(draft:Draft<T>,current:Ref):Draft<T>{
 if(draft.state!=="editing")return draft;
 return sameRevision(draft.ref,current)?{...draft,state:"saving"}:{...draft,state:"conflict"};
}
export function saveUncertain<T>(draft:Draft<T>):Draft<T>{return draft.state==="saving"?{...draft,state:"uncertain"}:draft;}
/** Adapter must verify durable acknowledgement and exact content before calling. */
export function acknowledgeSave<T>(draft:Draft<T>,previous:Ref,confirmed:Ref,value:T,equal:(a:T,b:T)=>boolean):Draft<T>{
 if(draft.state!=="saving"&&draft.state!=="uncertain")return draft;
 if(!sameRevision(draft.ref,previous)||confirmed.source!==draft.ref.source||confirmed.kind!==draft.ref.kind||confirmed.id!==draft.ref.id||!confirmed.revision?.trim()||!equal(draft.value,value))return {...draft,state:"uncertain"};
 return {ref:confirmed,original:value,value,state:"saved"};
}
