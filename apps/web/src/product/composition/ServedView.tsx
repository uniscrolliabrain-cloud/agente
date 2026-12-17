import {useSyncExternalStore} from "react";
import type {ViewEnvelope} from "@agente/domain/view-envelope";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import ViewRenderer from "../../view/ViewRenderer";
import {composeView,canDispatch} from "./model";
export function ServedView({view,onAction}:{view:ViewEnvelope;onAction?:(itemId:string,actionId:string)=>void}){
 useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 const session=captureSession(),tenant=session.session?.tenantId??"";
 const model=composeView(view,tenant,Boolean(onAction));
 if(!model||!session.isCurrent())return <p role="status">No se puede mostrar esta vista.</p>;
 return <section aria-label={model.spec.title}>
 {model.stale?<p role="status">Información sin actualización confirmada.</p>:model.sourceAsOf&&<p><small>Datos del {new Date(model.sourceAsOf).toLocaleString("es-ES")}</small></p>}
 {model.spec.kind==="form"?<p>La edición de este formulario todavía no está disponible.</p>:<ViewRenderer key={model.key} spec={model.spec} onAction={onAction?((id,action)=>{if(session.isCurrent()&&canDispatch(view,tenant,id,action,true))onAction(id,action);}):undefined}/>}
 </section>;
}
