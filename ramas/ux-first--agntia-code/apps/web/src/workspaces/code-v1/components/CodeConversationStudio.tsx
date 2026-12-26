import { useState } from "react";
import type { PreviewConversation } from "../hooks/useCodePreview";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceSearch, WorkspaceEmpty, WorkspaceAction } from "./WorkspacePrimitives";

export function CodeConversationStudio({chats,drafts,onOpen}:{chats:readonly PreviewConversation[];drafts:Record<string,string>;onOpen:(id:string|null)=>void}){
 const [query,setQuery]=useState("");
 const filtered=[...chats].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).filter(c=>[c.title,c.target?.repository,c.target?.branch,...c.messages.map(m=>m.text),drafts[c.id]].filter(Boolean).join(" ").toLowerCase().includes(query.toLowerCase()));
 return <WorkspacePage title="Conversaciones" description="Historial local temporal. No se ha sincronizado con el servidor." actions={<WorkspaceAction primary onClick={()=>onOpen(null)}>Nueva conversación</WorkspaceAction>}>
 <WorkspaceSearch value={query} onChange={setQuery} label="Buscar conversaciones y contexto"/>
 <WorkspaceSection title="Historial">
 {drafts.new&&<WorkspaceRow title="Conversación sin enviar" description={drafts.new.slice(0,120)} meta="Borrador" onSelect={()=>onOpen(null)}/>}
 {filtered.map(c=><WorkspaceRow key={c.id} title={c.title} description={[c.target?.repository,c.target?.branch,c.messages.at(-1)?.text.slice(0,100)].filter(Boolean).join(" · ")} meta={drafts[c.id]?"Borrador":new Date(c.updatedAt).toLocaleString("es-ES")} onSelect={()=>onOpen(c.id)}/>)}
 {!filtered.length&&!drafts.new&&<WorkspaceEmpty title="Sin conversaciones coincidentes"/>}
 </WorkspaceSection>
 </WorkspacePage>;
}
