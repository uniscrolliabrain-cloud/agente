import { useState, useSyncExternalStore, useEffect, useRef } from "react";
import { ArrowLeft, Menu, MessageSquare, X } from "lucide-react";
import { BrandMark } from "../../components/BrandMark";
import SidebarChat, { type DockChat } from "../../components/SidebarChat";
import MobileChatSheet from "../../components/MobileChatSheet";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useRailSwipe } from "../../ux/useRailSwipe";
import { captureSession, getSessionRevision, isDemoSession, subscribeToSessionChanges } from "../../api/client";
import MetaChats from "../smart-ux/MetaChats";
import { companyCategories } from "./company-exercises";
import { exerciseGuides } from "./company-exercise-guides";
import NotebookCanvas from "./NotebookCanvas";
import FloatingDictation from "../../components/FloatingDictation";
import { resolveNotebookDrop } from "./notebook-dictation-target";
import { createHistory,commitPage,undoPage,redoPage,insertDictation,type PageHistory,type NotebookPage,type DictationTarget } from "./notebook-model";
import "./company-notebook.css";

export interface CompanyNotebookProps {
  onClose: () => void;
  chat: DockChat;
  tenantLabel: string;
  actorId?: string;
  onOpenFullChat: () => void;
  onOpenSettings: () => void;
}

const examples = [
  "Conocer nuestra empresa","Historia del negocio","Preparar la misión",
  "Revisar la marca","Plan del trimestre","Objetivos de esta semana",
  "Entrevista con el equipo","Organigrama","Revisar clientes",
  "Proveedores","Preparar un procedimiento","Ideas de marketing",
  "Herramientas de trabajo","Revisar indicadores","Puesta a punto digital",
].map((title,index)=>({id:"demo-"+(index+1),title,preview:"Ejemplo de conversación"}));

export default function CompanyNotebook(props:CompanyNotebookProps) {
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  return <ScopedNotebook key={revision} {...props}/>;
}
function ScopedNotebook({onClose,chat,tenantLabel,actorId,onOpenFullChat,onOpenSettings}:CompanyNotebookProps) {
  const [session]=useState(captureSession);
  const demo=isDemoSession();
  const mobile=useMediaQuery("(max-width: 900px)");
  const [categoryId,setCategoryId]=useState(companyCategories[0].id);
  const [selection,setSelection]=useState<Record<string,string>>({});
  // Session-only drafts until the authorized editorial persistence port in MT05.
  const [pages,setPages]=useState<Record<string,PageHistory>>({});
  const surface=useRef<HTMLElement>(null);
  const [dictationTarget,setDictationTarget]=useState<DictationTarget|null>(null);
  const [rail,setRail]=useState(false);
  const [chatOpen,setChatOpen]=useState(()=>!mobile);
  const [exampleId,setExampleId]=useState<string|null>(null);
  const category=companyCategories.find(c=>c.id===categoryId)??companyCategories[0];
  const exercise=category.exercises.find(e=>e.id===selection[category.id])??category.exercises[0];
  const guide=exerciseGuides[exercise.id];
  const starter=():NotebookPage=>({blocks:[{id:"guide-intro",kind:"text",text:guide.intro},...guide.questions.map((text,index)=>({id:"guide-question-"+index,kind:"text" as const,text})),{id:"initial-text",kind:"text",text:""}]});
  const history=pages[exercise.id]??createHistory(starter());
  const updateHistory=(fn:(h:PageHistory)=>PageHistory)=>{
    const id=exercise.id;
    if(!session.isCurrent())return;
    setPages(previous=>({...previous,[id]:fn(previous[id]??createHistory(starter()))}));
  };
  const editPage=(page:NotebookPage)=>updateHistory(h=>commitPage(h,page));
  const target=dictationTarget?.pageId===exercise.id?dictationTarget:null;
  const insertVoice=(destination:DictationTarget,text:string)=>{
    if(!session.isCurrent()||destination.pageId!==exercise.id)return false;
    const next=insertDictation(exercise.id,history.present,destination,text);
    if(!next)return false;
    updateHistory(h=>{const valid=insertDictation(exercise.id,h.present,destination,text);return valid?commitPage(h,valid):h;});
    const changed=next.blocks.find(b=>b.id===destination.blockId);
    if(changed)setDictationTarget({...destination,start:destination.start+text.length,end:destination.start+text.length,original:changed.text});
    return true;
  };
  const leave=(action:()=>void)=>{if(!Object.values(pages).some(h=>h.past.length||h.future.length)||window.confirm("El contenido de esta sesión todavía no tiene guardado permanente. ¿Salir y perder los borradores?"))action();};
  const scope=demo?"sample":JSON.stringify([session.session?.tenantId??"",actorId??""]);
  const namespace="agntia_notebook_v1_"+scope;
  useRailSwipe({open:rail,onOpen:()=>setRail(true),onClose:()=>setRail(false),enabled:mobile});
  useEffect(()=>{
    function escape(event:KeyboardEvent){
      if(event.key!=="Escape"||event.defaultPrevented)return;
      if(exampleId){event.preventDefault();setExampleId(null);}
      else if(rail){event.preventDefault();setRail(false);}
    }
    window.addEventListener("keydown",escape);
    return ()=>window.removeEventListener("keydown",escape);
  },[rail,exampleId]);
  if(!session.isCurrent()||(!demo&&(!session.session?.tenantId||!actorId)))return null;
  const selectExercise=(id:string)=>{
    if(!category.exercises.some(e=>e.id===id))return;
    setSelection(previous=>({...previous,[category.id]:id}));
    setRail(false);
  };
  const sample=examples.find(e=>e.id===exampleId);
  return <div className="cn-root" data-chat-open={chatOpen} role="dialog" aria-modal="true" aria-label="Mi Empresa">
    {mobile&&rail&&<button className="cn-scrim" aria-label="Cerrar menú" onClick={()=>setRail(false)}/>}
    <aside className={"cn-rail"+(rail?" is-open":"")} aria-label="Navegación de Mi Empresa">
      <header className="cn-brand"><BrandMark size={28}/><strong>Mi Empresa</strong><button className="cn-mobile" type="button" onClick={()=>setRail(false)} aria-label="Cerrar menú"><X size={18}/></button></header>
      <nav className="cn-categories" aria-label="Categorías">
        {companyCategories.map(c=><button type="button" key={c.id} aria-current={c.id===category.id?"page":undefined} onClick={()=>{setCategoryId(c.id);setExampleId(null)}}>{c.label}</button>)}
      </nav>
      <div className="cn-lists">
        <MetaChats key={category.id} namespace={namespace+"_exercises_"+category.id} label={category.label} readOnlyItems items={category.exercises.map(e=>({id:e.id,title:String(e.number).padStart(2,"0")+". "+e.title}))} active={exercise.id} onSelect={selectExercise} onRename={()=>{}}/>
        <MetaChats namespace={namespace+"_examples"} label="Chats · ejemplos" readOnlyItems items={examples} active={exampleId} onSelect={id=>{setExampleId(id);setRail(false)}} onRename={()=>{}}/>
      </div>
      <button className="cn-back" type="button" onClick={()=>leave(onClose)}><ArrowLeft size={16}/> Volver a la app</button>
    </aside>
    <main className="cn-main" ref={surface}>
      <header className="cn-top">
        <button type="button" className="cn-mobile" onClick={()=>setRail(true)} aria-label="Abrir menú"><Menu size={19}/></button>
        <span>{category.label} / {String(exercise.number).padStart(2,"0")}</span>
        <button type="button" onClick={()=>setChatOpen(v=>!v)} aria-expanded={chatOpen} aria-label="Chat transversal"><MessageSquare size={18}/><span>Chat</span></button>
      </header>
      <div className="cn-scroll"><article className="cn-page"><small>Ejercicio {String(exercise.number).padStart(2,"0")}</small><h1>{exercise.title}</h1><NotebookCanvas key={exercise.id} pageId={exercise.id} page={history.present} onChange={editPage} onUndo={()=>updateHistory(undoPage)} onRedo={()=>updateHistory(redoPage)} canUndo={history.past.length>0} canRedo={history.future.length>0} onTargetChange={setDictationTarget}/><small role="status">Borrador de esta sesión · guardado permanente pendiente</small></article></div>
      <FloatingDictation surface={surface} target={target} onTarget={setDictationTarget} resolveDrop={(x,y)=>surface.current?resolveNotebookDrop(surface.current,exercise.id,x,y):null} onInsert={insertVoice}/>
      {sample&&<section className="cn-example" aria-label="Conversación de demostración">
        <header><strong>{sample.title}</strong><button type="button" onClick={()=>setExampleId(null)} aria-label="Cerrar ejemplo"><X size={16}/></button></header>
        <p>Conversación de ejemplo. No es un hilo real ni contiene datos de tu empresa.</p>
      </section>}
    </main>
    {!mobile&&chatOpen&&<aside className="cn-chat"><SidebarChat chat={chat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/></aside>}
    {mobile&&chatOpen&&!rail&&<MobileChatSheet chat={chat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/>}
  </div>;
}
