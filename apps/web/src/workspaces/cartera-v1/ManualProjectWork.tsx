import {useRef,useState,useEffect} from "react";
import {apiFetch,ApiError,captureSession} from "../../api/client";
import {companyCategories} from "../../../../../packages/domain/src/company-exercises";
import type {PortfolioProject} from "./live-portfolio-model";
export type ConfirmedMethodRef={methodId:string;purpose:string;revision:number;documentId:string;sourceRevision:number;blockId:string;sourceDigest:string};
type Receipt={id:string;projectId:string;authorActorId:string;source:"human_reported";recordedAt:string;method:ConfirmedMethodRef;result?:string};
type Response={tenantId:string;receipt:Receipt};
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const validMethod=(m:ConfirmedMethodRef)=>!!m&&[m.methodId,m.purpose,m.documentId,m.blockId].every(v=>typeof v==="string"&&v.length>0&&v.length<=200)&&[m.revision,m.sourceRevision].every(v=>Number.isSafeInteger(v)&&v>0)&&/^[a-f0-9]{64}$/.test(m.sourceDigest);
const sameMethod=(a:ConfirmedMethodRef,b:ConfirmedMethodRef)=>a.methodId===b.methodId&&a.purpose===b.purpose&&a.revision===b.revision&&a.documentId===b.documentId&&a.sourceRevision===b.sourceRevision&&a.blockId===b.blockId&&a.sourceDigest===b.sourceDigest;
const exerciseName=(id:string)=>{for(const c of companyCategories)for(const e of c.exercises)if(e.id===id)return c.label+" · "+e.title;return id;};
export default function ManualProjectWork({project,session,method:preselected}:{project:PortfolioProject;session:ReturnType<typeof captureSession>;method?:ConfirmedMethodRef}){
 const [result,setResult]=useState(""),[lookup,setLookup]=useState(""),[receipt,setReceipt]=useState<Receipt|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[pendingId,setPendingId]=useState("");
 const active=useRef(false),mounted=useRef(true);
 // Methods you confirmed in Mi Empresa and that still stand; the server checks the choice again.
 const [methods,setMethods]=useState<ConfirmedMethodRef[]|null>(null),[chosen,setChosen]=useState(""),[history,setHistory]=useState<Receipt[]>([]);
 const method=preselected??methods?.find(m=>m.methodId===chosen);
 async function refresh(){
  const [m,r]=await Promise.all([apiFetch<{tenantId:string;methods:ConfirmedMethodRef[]}>("/api/portfolio/methods"),apiFetch<{tenantId:string;results:Receipt[]}>(base)]);
  if(!mounted.current||!session.isCurrent())return;
  if(m.tenantId!==session.session?.tenantId||r.tenantId!==session.session?.tenantId)throw Error("Respuesta de otra empresa");
  setMethods(m.methods.filter(validMethod));setHistory(r.results.filter(x=>x.projectId===project.id&&x.source==="human_reported"));
 }
 useEffect(()=>{void refresh().catch(()=>{if(mounted.current&&session.isCurrent()){setMethods([]);setError("No se pudieron consultar tus métodos y registros.");}});},[project.id,session]);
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
   if(mounted.current&&session.isCurrent()){setReceipt(row);setLookup(row.id);setResult("");pending.current=null;setPendingId("");void refresh().catch(()=>undefined);}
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
 {!preselected&&methods&&methods.length>0&&<label>Método que seguiste <select value={chosen} disabled={busy||!!pendingId} onChange={e=>setChosen(e.target.value)}><option value="">Elige uno</option>{methods.map(m=><option key={m.methodId} value={m.methodId}>{exerciseName(m.documentId)} · v{m.revision}</option>)}</select></label>}
 {method&&validMethod(method)?<><p>Método: {exerciseName(method.documentId)} · revisión {method.revision}</p><label>Resultado manual<textarea maxLength={10000} value={result} disabled={busy||!!pendingId} onChange={e=>setResult(e.target.value)}/></label><button disabled={busy||!result.trim()} onClick={()=>void submit()}>{pendingId?"Reintentar misma solicitud":"Registrar resultado humano"}</button></>:methods&&!methods.length?<p>Confirma antes un método en Mi Empresa para poder registrar qué hiciste con él.</p>:null}
 {history.length>0&&<ul>{history.map(h=><li key={h.id}><b>{new Date(h.recordedAt).toLocaleString("es-ES")}</b> · {exerciseName(h.method.documentId)} v{h.method.revision}<p style={{whiteSpace:"pre-wrap"}}>{h.result}</p></li>)}</ul>}
 {pendingId&&<p>Referencia pendiente: {pendingId}</p>}
 <label>Referencia de resultado<input value={lookup} onChange={e=>setLookup(e.target.value)}/></label><button disabled={busy||!uuid.test(lookup)} onClick={()=>void read()}>Consultar resultado</button>
 {busy&&<p role="status">Comprobando registro…</p>}{error&&<p role="alert">{error}</p>}
 {receipt&&<article><p>Declarado por: {receipt.authorActorId} · {receipt.recordedAt}</p><p>Referencia: {receipt.id}</p><p>Método: {receipt.method.methodId} v{receipt.method.revision} · {receipt.method.documentId} v{receipt.method.sourceRevision}</p>{receipt.result!==undefined&&<p style={{whiteSpace:"pre-wrap"}}>{receipt.result}</p>}</article>}</section>;
}
