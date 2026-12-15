import {useRef,useState,useEffect} from "react";
import {apiFetch,ApiError,captureSession} from "../../api/client";
import type {PortfolioProject} from "./live-portfolio-model";
export type ConfirmedMethodRef={methodId:string;purpose:string;revision:number;documentId:string;sourceRevision:number;blockId:string;sourceDigest:string};
type Receipt={id:string;projectId:string;authorActorId:string;source:"human_reported";recordedAt:string;method:ConfirmedMethodRef;result?:string};
type Response={tenantId:string;receipt:Receipt};
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const validMethod=(m:ConfirmedMethodRef)=>!!m&&[m.methodId,m.purpose,m.documentId,m.blockId].every(v=>typeof v==="string"&&v.length>0&&v.length<=200)&&[m.revision,m.sourceRevision].every(v=>Number.isSafeInteger(v)&&v>0)&&/^[a-f0-9]{64}$/.test(m.sourceDigest);
const sameMethod=(a:ConfirmedMethodRef,b:ConfirmedMethodRef)=>a.methodId===b.methodId&&a.purpose===b.purpose&&a.revision===b.revision&&a.documentId===b.documentId&&a.sourceRevision===b.sourceRevision&&a.blockId===b.blockId&&a.sourceDigest===b.sourceDigest;
export default function ManualProjectWork({project,session,method}:{project:PortfolioProject;session:ReturnType<typeof captureSession>;method?:ConfirmedMethodRef}){
 const [result,setResult]=useState(""),[lookup,setLookup]=useState(""),[receipt,setReceipt]=useState<Receipt|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[pendingId,setPendingId]=useState("");
 const active=useRef(false),mounted=useRef(true);
 const pending=useRef<{requestId:string;expectedUpdatedAt:string;method:ConfirmedMethodRef;result:string}|null>(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 const base="/api/portfolio/projects/"+encodeURIComponent(project.id)+"/manual-results";
 function verify(raw:Response,id:string,expected?:ConfirmedMethodRef){
  session.assertCurrent();
  const row=raw?.receipt;
  if(raw?.tenantId!==session.session?.tenantId||!row||row.id!==id||row.projectId!==project.id||row.source!=="human_reported"||typeof row.authorActorId!=="string"||!row.authorActorId||typeof row.recordedAt!=="string"||!validMethod(row.method)||(expected&&!sameMethod(row.method,expected)))throw Error("Recibo no verificable");
  return row;
 }
 async function submit(){
  if(active.current||!session.isCurrent()||!method||!validMethod(method)||!result.trim())return;
  active.current=true;setBusy(true);setError("");setReceipt(null);
  const input=pending.current??{requestId:crypto.randomUUID(),expectedUpdatedAt:project.updatedAt,method:{...method},result:result.trim()};
  pending.current=input;setPendingId(input.requestId);
  try{
   const row=verify(await apiFetch<Response>(base,{method:"POST",body:input}),input.requestId,input.method);
   if(mounted.current&&session.isCurrent()){setReceipt(row);setLookup(row.id);setResult("");pending.current=null;setPendingId("");}
  }catch(e){if(mounted.current&&session.isCurrent())setError(e instanceof ApiError&&e.status===403?"No tienes permiso para registrar este resultado.":e instanceof ApiError&&e.status===409?"La revisión o referencia cambió. No repitas con otro identificador.":"Registro no confirmado. Conserva la referencia y consulta antes de repetir.");}
  finally{active.current=false;if(mounted.current&&session.isCurrent())setBusy(false);}
 }
 async function read(){
  if(active.current||!session.isCurrent()||!uuid.test(lookup))return;
  active.current=true;setBusy(true);setError("");setReceipt(null);
  try{const row=verify(await apiFetch<Response>(base+"/"+lookup.toLowerCase()),lookup.toLowerCase());if(mounted.current&&session.isCurrent()){setReceipt(row);if(pending.current?.requestId===row.id&&sameMethod(pending.current.method,row.method)&&row.result===pending.current.result){pending.current=null;setPendingId("");setResult("");}}}
  catch{if(mounted.current&&session.isCurrent())setError("No se pudo recuperar el resultado autorizado.")}
  finally{active.current=false;if(mounted.current&&session.isCurrent())setBusy(false);}
 }
 if(!session.isCurrent())return null;
 return <section><h3>Trabajo realizado por una persona</h3><p>Registro declarativo; no ejecuta tareas ni confirma efectos de conectores.</p>
 {method&&validMethod(method)?<><p>Método: {method.methodId} · revisión {method.revision} · documento {method.documentId} v{method.sourceRevision}</p><label>Resultado manual<textarea maxLength={10000} value={result} disabled={busy||!!pendingId} onChange={e=>setResult(e.target.value)}/></label><button disabled={busy||!result.trim()} onClick={()=>void submit()}>{pendingId?"Reintentar misma solicitud":"Registrar resultado humano"}</button></>:<p>Selecciona un método confirmado desde el documento. La conexión de selección está pendiente.</p>}
 {pendingId&&<p>Referencia pendiente: {pendingId}</p>}
 <label>Referencia de resultado<input value={lookup} onChange={e=>setLookup(e.target.value)}/></label><button disabled={busy||!uuid.test(lookup)} onClick={()=>void read()}>Consultar resultado</button>
 {busy&&<p role="status">Comprobando registro…</p>}{error&&<p role="alert">{error}</p>}
 {receipt&&<article><p>Declarado por: {receipt.authorActorId} · {receipt.recordedAt}</p><p>Referencia: {receipt.id}</p><p>Método: {receipt.method.methodId} v{receipt.method.revision} · {receipt.method.documentId} v{receipt.method.sourceRevision}</p>{receipt.result!==undefined&&<p style={{whiteSpace:"pre-wrap"}}>{receipt.result}</p>}</article>}</section>;
}
