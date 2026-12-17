import type {ViewEnvelope} from "@agente/domain/view-envelope";
import {presentationSpec} from "../../lib/view-presentation";
export function composeView(view:ViewEnvelope,tenantId:string,hasHandler:boolean){
 if(!tenantId||view.tenantId!==tenantId||!view.permissions.canView)return null;
 const spec=presentationSpec(view,hasHandler);
 if(!spec)return null;
 return {spec,key:JSON.stringify([view.tenantId,view.id,view.generatedAt]),stale:view.freshness.stale,sourceAsOf:view.freshness.sourceAsOf};
}
export function canDispatch(view:ViewEnvelope,tenantId:string,itemId:string,actionId:string,hasHandler:boolean){
 if(!hasHandler||!tenantId||view.tenantId!==tenantId||!view.permissions.canView||view.freshness.stale||!view.permissions.canAct.includes(actionId))return false;
 const spec=view.spec;
 if(spec.kind!=="queue"&&spec.kind!=="inbox")return false;
 const matches=spec.items.filter(item=>item.id===itemId);
 return matches.length===1&&matches[0]!.actions.filter(a=>a.id===actionId).length===1;
}
