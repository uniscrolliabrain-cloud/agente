import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, Square, Paperclip, X, LoaderCircle, Check, Plus, Mic, Server, SquareTerminal, Clapperboard, Shapes } from "lucide-react";
import { useAttachments, type AttachmentItem } from "../../../shared/attachments/useAttachments";
import type { ChatAttachment } from "../../../types/api";
import { txt } from "../../../i18n";
const unavailableUpload = async (_file: File): Promise<ChatAttachment> => { throw new Error(txt("Adjuntos no habilitados")); };
export type CodeEngine="codex";
export type CodeModel={id:string;label:string;provider:"openrouter";engines:readonly CodeEngine[];configured:boolean;/** Ve fotos. */ve?:boolean;/** Dólares por millón: lo que lee y lo que escribe. */entra?:number;sale?:number};
const engines=["codex"] as const;
export const previewModels:readonly CodeModel[]=[
{id:"amazon/ergo-1.0",label:txt("Amazon Ergo"),provider:"openrouter",engines,configured:false},
{id:"qwen/qwen3-coder-next",label:txt("Qwen Coder Next"),provider:"openrouter",engines,configured:false},
{id:"deepseek/deepseek-v4.1-flash-1214",label:txt("DeepSeek 4.1 Flash · ve fotos"),provider:"openrouter",engines,configured:false},
{id:"deepseek/deepseek-v3.2",label:txt("DeepSeek V3.2"),provider:"openrouter",engines,configured:false},
{id:"openai/gpt-6-luna",label:txt("GPT Luna"),provider:"openrouter",engines,configured:false},
{id:"openai/gpt-6.2-sol",label:txt("GPT Sol"),provider:"openrouter",engines,configured:false},
{id:"agntia/ethical-hacker",label:txt("Ethical Hacker"),provider:"openrouter",engines,configured:false}];
/** Un espacio aparte: sus chats van en su propia lista. */
export const ETHICAL_HACKER="agntia/ethical-hacker";
export type CodeRunState="idle"|"running"|"continuing"|"approval"|"error";
export type CodeSelection={model:string;engine:CodeEngine};
function AttachmentChip({item,remove,busy}:{item:AttachmentItem;remove:()=>void;busy:boolean}){
 const [preview,setPreview]=useState<string|null>(null);
 useEffect(()=>{
  setPreview(null);
  if(!["image/png","image/jpeg","image/webp","image/gif"].includes(item.file.type))return;
  const url=URL.createObjectURL(item.file);setPreview(url);
  return ()=>URL.revokeObjectURL(url);
 },[item.file]);
 return <div className="agcode-row agcode-attachment" role="status">
  {preview&&<img src={preview} alt={txt("Vista previa del adjunto")} width={48} height={48} style={{objectFit:"cover",borderRadius:8}}/>}
  {item.kind==="uploading"?<LoaderCircle size={16}/>:item.kind==="ready"?<Check size={16}/>:<X size={16}/>}
  <span className="agcode-grow">{item.file.name}{item.kind==="error"?" · "+item.message:""}</span>
  <button type="button" className="agcode-icon" disabled={busy} onClick={remove} aria-label={(txt("Quitar") + " ")+item.file.name}><X size={16}/></button>
 </div>;
}
export function CodeComposer({draft,onDraft,state,canSend,canStop,onSend,onStop,upload,multipleAttachments=false,attachmentsExecutable=true,onTerminal,onServer,onVideo,onEstudio,voice,soloJuegos=false}:{
 draft:string;onDraft:(value:string)=>void;state:CodeRunState;canSend:boolean;canStop:boolean;onSend:(attachments:readonly ChatAttachment[])=>void;onStop:()=>void;upload?:(file:File)=>Promise<ChatAttachment>;multipleAttachments?:boolean;attachmentsExecutable?:boolean;
 onTerminal?:()=>void;onServer?:()=>void;onVideo?:()=>void;onEstudio?:()=>void;voice?:{on:boolean;toggle:()=>void};/** En El Mundo solo se escribe: los paneles tienen sus botones arriba. */soloJuegos?:boolean;
}){
 const [menu,setMenu]=useState(false);
 const plus=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!menu)return;
  const outside=(event:Event)=>{if(!plus.current?.contains(event.target as Node))setMenu(false);};
  const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")setMenu(false);};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
  return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
 },[menu]);
 const field=useRef<HTMLTextAreaElement>(null);
 const fileRef=useRef<HTMLInputElement>(null);
 const {items,add,remove,blocked,ready}=useAttachments(upload??unavailableUpload);
 const [attachmentError,setAttachmentError]=useState("");
 const limit=multipleAttachments?5:1;
 function pickFiles(files:File[]){
  if(items.length+files.length>limit){setAttachmentError((txt("Máximo de") + " ")+limit+(" " + txt("archivo por mensaje")));return;}
  setAttachmentError("");
  void add(files).catch(error=>setAttachmentError(error instanceof Error?error.message:txt("Error al adjuntar")));
 }
 const busy=state==="running"||state==="continuing"||state==="approval";
 useLayoutEffect(()=>{
  const textarea=field.current;
  if(!textarea)return;
  textarea.style.height="0px";
  textarea.style.height=Math.min(textarea.scrollHeight,120)+"px";
 },[draft]);
 function send(){
  if(!busy&&canSend&&!blocked&&items.length<=limit&&(draft.trim()||ready.length)&&(!items.length||!!upload&&attachmentsExecutable))onSend(ready);
 }
 return <div className="agcode-composer-wrap" onDragOver={event=>{if(upload&&!busy&&event.dataTransfer.types.includes("Files"))event.preventDefault();}} onDrop={event=>{
  if(!event.dataTransfer.files.length)return;
  event.preventDefault();
  if(upload&&!busy)pickFiles(Array.from(event.dataTransfer.files));
 }}> 
  {items.map(item=><AttachmentChip key={item.key} item={item} busy={busy} remove={()=>{remove(item.key);setAttachmentError("");}}/>)}
  {items.length>0&&!attachmentsExecutable&&<div role="status" className="agcode-attachment">{txt("Archivo seleccionado. El envío de adjuntos todavía no está habilitado en el servidor.")}</div>}
  {attachmentError&&<div role="alert" className="agcode-attachment">{attachmentError}</div>}
  <form className="agcode-composer" data-busy={busy} onSubmit={event=>{event.preventDefault();send()}}>
  <input ref={fileRef} type="file" multiple={multipleAttachments} hidden onChange={event=>{const files=Array.from(event.target.files??[]);event.target.value="";if(files.length&&upload&&!busy)pickFiles(files);}}/>
  {!soloJuegos&&<div ref={plus}>
   <button type="button" className="agcode-icon" aria-label={txt("Añadir")} aria-haspopup="menu" aria-expanded={menu} onClick={()=>setMenu(value=>!value)}><Plus size={21}/></button>
   {menu&&<div className="agcode-plus-menu" role="menu">
    <button type="button" role="menuitem" disabled={!upload||busy||items.length>=limit} onClick={()=>{setMenu(false);fileRef.current?.click();}}><Paperclip size={19}/>{" "}{txt("Archivos")}</button>
    <button type="button" role="menuitem" disabled={!onTerminal} onClick={()=>{setMenu(false);onTerminal?.();}}><SquareTerminal size={19}/><span>{txt("Terminal")}{!onTerminal&&<small>{txt("Aún sin activar")}</small>}</span></button>
    {onServer&&<button type="button" role="menuitem" onClick={()=>{setMenu(false);onServer();}}><Server size={19}/>{" "}{txt("Servidor")}</button>}
    {onVideo&&<button type="button" role="menuitem" onClick={()=>{setMenu(false);onVideo();}}><Clapperboard size={19}/>{" "}{txt("Vídeo")}</button>}
    {onEstudio&&<button type="button" role="menuitem" onClick={()=>{setMenu(false);onEstudio();}}><Shapes size={19}/>{" "}{txt("Estudio")}</button>}
   </div>}
  </div>}
  <textarea ref={field} rows={1} maxLength={32000} aria-label={txt("Instrucción")} placeholder={soloJuegos?txt("¿Qué hacemos en tu juego?",undefined,"juego"):txt("Escribe un mensaje…")}
   onPaste={event=>{
    const files=Array.from(event.clipboardData.files);
    if(upload&&!busy&&files.length){event.preventDefault();pickFiles(files);}
   }}
   value={draft} disabled={busy&& !canStop} onChange={event=>onDraft(event.target.value)} onKeyDown={event=>{
    if(event.key==="Enter"&&!event.shiftKey&&!event.nativeEvent.isComposing){
     event.preventDefault();
     send();
    }
   }}/>
  {voice&&<button type="button" className="agcode-icon agcode-mic" data-on={voice.on||undefined} aria-pressed={voice.on} aria-label={voice.on?txt("Dejar de escuchar"):txt("Hablar sin manos")} onMouseDown={event=>event.preventDefault()} onClick={voice.toggle}><Mic size={20}/></button>}
  {busy?<button type="button" className="agcode-icon agcode-send" disabled={!canStop}
   aria-label={state==="continuing"?txt("Detener continuación automática"):txt("Cancelar ejecución")} onClick={onStop}>
   <Square size={15} fill="currentColor"/>
  </button>:<button type="submit" className="agcode-icon agcode-send" disabled={!canSend||blocked||items.length>limit||(!draft.trim()&&!ready.length)||(items.length>0&&(!upload||!attachmentsExecutable))} aria-label={txt("Enviar instrucción")}>
   <ArrowUp size={21} strokeWidth={2.2}/>
  </button>}
 </form></div>;
}
