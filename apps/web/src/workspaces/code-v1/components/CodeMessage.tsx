import { useState } from "react";
import { Check, Copy, ChevronDown, ShieldCheck, Activity } from "lucide-react";
export type CodeActivity={id:string;label:string;detail?:string;status:"pending"|"running"|"completed"|"failed"};
export type CodeApproval={id:string;operation:string;sessionId?:string;resource?:string;status:"pending"|"running"|"denied"|"completed"|"failed";output?:string};
export type CodeMessageData={id:string;role:"user"|"assistant";text:string;activity?:readonly CodeActivity[];approvals?:readonly CodeApproval[]};
function CodeBlock({code,language}:{code:string;language:string}){
 const [copied,setCopied]=useState(false);
 const [error,setError]=useState(false);
 return <div className="agcode-codeblock"><header><span>{language||"Código"}</span><button aria-label="Copiar código" onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);setError(false)}catch{setError(true)}}}>{copied?<Check size={15}/>:<Copy size={15}/>} {error?"No se pudo copiar":copied?"Copiado":"Copiar"}</button></header><pre><code>{code}</code></pre></div>;
}
function InlineText({text}:{text:string}){
 return <>{text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part,i)=>part.startsWith("**")&&part.endsWith("**")?<strong key={i}>{part.slice(2,-2)}</strong>:part.startsWith("`")&&part.endsWith("`")?<code key={i}>{part.slice(1,-1)}</code>:part)}</>;
}
function MessageMarkdown({text}:{text:string}){
 const chunks=text.split(/^```([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm);
 return <>{chunks.map((part,i)=>i%3===1?null:i%3===2?<CodeBlock key={i} code={part} language={chunks[i-1]??""}/>:<div key={i}>{part.split("\n").map((line,j)=>{const h=/^(#{1,3})\s+(.*)$/.exec(line);return h?<div className="agcode-md-heading" key={j}><InlineText text={h[2]??""}/></div>:<div className="agcode-md-line" key={j}><InlineText text={line.replace(/^[-*] /,"• ")}/></div>})}</div>)}</>;
}
export function ApprovalCard({request,onDecision}:{request:CodeApproval;onDecision?:(id:string,approve:boolean)=>Promise<void>}){
 const [busy,setBusy]=useState(false);const [error,setError]=useState(false);
 async function decide(approve:boolean){if(!onDecision||busy||request.status!=="pending")return;setBusy(true);setError(false);try{await onDecision(request.id,approve)}catch{setError(true)}finally{setBusy(false)}}
 const labels={pending:"Pendiente de autorización",running:"Ejecutando",denied:"Denegado",completed:"Completado",failed:"Error"};
 return <section className="agcode-approval"><header className="agcode-row"><ShieldCheck size={20}/><strong>{labels[request.status]}</strong></header><p>{request.operation}</p>{request.resource&&<p className="agcode-muted">{request.resource}</p>}{request.sessionId&&<small>Sesión: {request.sessionId}</small>}{request.status==="pending"&&<div className="agcode-row"><button disabled={busy||!onDecision} onClick={()=>void decide(false)}>Denegar</button><button className="agcode-send" disabled={busy||!onDecision} onClick={()=>void decide(true)}>Autorizar una vez</button></div>}{error&&<p role="alert">No se pudo confirmar la decisión.</p>}{request.output&&<details><summary>Resultado</summary><pre>{request.output}</pre></details>}</section>;
}
export function CodeMessage({message,onDecision}:{message:CodeMessageData;onDecision?:(id:string,approve:boolean)=>Promise<void>}){
 return <article className={message.role==="user"?"agcode-message":"agcode-assistant"}>{message.role==="user"?message.text:<MessageMarkdown text={message.text}/>}
 {!!message.activity?.length&&<details className="agcode-activity"><summary><Activity size={16}/> Actividad del coder · {message.activity.length}<ChevronDown size={16}/></summary>{message.activity.map(a=><div key={a.id} className="agcode-activity-row"><strong>{a.label}</strong><small>{a.status}</small>{a.detail&&<pre>{a.detail}</pre>}</div>)}</details>}
 {message.approvals?.map(a=><ApprovalCard key={a.id} request={a} {...(onDecision?{onDecision}:{})}/>)}</article>;
}
