import {useSyncExternalStore} from "react";
import type {ViewEnvelope} from "@agente/domain/view-envelope";
import {viewAction} from "@agente/domain/view-actions";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {useTeam} from "../../hooks/useTalkTo";
import {useAppBridge} from "../../lib/app-bridge";
import ViewRenderer from "../../view/ViewRenderer";
import {composeView,canDispatch} from "./model";
type Props={view:ViewEnvelope;onAction?:(itemId:string,actionId:string)=>void};
/** VISTA_VIVA_V1: la misma vista ofrece lo mismo en Cartera, en Apps y junto al chat. */
export function ServedView({view,onAction}:Props){
 return !onAction&&view.permissions.canAct.some(id=>viewAction(id))?<NavigableView view={view}/>:<View view={view} onAction={onAction}/>;
}
function NavigableView({view}:Props){
 const bridge=useAppBridge(),team=useTeam();
 const talkId=(person:string)=>team?.find(t=>t.person===person)?.talk;
 const canAct=view.permissions.canAct.filter(id=>{const a=viewAction(id);return bridge&&a&&(!a.person||talkId(a.person));});
 const act=(itemId:string,actionId:string)=>{
  const a=viewAction(actionId),item=view.spec.kind==="queue"?view.spec.items.find(i=>i.id===itemId):undefined;
  if(a&&item)bridge?.talk(a.person?talkId(a.person)??null:null,a.draft(item.title,item.subtitle));
 };
 return <View view={{...view,permissions:{...view.permissions,canAct}}} onAction={act}/>;
}
function View({view,onAction}:Props){
 useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 const session=captureSession(),tenant=session.session?.tenantId??"";
 const model=composeView(view,tenant,Boolean(onAction));
 if(!model||!session.isCurrent())return <p role="status">No se puede mostrar esta vista.</p>;
 const full=model.spec.kind==="queue"&&model.spec.items.length===50;
 return <section aria-label={model.spec.title}>
 {model.stale?<p role="status">Información sin actualización confirmada.</p>:model.sourceAsOf&&<p><small>Datos del {new Date(model.sourceAsOf).toLocaleString("es-ES")}</small></p>}
 {model.spec.kind==="form"?<p>La edición de este formulario todavía no está disponible.</p>:<ViewRenderer key={model.key} spec={model.spec} onAction={onAction?((id,action)=>{if(session.isCurrent()&&canDispatch(view,tenant,id,action,true))onAction(id,action);}):undefined}/>}
 {full&&<p><small>Aquí caben 50. Busca por nombre o zona para encontrar otras.</small></p>}
 </section>;
}
