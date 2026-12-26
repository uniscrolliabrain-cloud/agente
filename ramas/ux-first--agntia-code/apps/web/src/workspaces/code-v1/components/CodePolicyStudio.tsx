import { useState } from "react";
import { CodeModelSelect, previewModels, type CodeSelection, type CodeEngine } from "./CodeComposer";
import { permissionGroups, type PermissionPolicy, type PermissionMode, type AutonomyControls } from "./CodePermissions";
import { WorkspacePage, WorkspaceSection, WorkspaceDetails, WorkspaceAction } from "./WorkspacePrimitives";

export interface CodePolicyDraft { policy: PermissionPolicy; autonomy: AutonomyControls }
export const emptyCodePolicy = ():CodePolicyDraft => ({policy:{},autonomy:{engineRuns:false,terminal:false,sprints:false}});

export function CodePolicyStudio({selection,onSelection,locked,draft,onDraft}:{selection:CodeSelection;onSelection:(value:CodeSelection)=>void;locked:boolean;draft:CodePolicyDraft;onDraft:(value:CodePolicyDraft)=>void}){
 const [saved,setSaved]=useState(false);
 const model=previewModels.find(m=>m.id===selection.model);
 function change(operation:string,mode:PermissionMode){setSaved(false);onDraft({...draft,policy:{...draft.policy,[operation]:mode}});}
 return <WorkspacePage title="Modelos y permisos" description="Preferencias locales de diseño. No conceden acceso, no modifican políticas del Kernel ni habilitan motores.">
 <WorkspaceSection title="Modelo y motor">
 <label>Modelo <CodeModelSelect models={previewModels} selection={selection} onSelection={onSelection} connected={false} disabled={locked}/></label>
 <label>Motor <select value={selection.engine} disabled={locked} onChange={e=>onSelection({...selection,engine:e.target.value as CodeEngine})}>{model?.engines.map(engine=><option key={engine} value={engine}>{engine}</option>)}</select></label>
 <p>{locked?"Abre una conversación nueva para cambiar el modelo.":"Catálogo de ejemplo; disponibilidad sin verificar."}</p>
 </WorkspaceSection>
 <WorkspaceSection title="Autonomía solicitada">
 {([["engineRuns","Ejecución de motores"],["terminal","Terminal"],["sprints","Sprints"]] as const).map(([key,label])=><label key={key} style={{display:"block"}}><input type="checkbox" checked={draft.autonomy[key]} onChange={e=>{setSaved(false);onDraft({...draft,autonomy:{...draft.autonomy,[key]:e.target.checked}});}}/>{label}</label>)}
 </WorkspaceSection>
 <WorkspaceSection title="Política solicitada">
 {permissionGroups.map(group=><WorkspaceDetails key={group.name} title={group.name}>
 {group.ops.map(([id,label])=><label key={id} style={{display:"block"}}>{label} <select value={draft.policy[id]??"deny"} onChange={e=>change(id,e.target.value as PermissionMode)}><option value="deny">Denegar</option><option value="ask">Solicitar aprobación</option><option value="auto">Solicitar modo automático</option></select></label>)}
 </WorkspaceDetails>)}
 <WorkspaceAction onClick={()=>{onDraft(emptyCodePolicy());setSaved(false);}}>Restablecer borrador</WorkspaceAction>
 <WorkspaceAction primary onClick={()=>setSaved(true)}>Confirmar preferencias locales</WorkspaceAction>
 {saved&&<p role="status">Preferencias confirmadas en esta vista. Ningún permiso efectivo ha cambiado.</p>}
 </WorkspaceSection>
 </WorkspacePage>;
}
