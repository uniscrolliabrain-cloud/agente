import { useRef, useState } from "react";
import { Send, Square, Repeat2 } from "lucide-react";
export type CodeEngine="openhands"|"opencode"|"pi";
export type CodeModel={id:string;label:string;provider:"muse"|"openrouter";engines:readonly CodeEngine[];configured:boolean};
const engines=["openhands","opencode","pi"] as const;
export const previewModels:readonly CodeModel[]=[
{id:"muse-spark-1.3-contributor",label:"Muse Contributor",provider:"muse",engines:["openhands"],configured:false},
{id:"qwen/qwen3-coder-next",label:"Qwen Coder Next",provider:"openrouter",engines,configured:false},
{id:"deepseek/deepseek-v3.2",label:"DeepSeek V3.2",provider:"openrouter",engines,configured:false},
{id:"openai/gpt-6-luna",label:"GPT Luna",provider:"openrouter",engines,configured:false},
{id:"openai/gpt-6.2-sol",label:"GPT Sol",provider:"openrouter",engines,configured:false}];
export type CodeRunState="idle"|"running"|"continuing"|"approval"|"error";
export type CodeSelection={model:string;engine:CodeEngine};
export function CodeComposer({draft,onDraft,models,selection,onSelection,state,connected,locked,onSend,onStop,sendAllowed=true,preview=false,stopping=false}:{draft:string;onDraft:(v:string)=>void;models:readonly CodeModel[];selection:CodeSelection;onSelection:(v:CodeSelection)=>void;state:CodeRunState;connected:boolean;locked:boolean;onSend:(loop:boolean)=>void;onStop:()=>void;sendAllowed?:boolean;preview?:boolean;stopping?:boolean}){
 const started=useRef<number|null>(null);
 const [held,setHeld]=useState(false);
 const model=models.find(m=>m.id===selection.model);
 const busy=state==="running"||state==="continuing"||state==="approval";
 const ready=sendAllowed&&!!draft.trim()&&(preview||connected&&!!model?.configured&&model.engines.includes(selection.engine));
 const disabled=busy?(!connected||stopping):!ready;
 function activate(loop:boolean){if(disabled)return;if(busy)onStop();else onSend(loop&&connected);}
 return <div className="agcode-composer-wrap"><form className="agcode-composer agcode-composer-stack" onSubmit={e=>{e.preventDefault();activate(false)}}>
 <textarea rows={2} maxLength={32000} aria-label="Instrucción" placeholder="Escribe un mensaje a Agntia Code…" value={draft} onChange={e=>onDraft(e.target.value)}/>
 <div className="agcode-composer-tools"><select aria-label="Modelo" value={selection.model} disabled={locked||busy} onChange={e=>{const m=models.find(x=>x.id===e.target.value);if(m?.engines.length)onSelection({model:m.id,engine:m.engines.includes(selection.engine)?selection.engine:m.engines[0]!})}}>{models.map(m=><option key={m.id} value={m.id} disabled={connected&&(!m.configured||!m.engines.length)}>{m.label}</option>)}</select>
 <select aria-label="Motor" value={selection.engine} disabled={locked||busy} onChange={e=>onSelection({...selection,engine:e.target.value as CodeEngine})}>{(model?.engines??[]).map(e=><option key={e} value={e}>{e==="openhands"?"OpenHands":e==="opencode"?"OpenCode":"Pi"}</option>)}</select>
 <span className="agcode-grow"/><button type="button" className={"agcode-icon agcode-send"+(state==="continuing"?" agcode-red":"")} disabled={disabled} aria-label={state==="continuing"?"Detener continuación automática":busy?"Cancelar ejecución":"Enviar instrucción"} onPointerDown={e=>{started.current=performance.now();setHeld(true);e.currentTarget.setPointerCapture(e.pointerId)}} onPointerCancel={()=>{started.current=null;setHeld(false)}} onPointerUp={e=>{const t=started.current;started.current=null;setHeld(false);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(t!==null)activate(performance.now()-t>=1000)}} onClick={e=>{if(e.detail===0)activate(false)}}>{busy?<Square size={19}/>:<Send size={20}/>}</button></div>
 </form><div className="agcode-composer-hint"><span>{!connected?(preview?"Vista previa · sin ejecución remota":"Computer no disponible"):stopping?"Terminando el turno actual":state==="continuing"?"Continuación automática activa":state==="approval"?"Esperando aprobación":state==="error"?"Ejecución interrumpida":held?"Mantén pulsado para continuar":busy?"Ejecutando":"Mantén pulsado 1 s para continuar"}</span>{connected&&!busy&&<button disabled={!ready} onClick={()=>activate(true)}><Repeat2 size={14}/> Continuar automáticamente</button>}</div></div>;
}
