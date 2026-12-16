import { useEffect, useState } from "react";
import { listCodeWork, type CodeWorkItem } from "../../../api/codeWork";
import { statusLabel, ordered } from "../../../components/code-work/model";
import { WorkspaceEmpty, WorkspaceRow, WorkspaceAction } from "./WorkspacePrimitives";

export function CodeRuntimeReceipts(){
 const [state,setState]=useState<{status:"loading"|"ready"|"unavailable";items:CodeWorkItem[];enabled:boolean}>({status:"loading",items:[],enabled:false});
 const [selected,setSelected]=useState("");
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  let stopped=false;let timer:ReturnType<typeof setTimeout>;
  async function read(){
   try{const view=await listCodeWork();if(!stopped)setState({status:"ready",items:view.items,enabled:view.enabled});}
   catch{if(!stopped)setState({status:"unavailable",items:[],enabled:false});}
   if(!stopped)timer=setTimeout(read,5000);
  }
  void read();return()=>{stopped=true;clearTimeout(timer);};
 },[revision]);
 const current=state.items.find(i=>i.taskId===selected);
 return <>
 <WorkspaceAction onClick={()=>setRevision(n=>n+1)}>Actualizar recibos</WorkspaceAction>
 {state.status==="loading"?<p role="status">Consultando Runtime…</p>:state.status==="unavailable"?<p role="alert">No se pudo consultar el Runtime. No hay resultados verificables.</p>:<>
 {!state.enabled&&<p role="status">Delegación no habilitada para esta sesión.</p>}
 {ordered(state.items).map(item=><WorkspaceRow key={item.taskId} title={item.title} description={item.taskId+" · "+item.updatedAt} meta={statusLabel(item.status)} onSelect={()=>setSelected(item.taskId)}/>)}
 {!state.items.length&&<WorkspaceEmpty title="Sin trabajos registrados"/>}
 {current&&<section className="acw-code-surface"><header>{current.taskId} · {statusLabel(current.status)}</header><p>{[current.engine,current.checkout,current.step].filter(Boolean).join(" · ")}</p><pre>{[...current.recent,current.outcome].filter(Boolean).join("\n")||"Sin eventos registrados"}</pre>{current.approval&&<p>Decisión pendiente: {current.approval.operation}. Resuelve la solicitud desde el chat canónico.</p>}</section>}
 </>}
 </>;
}
