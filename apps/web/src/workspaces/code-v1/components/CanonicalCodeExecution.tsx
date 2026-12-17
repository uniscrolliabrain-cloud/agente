import { useEffect, useRef, useState } from "react";
import { captureSession, subscribeToSessionChanges } from "../../../api/client";
import { listCodeWork, delegateCodeWork, decideCodeWork, type CodeWorkItem } from "../../../api/codeWork";
import { ordered, statusLabel, needsDecision } from "../../../components/code-work/model";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceAction, WorkspaceEmpty } from "./WorkspacePrimitives";

export function CanonicalCodeExecution(){
 const [items,setItems]=useState<CodeWorkItem[]>([]);
 const [enabled,setEnabled]=useState(false);
 const [status,setStatus]=useState<"loading"|"ready"|"unavailable">("loading");
 const [selected,setSelected]=useState("");
 const [prompt,setPrompt]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [revision,setRevision]=useState(0);
 const lock=useRef(false);
 const request=useRef<{prompt:string;key:string}|null>(null);
 useEffect(()=>{
  let stopped=false;let timer:ReturnType<typeof setTimeout>;
  const session=captureSession();
  const unsubscribe=subscribeToSessionChanges(()=>{stopped=true;clearTimeout(timer);setItems([]);setEnabled(false);setSelected("");setPrompt("");setNotice("");setError("");setStatus("unavailable");setBusy(false);request.current=null;});
  setStatus("loading");setEnabled(false);
  async function read(){
   if(stopped||!session.isCurrent())return;
   try{const view=await listCodeWork();if(!Array.isArray(view?.items))throw Error("Respuesta inválida");if(!stopped&&session.isCurrent()){setItems(view.items);setEnabled(view.enabled===true);setStatus("ready");}}
   catch{if(!stopped){setItems([]);setEnabled(false);setStatus("unavailable");}}
   if(!stopped)timer=setTimeout(read,5000);
  }
  void read();return()=>{stopped=true;clearTimeout(timer);unsubscribe();};
 },[revision]);
 async function submit(){
  const text=prompt.trim();if(!enabled||status!=="ready"||lock.current||!text)return;
  const session=captureSession();
  if(request.current?.prompt!==text)request.current={prompt:text,key:crypto.randomUUID()};
  lock.current=true;setBusy(true);setError("");setNotice("");
  try{const task=await delegateCodeWork(text,request.current.key);session.assertCurrent();if(!task?.id)throw Error("Sin identificador de tarea confirmado");setStatus("loading");setNotice("Encargo registrado: "+task.id+". No implica ejecución completada.");setSelected(task.id);setPrompt("");request.current=null;setRevision(n=>n+1);}
  catch{if(session.isCurrent())setError("Encargo no confirmado. Reintenta el mismo texto para conservar la clave de solicitud.");}
  finally{lock.current=false;if(session.isCurrent())setBusy(false);}
 }
 async function decide(item:CodeWorkItem,approve:boolean){
  if(lock.current||status!=="ready"||!needsDecision(item))return;
  const session=captureSession();lock.current=true;setBusy(true);setError("");
  try{await decideCodeWork(item,approve);session.assertCurrent();setStatus("loading");setItems(previous=>previous.filter(i=>i.taskId!==item.taskId));setRevision(n=>n+1);}
  catch{if(session.isCurrent())setError("Decisión no confirmada. Actualiza el estado antes de reintentar.");}
  finally{lock.current=false;if(session.isCurrent())setBusy(false);}
 }
 const current=items.find(i=>i.taskId===selected);
 return <WorkspacePage title="Terminal y ejecuciones" description="Encargos al SOP de código autorizado de esta sesión. No es una consola shell directa.">
 <WorkspaceSection title="Nuevo encargo" description="Se utiliza el checkout configurado por el servidor, no un destino Git introducido manualmente.">
 <form onSubmit={e=>{e.preventDefault();void submit();}}><label>Instrucción de trabajo<textarea value={prompt} maxLength={8000} disabled={busy} onChange={e=>setPrompt(e.target.value)}/></label>
 <button type="submit" className="acw-action acw-primary" disabled={busy||!enabled||status!=="ready"||!prompt.trim()}>Encargar al Runtime</button></form>
 {notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}
 {status==="ready"&&!enabled&&<p>No hay delegación habilitada para esta sesión.</p>}
 </WorkspaceSection>
 <WorkspaceSection title="Trabajos registrados">
 <WorkspaceAction onClick={()=>setRevision(n=>n+1)}>Actualizar</WorkspaceAction>
 {status==="loading"&&<p role="status">Consultando Runtime…</p>}
 {status==="unavailable"&&<p role="alert">Runtime no disponible. No se muestran recibos anteriores.</p>}
 {status==="ready"&&!items.length&&<WorkspaceEmpty title="Sin trabajos registrados"/>}
 {ordered(items).map(i=><WorkspaceRow key={i.taskId} title={i.title} description={i.updatedAt} meta={statusLabel(i.status)} onSelect={()=>setSelected(i.taskId)}/>)}
 {current&&<section className="acw-code-surface"><header>{current.taskId} · {statusLabel(current.status)}</header><p>{[current.engine,current.checkout,current.step].filter(Boolean).join(" · ")}</p><pre>{[...current.recent,current.outcome].filter(Boolean).join("\n")||"Sin eventos registrados"}</pre>
 {needsDecision(current)&&<div><p>{current.question||current.approval?.operation}</p><WorkspaceAction disabled={busy} onClick={()=>void decide(current,true)}>Aprobar</WorkspaceAction><WorkspaceAction disabled={busy} onClick={()=>void decide(current,false)}>Denegar</WorkspaceAction></div>}</section>}
 </WorkspaceSection>
 </WorkspacePage>;
}
