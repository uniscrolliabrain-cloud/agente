import { useLayoutEffect, useRef } from "react";
import { ArrowUp, Square } from "lucide-react";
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
export function CodeComposer({draft,onDraft,state,canSend,canStop,onSend,onStop}:{
 draft:string;onDraft:(value:string)=>void;state:CodeRunState;canSend:boolean;canStop:boolean;onSend:()=>void;onStop:()=>void;
}){
 const field=useRef<HTMLTextAreaElement>(null);
 const busy=state==="running"||state==="continuing"||state==="approval";
 useLayoutEffect(()=>{
  const textarea=field.current;
  if(!textarea)return;
  textarea.style.height="0px";
  textarea.style.height=Math.min(textarea.scrollHeight,120)+"px";
 },[draft]);
 function send(){
  if(!busy&&canSend&&draft.trim())onSend();
 }
 return <form className="agcode-composer" data-busy={busy} onSubmit={event=>{event.preventDefault();send()}}>
  <textarea ref={field} rows={1} maxLength={32000} aria-label="Instrucción" placeholder="Escribe un mensaje…"
   value={draft} disabled={busy&& !canStop} onChange={event=>onDraft(event.target.value)} onKeyDown={event=>{
    if(event.key==="Enter"&&!event.shiftKey&&!event.nativeEvent.isComposing){
     event.preventDefault();
     send();
    }
   }}/>
  {busy?<button type="button" className="agcode-icon agcode-send" disabled={!canStop}
   aria-label={state==="continuing"?"Detener continuación automática":"Cancelar ejecución"} onClick={onStop}>
   <Square size={15} fill="currentColor"/>
  </button>:<button type="submit" className="agcode-icon agcode-send" disabled={!canSend||!draft.trim()} aria-label="Enviar instrucción">
   <ArrowUp size={21} strokeWidth={2.2}/>
  </button>}
 </form>;
}
