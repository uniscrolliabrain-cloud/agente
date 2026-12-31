import {useSyncExternalStore} from "react";
import { txt, local } from "../../i18n";
import type {ViewEnvelope} from "@agente/domain/view-envelope";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import ViewRenderer from "../../view/ViewRenderer";
import {composeView,canDispatch} from "./model";
export function ServedView({view,onAction,bare,limit}:{view:ViewEnvelope;onAction?:(itemId:string,actionId:string)=>void;bare?:boolean;limit?:number}){
 useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 const session=captureSession(),tenant=session.session?.tenantId??"";
 const model=composeView(view,tenant,Boolean(onAction));
 if(!model||!session.isCurrent())return <p role="status">{txt("No se puede mostrar esta vista.")}</p>;
 return <section aria-label={model.spec.title}>
 {model.stale?<p role="status">{txt("Información sin actualización confirmada.")}</p>:!bare&&model.sourceAsOf&&<p><small>{txt("Datos del")}{" "}{new Date(model.sourceAsOf).toLocaleString(local())}</small></p>}
 {model.spec.kind==="form"?<p>{txt("La edición de este formulario todavía no está disponible.")}</p>:<ViewRenderer key={model.key} spec={model.spec} bare={bare} limit={limit} onAction={onAction?((id,action)=>{if(session.isCurrent()&&canDispatch(view,tenant,id,action,true))onAction(id,action);}):undefined}/>}
 </section>;
}
