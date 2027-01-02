import { txt } from "../../../i18n";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, ShieldCheck, Paperclip } from "lucide-react";
export type CodeActivity={id:string;label:string;detail?:string;status:"pending"|"running"|"completed"|"failed"};
export type CodeApproval={id:string;operation:string;sessionId?:string;resource?:string;status:"pending"|"running"|"denied"|"completed"|"failed";output?:string};
export type CodeMessageData={attachments?:readonly {id:string;metadata?:{name:string;mimeType:string;size:number}}[];id:string;role:"user"|"assistant";text:string;live?:boolean;/** Lo último que está ejecutando, en El Mundo. */hace?:readonly string[];activity?:readonly CodeActivity[];approvals?:readonly CodeApproval[]};
function CodeBlock({code,language}:{code:string;language:string}){
 const [copied,setCopied]=useState(false);
 const [error,setError]=useState(false);
 return <div className="agcode-codeblock"><header><span>{language||txt("Código")}</span><button aria-label={txt("Copiar código")} onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);setError(false)}catch{setError(true)}}}>{copied?<Check size={15}/>:<Copy size={15}/>} {error?txt("No se pudo copiar"):copied?txt("Copiado"):txt("Copiar")}</button></header><pre><code>{code}</code></pre></div>;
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
 const labels={pending:txt("Pendiente de autorización"),running:txt("Ejecutando"),denied:txt("Denegado"),completed:txt("Completado"),failed:txt("Error")};
 return <section className="agcode-approval"><header className="agcode-row"><ShieldCheck size={20}/><strong>{labels[request.status]}</strong></header><p>{request.operation}</p>{request.resource&&<p className="agcode-muted">{request.resource}</p>}{request.sessionId&&<small>{txt("Sesión:")}{" "}{request.sessionId}</small>}{request.status==="pending"&&<div className="agcode-row"><button disabled={busy||!onDecision} onClick={()=>void decide(false)}>{txt("Denegar")}</button><button className="agcode-send" disabled={busy||!onDecision} onClick={()=>void decide(true)}>{txt("Autorizar una vez")}</button></div>}{error&&<p role="alert">{txt("No se pudo confirmar la decisión.")}</p>}{request.output&&<details><summary>{txt("Resultado")}</summary><pre>{request.output}</pre></details>}</section>;
}
function AssistantText({text,live}:{text:string;live:boolean}){
 const animate=useRef(live);
 if(live)animate.current=true;
 const [shown,setShown]=useState(animate.current?"":text);
 useEffect(()=>{
  if(!animate.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches||!text.startsWith(shown)){
   setShown(text);
   return;
  }
  if(shown===text)return;
  const timer=window.setTimeout(()=>{
   const remaining=Array.from(text.slice(shown.length));
   setShown(shown+remaining.slice(0,Math.max(3,Math.ceil(remaining.length/5))).join(""));
  },22);
  return ()=>window.clearTimeout(timer);
 },[text,shown,live]);
 return <MessageMarkdown text={shown}/>;
}
const NOTICE=(txt("[Aviso del terminal]") + " ");
export function CodeMessage({message,onDecision}:{message:CodeMessageData;onDecision?:(id:string,approve:boolean)=>Promise<void>}){
 // Lo escribe el Computer cuando Claude acaba o pregunta, no el fundador.
 if(message.role==="user"&&message.text.startsWith(NOTICE))return <p className="agcode-notice">{message.text.slice(NOTICE.length).split("\n")[0]}</p>;
 return <article className={message.role==="user"?"agcode-message":"agcode-assistant"} data-live={message.live||undefined}>{message.role==="user"?message.text:<AssistantText text={message.text} live={!!message.live}/>}
 {message.hace&&<pre className="jj-hace" aria-label={txt("Lo que está haciendo")}>{message.hace.map(linea=>"$ "+linea).join("\n")}</pre>}
 {message.attachments?.map(a=><div key={a.id} className="agcode-row agcode-attachment"><Paperclip size={15}/><span title={a.metadata?.mimeType}>{a.metadata?.name??((txt("Archivo adjunto ·") + " ")+a.id)}{a.metadata&&" · "+Math.ceil(a.metadata.size/1024)+" KB"}</span></div>)}
 {message.approvals?.map(a=><ApprovalCard key={a.id} request={a} {...(onDecision?{onDecision}:{})}/>)}</article>;
}
