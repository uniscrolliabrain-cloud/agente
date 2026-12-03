import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./observer.css";

type Origin = { threadId: string; runId: string; inputEventId: string };
type Message = { id: string; question: string; answer: string };
type Result = { answer: string; messageId: string; evidence: unknown; authority: "none" };
const apiBase = (import.meta.env.VITE_OBSERVER_API_ORIGIN || "").replace(/\/$/, "");
function endpoint(path: string) {
  if (apiBase && new URL(apiBase).protocol !== "https:") throw Error("API HTTPS requerida");
  return apiBase + "/api/observer" + path;
}
function App() {
  const [token,setToken] = useState("");
  const [origin,setOrigin] = useState<Origin>({threadId:"",runId:"",inputEventId:""});
  const [question,setQuestion] = useState("");
  const [messages,setMessages] = useState<Message[]>([]);
  const [evidence,setEvidence] = useState<unknown>(null);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [consent,setConsent] = useState(false);
  const pending = useRef<AbortController|null>(null);
  const generation = useRef(0);
  function reset() { generation.current++; pending.current?.abort(); pending.current=null; setBusy(false); setMessages([]); setEvidence(null); setError(""); setConsent(false); }
  useEffect(()=>()=>pending.current?.abort(),[]);
  async function request<T>(path:string, method:string, body?:unknown):Promise<T> {
    if (!token.trim()) throw Error("Introduce una sesión real autorizada");
    const controller=new AbortController(); pending.current=controller;
    const response=await fetch(endpoint(path),{method,headers:{Authorization:"Bearer "+token.trim(),"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal,cache:"no-store",credentials:"omit",redirect:"error"});
    if (!response.ok) throw Error("Observer: HTTP "+response.status);
    return await response.json() as T;
  }
  async function run(action:()=>Promise<void>) {
    if (pending.current || busy) return;
    const g=generation.current; setBusy(true); setError("");
    try { await action(); } catch(e) { if(g===generation.current) setError(e instanceof Error?e.message:"Consulta no disponible"); }
    finally { if(g===generation.current){pending.current=null;setBusy(false);} }
  }
  const ready=!!token.trim()&&Object.values(origin).every(v=>v.trim().length>0);
  return <main><header><span className="mark">A</span><div><small>AGNTIAPRO / OBSERVABILIDAD</small><h1>Observer</h1></div><span className="status">Solo diagnóstico</span></header>
    <div className="layout"><aside><h2>Sesión y procedencia</h2><label>Token de sesión real<input type="password" autoComplete="off" value={token} onChange={e=>{reset();setToken(e.target.value)}}/></label><p>Se conserva únicamente en memoria de esta pestaña.</p>
    {(["threadId","runId","inputEventId"] as const).map(key=><label key={key}>{key}<input value={origin[key]} maxLength={200} onChange={e=>{reset();setOrigin({...origin,[key]:e.target.value})}}/></label>)}
    <button disabled={!ready||busy} onClick={()=>void run(async()=>{const g=generation.current;const r=await request<{messages:Message[]}>("/history/"+encodeURIComponent(origin.threadId),"GET");if(g===generation.current)setMessages(r.messages)})}>Recuperar historial</button>
    <h2>Consentimiento</h2><p>Autoriza el envío al proveedor configurado durante 24 horas. El servidor determina si incluye contenido semántico.</p>
    <button disabled={!token||busy} onClick={()=>void run(async()=>{const g=generation.current;await request("/consent","PUT",{enabled:true,expiresAt:new Date(Date.now()+86400000).toISOString()});if(g===generation.current)setConsent(true)})}>Autorizar 24 horas</button>
    <button disabled={!token||busy} onClick={()=>void run(async()=>{const g=generation.current;await request("/consent","PUT",{enabled:false});if(g===generation.current)setConsent(false)})}>Revocar consentimiento</button><p>{consent?"Autorización solicitada en esta sesión":"Consentimiento no confirmado en esta sesión"}</p></aside>
    <section className="chat"><h2>Conversación diagnóstica</h2><div className="messages" aria-live="polite">{messages.length===0?<p>Selecciona un turno real para consultar su evidencia. No se generan datos de demostración.</p>:messages.map(m=><article key={m.id}><p className="question">{m.question}</p><p className="answer">{m.answer}</p></article>)}</div>
    {error&&<p role="alert">{error}</p>}<form onSubmit={e=>{e.preventDefault();void run(async()=>{const g=generation.current;const q=question.trim();const r=await request<Result>("/ask","POST",{...origin,question:q});if(g!==generation.current)return;if(r.authority!=="none")throw Error("Contrato diagnóstico inválido");setMessages(prev=>[...prev,{id:r.messageId,question:q,answer:r.answer}]);setEvidence(r.evidence);setQuestion("")})}}><textarea aria-label="Pregunta diagnóstica" maxLength={4000} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="¿Qué evidencia existe de este turno?"/><button disabled={!ready||busy||!question.trim()}>{busy?"Consultando…":"Consultar"}</button></form></section>
    <section className="evidence"><h2>Evidencia servida</h2><p>Datos registrados, no razonamiento privado del modelo.</p><pre>{evidence?JSON.stringify(evidence,null,2):"Sin evidencia seleccionada"}</pre></section></div></main>;
}
createRoot(document.getElementById("root")!).render(<App/>);
