import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import {useAuth} from "../hooks/useAuth";
import {captureSession,getSessionRevision,isDemoSession,subscribeToSessionChanges} from "../api/client";
import {askObserver,readDossier,readObserverHistory,setObserverConsent,type DossierResult,type ObserverOrigin,type ObserverPurpose} from "../api/observer";
import "./observer.css";

const emptyOrigin={threadId:"",runId:"",inputEventId:""};
type Message={id:string;question:string;answer:string};
const stages=["human","fast","slow","kernel","business","representation"] as const;
const stageLabels={human:"Humano",fast:"Fast",slow:"Slow",kernel:"Kernel",business:"Runtime",representation:"Representación"};
const classifications={recorded:"Registro",derived:"Derivación",missing:"Falta de evidencia"};
function ObserverSession(){
  const [origin,setOrigin]=useState<ObserverOrigin>(emptyOrigin),[purpose,setPurpose]=useState<ObserverPurpose>("observer");
  const [question,setQuestion]=useState(""),[messages,setMessages]=useState<Message[]>([]),[result,setResult]=useState<DossierResult|null>(null);
  const [error,setError]=useState(""),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [grant,setGrant]=useState<{expiresAt:string;purpose:ObserverPurpose}|null>(null);
  const pending=useRef<AbortController|null>(null),generation=useRef(0);
  const clear=()=>{
    generation.current++;pending.current?.abort();pending.current=null;setBusy(false);setMessages([]);setResult(null);setError("");setNotice("");setGrant(null);setQuestion("");
  };
  useEffect(()=>{
    const off=subscribeToSessionChanges(()=>{generation.current++;pending.current?.abort();pending.current=null;});
    return ()=>{off();generation.current++;pending.current?.abort();pending.current=null;};
  },[]);
  const ready=Object.values(origin).every(v=>v.trim()===v&&v.length>0&&v.length<=200);
  async function run<T>(operation:(signal:AbortSignal)=>Promise<T>,apply:(value:T)=>void){
    if(pending.current||!ready)return;
    const session=captureSession(),g=++generation.current,controller=new AbortController();
    pending.current=controller;setBusy(true);setError("");setNotice("");
    const current=()=>g===generation.current&&session.isCurrent()&&!controller.signal.aborted;
    try{const response=await operation(controller.signal);if(current())apply(response);}
    catch(e){if(current()){setResult(null);setMessages([]);setGrant(null);setError(e instanceof Error?e.message:"Consulta no disponible");}}
    finally{if(g===generation.current){pending.current=null;setBusy(false);}}
  }
  const cancel=()=>{
    generation.current++;pending.current?.abort();pending.current=null;setBusy(false);
    setResult(null);setMessages([]);setGrant(null);setNotice("Consulta cancelada. Si se solicitó consentimiento, su estado puede haber cambiado; revoca explícitamente para desactivarlo.");
  };
  return <main className="observer-root"><header><span className="mark">A</span><div><small>AGNTIAPRO / OBSERVABILIDAD</small><h1>Observer</h1></div><span className="status">Solo diagnóstico</span><a href="/?acceso=1">Volver</a></header>
    <div className="layout"><aside><h2>Sesión y procedencia</h2><p>Empresa: {captureSession().session?.tenantId}. Sesión autenticada de AgntiaPro.</p>
    {(["threadId","runId","inputEventId"] as const).map(key=><label key={key}>{key}<input value={origin[key]} maxLength={200} onChange={e=>{clear();setOrigin({...origin,[key]:e.target.value})}}/></label>)}
    <button disabled={!ready||busy} onClick={()=>void run(s=>readDossier(origin,s),r=>{setResult(r);setNotice("Expediente local, sin inferencia externa.");})}>Consultar expediente local</button>
    <button disabled={!ready||busy} onClick={()=>void run(s=>readObserverHistory(origin,purpose,s),r=>{setMessages(r.messages);setResult(null);setNotice(r.truncated?"Historial parcial o filtrado.":"Historial del turno.");})}>Recuperar historial</button>
    <h2>Consentimiento</h2><label>Contenido autorizado<select value={purpose} disabled={busy} onChange={e=>{clear();setPurpose(e.target.value as ObserverPurpose)}}><option value="observer">Metadatos y pregunta</option><option value="observer-semantic">Incluye texto de conversación</option></select></label>
    <p>Envío a Google Gemini para este turno durante 24 horas. El servidor exige owner/admin y el modo habilitado. No incluyas secretos en la pregunta.</p>
    <button disabled={!ready||busy} onClick={()=>void run(s=>setObserverConsent(origin,purpose,true,s),r=>{setGrant({expiresAt:r.expiresAt,purpose:r.purpose});setMessages([]);setResult(null);})}>Autorizar este turno</button>
    <button disabled={!ready||busy} onClick={()=>void run(s=>setObserverConsent(origin,purpose,false,s),()=>{setGrant(null);setMessages([]);setResult(null);setNotice("Consentimiento revocado. No retira envíos anteriores.");})}>Revocar consentimiento</button>
    <p>{grant?"Autorización registrada hasta "+new Date(grant.expiresAt).toLocaleString():"Consentimiento no confirmado en esta sesión"}</p></aside>
    <section className="chat"><h2>Conversación diagnóstica</h2><div className="messages" aria-live="polite">{messages.length===0?<p>Consulta primero la evidencia local. La inferencia externa requiere consentimiento.</p>:messages.map(m=><article key={m.id}><p className="question">{m.question}</p><small>Interpretación del modelo · no verificada</small><p className="answer">{m.answer}</p></article>)}</div>
    {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
    <form onSubmit={e=>{e.preventDefault();const q=question.trim();if(!q||!grant||Date.parse(grant.expiresAt)<=Date.now())return;
      setMessages([]);setResult(null);void run(s=>askObserver(origin,purpose,q,s),r=>{setMessages([{id:r.messageId,question:q,answer:r.answer}]);setResult(r);setQuestion("");});}}>
    <textarea aria-label="Pregunta diagnóstica" disabled={busy} maxLength={4000} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="¿Qué evidencia existe de este turno?"/>
    <button disabled={!ready||busy||!question.trim()||!grant||Date.parse(grant.expiresAt)<=Date.now()}>{busy?"Consultando…":"Consultar Gemini"}</button></form>
    {busy&&<button onClick={cancel}>Cancelar consulta</button>}</section>
    <section className="evidence"><h2>Evidencia servida</h2><p>Cobertura parcial. Sin autoridad operativa. Una selección no prueba render ni ejecución.</p>
    {result? <><p>Huella del expediente: <code>{result.dossier.sourceDigest}</code></p>{stages.map(stage=><div key={stage}><h3>{stageLabels[stage]}</h3>
      {[...result.dossier.statements,...result.dossier.gaps].filter(e=>e.stage===stage).map((e,i)=><div key={e.code+":"+i}><small>{classifications[e.classification]}</small><p>{e.code.replaceAll("_"," ")}{e.refs.length>0&&<code> · {e.refs.join(" · ")}</code>}</p></div>)}</div>)}
      <details><summary>Metadatos de origen</summary><pre>{JSON.stringify({...result.evidence as object,conversation:undefined},null,2)}</pre></details></>:<p>Sin evidencia seleccionada</p>}</section></div></main>;
}
export default function ObserverApp(){
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  const auth=useAuth();
  if(auth.booting)return <p>Verificando sesión…</p>;
  if(!auth.isAuthenticated||isDemoSession()||!captureSession().session?.tenantId)return <main className="observer-root"><h1>Observer</h1><p>Se necesita una sesión real autorizada.</p><a href="/?acceso=1">Acceder a AgntiaPro</a></main>;
  return <ObserverSession key={revision}/>;
}
