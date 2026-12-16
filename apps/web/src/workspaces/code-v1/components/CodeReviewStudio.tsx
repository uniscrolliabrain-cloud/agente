import { sameCodeTarget } from "../studio-context";
import { useState } from "react";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceAction, WorkspaceEmpty } from "./WorkspacePrimitives";
import { compareDraft, type DraftFile } from "./CodeEditorStudio";
import type { CodeTargetDraft } from "./CodeRepositoryStudio";

interface ReviewDraft { id:string; target:CodeTargetDraft; files:DraftFile[]; message:string; prTitle:string; prBody:string; baseBranch:string }
export function CodeReviewStudio({target,files}:{target:CodeTargetDraft|null;files:readonly DraftFile[]}){
 const [selected,setSelected]=useState("");
 const [message,setMessage]=useState("");
 const [prTitle,setPrTitle]=useState("");
 const [prBody,setPrBody]=useState("");
 const [baseBranch,setBaseBranch]=useState("");
 const [drafts,setDrafts]=useState<ReviewDraft[]>([]);
 const changed=files.filter(f=>f.original!==f.text);
 const current=changed.find(f=>f.path===selected);
 function prepare(){
  if(!target||!changed.length||!message.trim())return;
  setDrafts(prev=>[{id:crypto.randomUUID(),target:{...target},files:changed.map(f=>({...f})),message:message.trim(),prTitle:prTitle.trim(),prBody:prBody.trim(),baseBranch:baseBranch.trim()},...prev]);
  setMessage("");
 }
 return <WorkspacePage title="Revisión y entrega" description="Revisa los cambios del editor y prepara entregas locales. No se crean commits ni pull requests reales.">
 <WorkspaceSection title="Cambios pendientes" description={target?target.repository+" · "+target.branch+" · "+target.expectedHead.slice(0,8):"Sin contexto seleccionado"}>
 {changed.map(f=><WorkspaceRow key={f.path} title={f.path} meta="Modificado" onSelect={()=>setSelected(f.path)}/>)}
 {!changed.length&&<WorkspaceEmpty title="Sin diferencias locales"/>}
 {current&&<section className="acw-code-surface"><header>{current.path}</header><pre>{compareDraft(current.original,current.text).map((l,i)=><div key={i} style={{color:l.kind==="added"?"#28724e":l.kind==="removed"?"#a52d43":undefined}}>{l.kind==="added"?"+ ":l.kind==="removed"?"- ":"  "}{l.text}</div>)}</pre></section>}
 </WorkspaceSection>
 <WorkspaceSection title="Preparar entrega">
 <label style={{display:"block"}}>Mensaje de commit <input value={message} onChange={e=>setMessage(e.target.value)}/></label>
 <label style={{display:"block"}}>Título del PR (opcional) <input value={prTitle} onChange={e=>setPrTitle(e.target.value)}/></label>
 <label style={{display:"block"}}>Rama destino (opcional) <input value={baseBranch} onChange={e=>setBaseBranch(e.target.value)}/></label>
 <label style={{display:"block"}}>Descripción del PR <textarea value={prBody} onChange={e=>setPrBody(e.target.value)}/></label>
 <WorkspaceAction primary disabled={!target||!changed.length||!message.trim()} onClick={prepare}>Preparar borrador de entrega</WorkspaceAction>
 <WorkspaceAction disabled>Publicar en GitHub</WorkspaceAction>
 </WorkspaceSection>
 <WorkspaceSection title="Entregas preparadas">
 {drafts.filter(d=>sameCodeTarget(d.target,target)).map(d=><details key={d.id}><summary>{d.message} · {d.files.length} archivos · No publicado</summary><p>{d.target.branch} → {d.baseBranch||"Sin destino"}</p><p>{d.prTitle}</p><p>{d.prBody}</p>{d.files.map(f=><p key={f.path}>{f.path}</p>)}</details>)}
 </WorkspaceSection>
 </WorkspacePage>;
}
