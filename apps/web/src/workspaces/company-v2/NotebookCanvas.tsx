import { txt } from "../../i18n";
import { useEffect,useLayoutEffect,useRef,useState, type KeyboardEvent } from "react";
import { ArrowDown,ArrowUp,Copy,GripVertical,MoreHorizontal,Plus,Redo2,Trash2,Undo2 } from "lucide-react";
import { useOrderedList } from "../../ux/useOrderedList";
import { OrderAnnounce,OrderGhost } from "../../ux/OrderGhost";
import { blockKinds,newBlock,reorderBlocks,type BlockKind,type NotebookPage,type DictationTarget } from "./notebook-model";
import {insertBlock,moveBlock,patchBlock,removeBlock,duplicateBlock} from "../../product/editor/blocks";
import "./notebook-canvas.css";

export interface NotebookCanvasProps {
  pageId:string;
  page:NotebookPage;
  onChange:(next:NotebookPage)=>void;
  onUndo:()=>void;
  onRedo:()=>void;
  canUndo:boolean;
  canRedo:boolean;
  onTargetChange?:(target:DictationTarget)=>void;
}
function TextBlock({block,onChange,onSelect,onKeyDown,register}:{block:NotebookPage["blocks"][number];onChange:(text:string)=>void;onSelect:(el:HTMLTextAreaElement)=>void;onKeyDown:(event:KeyboardEvent<HTMLTextAreaElement>)=>void;register:(el:HTMLTextAreaElement|null)=>void}){
  const ref=useRef<HTMLTextAreaElement|null>(null);
  useLayoutEffect(()=>{const el=ref.current;if(!el)return;const fit=()=>{el.style.height="0px";el.style.height=Math.max(32,el.scrollHeight)+"px";};fit();let width=el.clientWidth;if(typeof ResizeObserver==="undefined"){window.addEventListener("resize",fit);return ()=>window.removeEventListener("resize",fit);}const observer=new ResizeObserver(()=>{if(el.clientWidth!==width){width=el.clientWidth;fit();}});observer.observe(el);return ()=>observer.disconnect();},[block.text,block.kind]);
  return <textarea ref={el=>{ref.current=el;register(el)}} rows={1} className={"nb-text nb-"+block.kind}
    aria-label={blockKinds.find(k=>k.id===block.kind)?.label??txt("Texto")}
    placeholder={block.id.startsWith("guide-answer-")?txt("Escribe tu respuesta…"):block.kind==="heading"?txt("Título"):block.kind==="link"?txt("Pega un enlace"):block.kind==="list"?txt("Escribe una lista…"):txt("Escribe aquí…")}
    value={block.text} onChange={e=>{onChange(e.target.value);onSelect(e.currentTarget)}} onFocus={e=>onSelect(e.currentTarget)}
    onSelect={e=>onSelect(e.currentTarget)} onClick={e=>onSelect(e.currentTarget)} onKeyUp={e=>onSelect(e.currentTarget)} onKeyDown={onKeyDown}/>;
}
export default function NotebookCanvas({pageId,page,onChange,onUndo,onRedo,canUndo,canRedo,onTargetChange}:NotebookCanvasProps){
  const [active,setActive]=useState<string|null>(null);
  const [menu,setMenu]=useState<string|null>(null);
  const [addMenu,setAddMenu]=useState(false);
  const root=useRef<HTMLElement>(null);
  const pendingFocus=useRef<string|null>(null);
  useEffect(()=>{
    if(!menu&&!addMenu)return;
    const outside=(event:PointerEvent)=>{
      const target=event.target;
      if(target instanceof Element&&root.current?.contains(target)&&target.closest(".nb-menu,.nb-controls,.nb-add"))return;
      setMenu(null);setAddMenu(false);
    };
    const escape=(event:globalThis.KeyboardEvent)=>{if(event.key==="Escape"){setMenu(null);setAddMenu(false);}};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[menu,addMenu]);
  const fields=useRef(new Map<string,HTMLTextAreaElement>());
  const rows=useRef(new Map<string,HTMLDivElement>());
  const order=useOrderedList({ids:page.blocks.map(b=>b.id),storageKey:"notebook-canvas:"+pageId, persist:false,onChange:ids=>onChange({blocks:reorderBlocks(page.blocks,ids)})});
  useLayoutEffect(()=>{const id=pendingFocus.current;if(id){const el=fields.current.get(id);if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);pendingFocus.current=null;}}},[page.blocks]);
  const select=(id:string,el:HTMLTextAreaElement)=>{setActive(id);setMenu(previous=>previous===id?previous:null);onTargetChange?.({pageId,blockId:id,start:el.selectionStart,end:el.selectionEnd,original:el.value});};
  const add=(kind:BlockKind="text",after?:string)=>{
    const b=newBlock(kind);const i=after?page.blocks.findIndex(x=>x.id===after):-1;
    const next=insertBlock(page.blocks,b,i<0?page.blocks.length:i+1);if(next.length===page.blocks.length)return;pendingFocus.current=b.id;setActive(b.id);setMenu(null);setAddMenu(false);onChange({blocks:next});
  };
  const change=(id:string,text:string)=>onChange({blocks:patchBlock(page.blocks,id,{text})});
  const move=(id:string,delta:number)=>{
    const ids=page.blocks.map(b=>b.id);const from=ids.indexOf(id),to=from+delta;if(from<0||to<0||to>=ids.length)return;
    onChange({blocks:moveBlock(page.blocks,id,to)});
  };
  const remove=(id:string)=>{const blocks=removeBlock(page.blocks,id);if(!blocks.length)blocks.push(newBlock());setMenu(null);setActive(null);onChange({blocks});};
  const duplicate=(id:string)=>{const b=newBlock();const next=duplicateBlock(page.blocks,id,b.id);if(next.length===page.blocks.length)return;pendingFocus.current=b.id;setMenu(null);onChange({blocks:next});};
  return <section ref={root} className="nb-canvas" aria-label={txt("Editor de bloques")} data-notebook-page={pageId}>
    <div className="nb-history">
      <button type="button" onClick={onUndo} disabled={!canUndo} aria-label={txt("Deshacer")} title={txt("Deshacer")}><Undo2 size={16}/></button>
      <button type="button" onClick={onRedo} disabled={!canRedo} aria-label={txt("Rehacer")} title={txt("Rehacer")}><Redo2 size={16}/></button>
    </div>
    {page.blocks.map((block,index)=>{
      const binding=order.bindRow(block.id,block.text.slice(0,60)||txt("Bloque"));
      return <div key={block.id} ref={el=>{binding.ref(el);if(el)rows.current.set(block.id,el);else rows.current.delete(block.id)}} className={"nb-row"+(/^guide-question-\d+$/.test(block.id)?" nb-question":/^guide-answer-\d+$/.test(block.id)?" nb-answer":"")} data-active={active===block.id} data-order-drop={binding["data-order-drop"]} data-notebook-block={block.id}>
        <div className="nb-controls">
          <button type="button" aria-label={txt("Añadir bloque después")} disabled={page.blocks.length>=256} onClick={()=>add("text",block.id)}><Plus size={15}/></button>
          <button type="button" className="nb-grip" aria-label={txt("Arrastrar bloque; Alt y flechas para mover")} onPointerDown={binding.onPointerDown} onPointerMove={binding.onPointerMove} onKeyDown={binding.onKeyDown}><GripVertical size={17}/></button>
          <button type="button" aria-label={txt("Opciones de bloque")} aria-expanded={menu===block.id} onClick={()=>{setActive(block.id);setAddMenu(false);setMenu(menu===block.id?null:block.id)}}><MoreHorizontal size={16}/></button>
        </div>
        {/^guide-question-\d+$/.test(block.id)&&<span className="nb-marker" aria-hidden="true">{Number(block.id.slice(15))+1}.</span>}
        {/^guide-answer-\d+$/.test(block.id)&&<span className="nb-marker" aria-hidden="true">•</span>}
        <TextBlock block={block} register={el=>{if(el)fields.current.set(block.id,el);else fields.current.delete(block.id)}} onChange={text=>change(block.id,text)} onSelect={el=>select(block.id,el)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&block.kind!=="list"&&!e.nativeEvent.isComposing){if(/^guide-question-\d+$/.test(block.id)){const answer=fields.current.get(block.id.replace("question","answer"));if(answer){e.preventDefault();answer.focus();return;}}if(!/^guide-answer-\d+$/.test(block.id)&&page.blocks.length<256){e.preventDefault();add("text",block.id)}}if(e.key==="Escape")setMenu(null)}}/>
        {menu===block.id&&<div className="nb-menu" role="group" aria-label={txt("Opciones del bloque")}>
          {blockKinds.map(k=><button type="button" key={k.id} aria-pressed={block.kind===k.id} onClick={()=>{onChange({blocks:patchBlock(page.blocks,block.id,{kind:k.id})});setMenu(null)}}>{k.label}</button>)}
          <hr/><button type="button" disabled={index===0} onClick={()=>move(block.id,-1)}><ArrowUp size={14}/>{" "}{txt("Subir")}</button>
          <button type="button" disabled={index===page.blocks.length-1} onClick={()=>move(block.id,1)}><ArrowDown size={14}/>{" "}{txt("Bajar")}</button>
          <button type="button" disabled={page.blocks.length>=256} onClick={()=>duplicate(block.id)}><Copy size={14}/>{" "}{txt("Duplicar")}</button>
          <button type="button" onClick={()=>remove(block.id)}><Trash2 size={14}/>{" "}{txt("Eliminar")}</button>
        </div>}
      </div>;
    })}
    <div className="nb-add"><button type="button" disabled={page.blocks.length>=256} onClick={()=>{setMenu(null);setAddMenu(v=>!v)}} aria-expanded={addMenu}><Plus size={16}/>{" "}{txt("Añadir bloque")}</button>
      {addMenu&&<div className="nb-add-kinds">{blockKinds.map(k=><button type="button" key={k.id} onClick={()=>add(k.id)}>{k.label}</button>)}</div>}
    </div>
    <OrderGhost drag={order.drag}/><OrderAnnounce text={order.announce}/>
  </section>;
}
