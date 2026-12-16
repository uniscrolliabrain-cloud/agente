import { useState, type FormEvent } from "react";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceAction, WorkspaceEmpty, WorkspaceStatus } from "./WorkspacePrimitives";
import { CodeRuntimeReceipts } from "./CodeRuntimeReceipts";
import type { CodeTargetDraft } from "./CodeRepositoryStudio";

export interface ExecutionDraft { id:string; target:CodeTargetDraft; command:string; createdAt:string; state:"draft"|"cancelled" }
export interface ExecutionReceipt { requestId:string; status:"accepted"|"running"|"waiting_approval"|"succeeded"|"failed"|"cancelled"|"unknown"; observedAt:string; output:string }

export function CodeReceiptView({receipt}:{receipt:ExecutionReceipt|null}){
 if(!receipt)return <WorkspaceEmpty title="Sin recibos de ejecución" description="Solo el Runtime conectado puede confirmar una ejecución."/>;
 return <section className="acw-code-surface"><header>{receipt.requestId} · {receipt.status} · {receipt.observedAt}</header><pre>{receipt.output||"Sin salida registrada"}</pre></section>;
}
export function CodeExecutionStudio({target,connected=false}:{target:CodeTargetDraft|null;connected?:boolean}){
 const [command,setCommand]=useState("");
 const [requests,setRequests]=useState<ExecutionDraft[]>([]);
 const [selected,setSelected]=useState("");
 const current=requests.find(r=>r.id===selected);
 function prepare(e:FormEvent){
  e.preventDefault();
  if(!target||!command.trim())return;
  const draft:ExecutionDraft={id:crypto.randomUUID(),target:{...target},command:command.trim(),createdAt:new Date().toISOString(),state:"draft"};
  setRequests(prev=>[draft,...prev]);setSelected(draft.id);setCommand("");
 }
 return <WorkspacePage title="Terminal y ejecuciones" description="Preparación local de solicitudes. No ejecuta comandos ni envía tareas al Runtime.">
 <WorkspaceSection title="Terminal" description={target?target.repository+" · "+target.branch+" · "+target.expectedHead.slice(0,8):"Selecciona un contexto de repositorio para preparar una solicitud."}>
 <section className="acw-code-surface"><header>Terminal desconectada</header><pre>{current?"$ "+current.command+"\n[No ejecutado]":"Sin comandos ejecutados."}</pre>
 <form className="acw-terminal-input" onSubmit={prepare}><span>$</span><input aria-label="Comando para solicitar" maxLength={8000} value={command} onChange={e=>setCommand(e.target.value)} disabled={!target}/><button className="acw-action" type="submit" disabled={!target||!command.trim()}>Preparar solicitud</button></form></section>
 </WorkspaceSection>
 <WorkspaceSection title="Solicitudes locales">
 {requests.map(r=><WorkspaceRow key={r.id} title={r.command} description={r.target.repository+" · "+r.target.branch+" · "+r.target.expectedHead.slice(0,8)} meta={r.state==="draft"?"Borrador":"Descartada"} onSelect={()=>setSelected(r.id)}/>)}
 {!requests.length&&<WorkspaceEmpty title="Sin solicitudes"/>}
 {current&&<><WorkspaceStatus>{current.state==="draft"?"Pendiente de conexión":"Descartada localmente"}</WorkspaceStatus><p>Identificador local: {current.id}</p><div className="acw-actions"><WorkspaceAction disabled={current.state!=="draft"} onClick={()=>setRequests(prev=>prev.map(r=>r.id===current.id?{...r,state:"cancelled"}:r))}>Descartar borrador</WorkspaceAction><WorkspaceAction disabled>Enviar al Runtime</WorkspaceAction></div></>}
 </WorkspaceSection>
 <WorkspaceSection title="Recibos y resultados">{connected?<CodeRuntimeReceipts/>:<CodeReceiptView receipt={null}/>}</WorkspaceSection>
 </WorkspacePage>;
}
