import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, Square, Paperclip, X, LoaderCircle, Check } from "lucide-react";
import { useAttachment } from "../../../shared/attachments/useAttachment";
import type { ChatAttachment } from "../../../types/api";
const unavailableUpload = async (_file: File): Promise<ChatAttachment> => { throw new Error("Adjuntos no habilitados"); };
export type CodeEngine="openhands"|"opencode"|"pi";
export type CodeModel={id:string;label:string;provider:"muse"|"openrouter";engines:readonly CodeEngine[];configured:boolean};
const engines=["openhands","opencode","pi"] as const;
export const previewModels:readonly CodeModel[]=[
{id:"muse-spark-1.3-contributor",label:"Muse Contributor",provider:"muse",engines:["openhands"],configured:false},
{id:"amazon/ergo-1.0",label:"Amazon Ergo",provider:"openrouter",engines,configured:false},
{id:"qwen/qwen3-coder-next",label:"Qwen Coder Next",provider:"openrouter",engines,configured:false},
{id:"deepseek/deepseek-v3.2",label:"DeepSeek V3.2",provider:"openrouter",engines,configured:false},
{id:"openai/gpt-6-luna",label:"GPT Luna",provider:"openrouter",engines,configured:false},
{id:"openai/gpt-6.2-sol",label:"GPT Sol",provider:"openrouter",engines,configured:false}];
export type CodeRunState="idle"|"running"|"continuing"|"approval"|"error";
export type CodeSelection={model:string;engine:CodeEngine};
export function CodeModelSelect({models,selection,onSelection,connected,disabled}:{models:readonly CodeModel[];selection:CodeSelection;onSelection:(value:CodeSelection)=>void;connected:boolean;disabled:boolean}) {
 return <select aria-label="Modelo" value={selection.model} disabled={disabled} onChange={event=>{
  const model=models.find(item=>item.id===event.target.value);
  if(!model?.engines.length)return;
  const [firstEngine]=model.engines;
  onSelection({model:model.id,engine:model.engines.includes(selection.engine)?selection.engine:firstEngine!});
 }}>{models.map(model=><option key={model.id} value={model.id} disabled={connected&&(!model.configured||!model.engines.length)}>{model.label}</option>)}</select>;
}
export function CodeComposer({draft,onDraft,state,canSend,canStop,onSend,onStop,upload}:{
 draft:string;onDraft:(value:string)=>void;state:CodeRunState;canSend:boolean;canStop:boolean;onSend:(attachment?:ChatAttachment)=>void;onStop:()=>void;upload?:(file:File)=>Promise<ChatAttachment>;
}){
 const field=useRef<HTMLTextAreaElement>(null);
 const fileRef=useRef<HTMLInputElement>(null);
 const {attach,clear,pickFile,blocked}=useAttachment(upload??unavailableUpload);
 const [preview,setPreview]=useState<string|null>(null);
 const imageFile=attach?.file;
 useEffect(()=>{
  setPreview(null);
  if(!imageFile||!["image/png","image/jpeg","image/webp","image/gif"].includes(imageFile.type))return;
  const url=URL.createObjectURL(imageFile);
  setPreview(url);
  return ()=>URL.revokeObjectURL(url);
 },[imageFile]);
 const busy=state==="running"||state==="continuing"||state==="approval";
 useLayoutEffect(()=>{
  const textarea=field.current;
  if(!textarea)return;
  textarea.style.height="0px";
  textarea.style.height=Math.min(textarea.scrollHeight,120)+"px";
 },[draft]);
 function send(){
  if(!busy&&canSend&&!blocked&&(draft.trim()||attach?.kind==="ready"))onSend(attach?.kind==="ready"?attach.attachment:undefined);
 }
 return <div className="agcode-composer-wrap" onDragOver={event=>{if(upload&&!busy&&event.dataTransfer.types.includes("Files"))event.preventDefault();}} onDrop={event=>{
  if(!event.dataTransfer.files.length)return;
  event.preventDefault();
  if(upload&&!busy&&event.dataTransfer.files.length===1)void pickFile(event.dataTransfer.files[0]!);
 }}> 
  {attach&&<div className="agcode-row agcode-attachment" role="status">
   {preview&&<img src={preview} alt="Vista previa del adjunto" width={48} height={48} style={{objectFit:"cover",borderRadius:8}}/>}
   {attach.kind==="uploading"?<LoaderCircle size={16}/>:attach.kind==="ready"?<Check size={16}/>:<X size={16}/>}
   <span className="agcode-grow">{attach.kind==="error"?attach.message:attach.file.name}</span>
   <button type="button" className="agcode-icon" disabled={busy} onClick={clear} aria-label="Quitar archivo"><X size={16}/></button>
  </div>}
  <form className="agcode-composer" data-busy={busy} onSubmit={event=>{event.preventDefault();send()}}>
  <input ref={fileRef} type="file" hidden onChange={event=>{const file=event.target.files?.[0];event.target.value="";if(file&&upload&&!busy)void pickFile(file);}}/>
  <button type="button" className="agcode-icon" disabled={!upload||busy||attach?.kind==="uploading"} title={upload?"Adjuntar archivo":"Adjuntos pendientes de conexión"} aria-label="Adjuntar archivo" onClick={()=>fileRef.current?.click()}><Paperclip size={19}/></button>
  <textarea ref={field} rows={1} maxLength={32000} aria-label="Instrucción" placeholder="Escribe un mensaje…"
   onPaste={event=>{
    const files=Array.from(event.clipboardData.files);
    if(upload&&!busy&&files.length===1){event.preventDefault();void pickFile(files[0]!);}
   }}
   value={draft} disabled={busy&& !canStop} onChange={event=>onDraft(event.target.value)} onKeyDown={event=>{
    if(event.key==="Enter"&&!event.shiftKey&&!event.nativeEvent.isComposing){
     event.preventDefault();
     send();
    }
   }}/>
  {busy?<button type="button" className="agcode-icon agcode-send" disabled={!canStop}
   aria-label={state==="continuing"?"Detener continuación automática":"Cancelar ejecución"} onClick={onStop}>
   <Square size={15} fill="currentColor"/>
  </button>:<button type="submit" className="agcode-icon agcode-send" disabled={!canSend||blocked||(!draft.trim()&&attach?.kind!=="ready")} aria-label="Enviar instrucción">
   <ArrowUp size={21} strokeWidth={2.2}/>
  </button>}
 </form></div>;
}
