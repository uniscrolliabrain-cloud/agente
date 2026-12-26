import { useState, useSyncExternalStore, useEffect, useRef } from "react";
import { ArrowLeft, Menu, MessageSquare, X, BookOpen, Fingerprint, Target, Handshake, Users, Workflow, Boxes, ChartNoAxesCombined } from "lucide-react";
import { BrandLockup } from "../../components/BrandMark";
import DesktopChatDock from "../../components/DesktopChatDock";
import SidebarChat, { type DockChat } from "../../components/SidebarChat";
import MobileChatSheet from "../../components/MobileChatSheet";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useRailSwipe } from "../../ux/useRailSwipe";
import { captureSession, getSessionRevision, isDemoSession, subscribeToSessionChanges } from "../../api/client";
import MetaChats from "../smart-ux/MetaChats";
import NotebookDrawers from "./NotebookDrawers";
import { companyCategories } from "./company-exercises";
import { exerciseGuides } from "./company-exercise-guides";
import NotebookCanvas from "./NotebookCanvas";
import { loadNotebookPage,saveNotebookPage } from "../../api/company-notebook";
import { ApiError } from "../../api/client";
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

const categoryIcons = {informacion:BookOpen,identidad:Fingerprint,objetivos:Target,relaciones:Handshake,equipo:Users,procesos:Workflow,recursos:Boxes,resultados:ChartNoAxesCombined};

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
  const categoryTap=useRef<{pointer:number; x:number; y:number; id:typeof categoryId}|null>(null);
  const [selection,setSelection]=useState<Record<string,string>>({});
  // Demo remains session-only; live pages require a verified remote revision.
  const [pages,setPages]=useState<Record<string,PageHistory>>({});
  const [saved,setSaved]=useState<Record<string,{version:number;signature:string}>>({});
  const [errors,setErrors]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState<Record<string,boolean>>({});
  const inflight=useRef(new Set<string>());
  const [retry,setRetry]=useState(0);
  const [conflicts,setConflicts]=useState<Record<string,boolean>>({});
  const [recovering,setRecovering]=useState<Record<string,boolean>>({});
  const surface=useRef<HTMLElement>(null);
  const [dictationTarget,setDictationTarget]=useState<DictationTarget|null>(null);
  const [rail,setRail]=useState(false);
  const menuButton=useRef<HTMLButtonElement>(null);
  const railRef=useRef<HTMLElement>(null);
  const scrollRef=useRef<HTMLDivElement>(null);
  const closeRail=()=>{setRail(false);requestAnimationFrame(()=>menuButton.current?.focus({preventScroll:true}));};
  useEffect(()=>{if(mobile&&rail)railRef.current?.querySelector<HTMLButtonElement>("button")?.focus({preventScroll:true});},[mobile,rail]);
  useEffect(()=>{const node=surface.current;if(node)node.toggleAttribute("inert",mobile&&rail);},[mobile,rail]);
  const [chatOpen,setChatOpen]=useState(()=>!mobile);
  const [exampleId,setExampleId]=useState<string|null>(null);
  const category=companyCategories.find(c=>c.id===categoryId)??companyCategories[0];
  const exercise=category.exercises.find(e=>e.id===selection[category.id])??category.exercises[0];
  const guide=exerciseGuides[exercise.id];
  const starter=():NotebookPage=>({blocks:[{id:"guide-intro",kind:"text",text:guide.intro},...guide.questions.map((text,index)=>({id:"guide-question-"+index,kind:"text" as const,text})),{id:"initial-text",kind:"text",text:""}]});
  const history=pages[exercise.id]??createHistory(starter());
  const id=exercise.id;
  useEffect(()=>{scrollRef.current?.scrollTo({top:0});},[id]);
  const ready=demo||Boolean(saved[id]);
  const dirty=ready&&!demo&&JSON.stringify(history.present)!==saved[id]?.signature;
  useEffect(()=>{
    if(demo||saved[id])return;
    let active=true;
    setErrors(p=>({...p,[id]:""}));
    loadNotebookPage(id).then(record=>{
      if(!active||!session.isCurrent())return;
      const page=record.blocks?{blocks:record.blocks}:starter();
      setPages(p=>({...p,[id]:createHistory(page)}));
      setSaved(p=>({...p,[id]:{version:record.version,signature:JSON.stringify(page)}}));
    }).catch(e=>{if(active&&session.isCurrent())setErrors(p=>({...p,[id]:e instanceof Error?e.message:"No se pudo cargar"}));});
    return ()=>{active=false;};
  },[id,demo,retry,session,saved]);
  const save=async(pageId:string)=>{
    const base=saved[pageId],page=pages[pageId]?.present;
    if(demo||!base||!page||inflight.current.has(pageId)||!session.isCurrent())return;
    const signature=JSON.stringify(page);
    if(signature===base.signature)return;
    inflight.current.add(pageId);setBusy(p=>({...p,[pageId]:true}));setErrors(p=>({...p,[pageId]:""}));
    try{
      const result=await saveNotebookPage(pageId,base.version,page);
      if(!session.isCurrent())return;
      setSaved(p=>({...p,[pageId]:{version:result.version,signature}}));
    }catch(e){if(session.isCurrent()){
      const conflict=e instanceof ApiError&&e.status===409;
      setConflicts(p=>({...p,[pageId]:conflict}));
      setErrors(p=>({...p,[pageId]:conflict?"Otra sesión guardó una versión diferente. Tu borrador sigue aquí.":e instanceof Error?e.message:"No se pudo guardar"}));
    }}
    finally{inflight.current.delete(pageId);if(session.isCurrent())setBusy(p=>({...p,[pageId]:false}));}
  };
  const copyDraft=()=>{
    if(!session.isCurrent()||!ready)return;
    const text=history.present.blocks.map(b=>b.text).join("\n\n");
    const link=document.createElement("a");
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    link.href=url;link.download="mi-empresa-"+id+".txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const recover=async()=>{
    if(!session.isCurrent()||inflight.current.has(id)||!window.confirm("¿Cargar la versión guardada y descartar este borrador? Puedes descargarlo antes."))return;
    inflight.current.add(id);setBusy(p=>({...p,[id]:true}));setRecovering(p=>({...p,[id]:true}));
    try{
      const record=await loadNotebookPage(id);
      if(!session.isCurrent())return;
      const page=record.blocks?{blocks:record.blocks}:starter();
      setPages(p=>({...p,[id]:createHistory(page)}));
      setSaved(p=>({...p,[id]:{version:record.version,signature:JSON.stringify(page)}}));
      setErrors(p=>({...p,[id]:""}));setConflicts(p=>({...p,[id]:false}));setDictationTarget(null);
    }catch(e){if(session.isCurrent())setErrors(p=>({...p,[id]:e instanceof Error?e.message:"No se pudo recuperar"}));}
    finally{inflight.current.delete(id);if(session.isCurrent()){setBusy(p=>({...p,[id]:false}));setRecovering(p=>({...p,[id]:false}));}}
  };
  useEffect(()=>{
    if(demo)return;
    const pending=Object.keys(pages).filter(k=>saved[k]&&JSON.stringify(pages[k].present)!==saved[k].signature&&!busy[k]&&!errors[k]);
    if(!pending.length)return;
    const timer=window.setTimeout(()=>{pending.forEach(k=>void save(k));},700);
    return ()=>window.clearTimeout(timer);
  },[pages,saved,busy,errors,demo]);
  const unsaved=demo?Object.values(pages).some(h=>h.past.length||h.future.length):Object.keys(pages).some(k=>saved[k]&&JSON.stringify(pages[k].present)!==saved[k].signature)||Object.values(busy).some(Boolean);
  useEffect(()=>{
    if(!unsaved)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};
    window.addEventListener("beforeunload",warn);return ()=>window.removeEventListener("beforeunload",warn);
  },[unsaved]);
  const updateHistory=(fn:(h:PageHistory)=>PageHistory)=>{
    const id=exercise.id;
    if(!session.isCurrent()||!ready||recovering[id])return;
    setPages(previous=>({...previous,[id]:fn(previous[id]??createHistory(starter()))}));
  };
  const editPage=(page:NotebookPage)=>updateHistory(h=>commitPage(h,page));
  const target=dictationTarget?.pageId===exercise.id&&history.present.blocks.some(b=>b.id===dictationTarget.blockId&&b.text===dictationTarget.original)?dictationTarget:null;
  const insertVoice=(destination:DictationTarget,text:string)=>{
    if(!session.isCurrent()||!ready||recovering[id]||destination.pageId!==exercise.id)return false;
    const next=insertDictation(exercise.id,history.present,destination,text);
    if(!next)return false;
    updateHistory(h=>{const valid=insertDictation(exercise.id,h.present,destination,text);return valid?commitPage(h,valid):h;});
    setDictationTarget(null);
    return true;
  };
  const leave=(action:()=>void)=>{if(!unsaved||window.confirm("Hay cambios sin guardar. ¿Salir y perder los borradores pendientes?"))action();};
  const scope=demo?"sample":JSON.stringify([session.session?.tenantId??"",actorId??""]);
  const namespace="agntia_notebook_v1_"+scope;
  useRailSwipe({open:rail,onOpen:()=>setRail(true),onClose:closeRail,enabled:mobile});
  useEffect(()=>{
    function escape(event:KeyboardEvent){
      if(event.key!=="Escape"||event.defaultPrevented)return;
      if(exampleId){event.preventDefault();setExampleId(null);}
      else if(rail){event.preventDefault();closeRail();}
    }
    window.addEventListener("keydown",escape);
    return ()=>window.removeEventListener("keydown",escape);
  },[rail,exampleId]);
  if(!session.isCurrent()||(!demo&&(!session.session?.tenantId||!actorId)))return null;
  const selectCategory=(id:typeof categoryId)=>{
    setCategoryId(id);
    setExampleId(null);
  };
  const selectExercise=(id:string)=>{
    if(!category.exercises.some(e=>e.id===id))return;
    setSelection(previous=>({...previous,[category.id]:id}));
    if(mobile)closeRail();
  };
  const sample=examples.find(e=>e.id===exampleId);
  const contextualChat:DockChat={...chat,send:(text,attachment)=>{
    if(!session.isCurrent()||chat.streaming||chat.sendDisabled)return;
    chat.send("Estoy en Mi Empresa, sección "+category.label+", ejercicio "+exercise.title+" ("+exercise.id+").\n\n"+text,attachment);
  }};
  return <div className="cn-root" data-chat-open={chatOpen} role="dialog" aria-modal="true" aria-label="Mi Empresa">
    {mobile&&rail&&<button className="cn-scrim" aria-label="Cerrar menú" onClick={closeRail}/>}
    <aside ref={railRef} hidden={mobile&&!rail} className={"cn-rail"+(rail?" is-open":"")} aria-label="Navegación de Mi Empresa">
      <header className="cn-brand"><BrandLockup/><button className="cn-mobile" type="button" onClick={closeRail} aria-label="Cerrar menú"><X size={18}/></button><span className="cn-brand-section">Mi Empresa</span></header>
      <NotebookDrawers drawers={[
        { id: "exercises", label: category.label, initialRise: .36, content: <MetaChats insideDrawer key={category.id} namespace={namespace+"_exercises_"+category.id} label={category.label} readOnlyItems items={category.exercises.map(e=>({id:e.id,title:String(e.number).padStart(2,"0")+". "+e.title}))} active={exercise.id} onSelect={selectExercise} onRename={()=>{}}/> },
        { id: "examples", label: "Chats · ejemplos", content: <MetaChats insideDrawer namespace={namespace+"_examples"} label="Chats · ejemplos" readOnlyItems items={examples} active={exampleId} onSelect={id=>{setExampleId(id);if(mobile)closeRail()}} onRename={()=>{}}/> },
      ]}>
        <nav className="cn-categories v2-sidebar-nav" aria-label="Categorías">
          {companyCategories.map(c=>{
            const Icon=categoryIcons[c.id];
            return <button type="button" key={c.id} className={"v2-nav-item"+(c.id===category.id?" active":"")} aria-current={c.id===category.id?"page":undefined}
              onClick={()=>selectCategory(c.id)}
              onPointerDown={event=>{
                if(event.pointerType==="touch"&&event.isPrimary)categoryTap.current={pointer:event.pointerId,x:event.clientX,y:event.clientY,id:c.id};
              }}
              onPointerCancel={event=>{if(categoryTap.current?.pointer===event.pointerId)categoryTap.current=null;}}
              onPointerUp={event=>{
                const tap=categoryTap.current;
                if(!tap||tap.pointer!==event.pointerId)return;
                categoryTap.current=null;
                // Scrolling cancels the pointer, while a stationary tap can finish without a click.
                if(tap.id===c.id&&Math.hypot(event.clientX-tap.x,event.clientY-tap.y)<5)selectCategory(c.id);
              }}>
              <Icon className="v2-nav-icon" size={18}/><span className="cn-nav-label">{c.label}</span>
            </button>;
          })}
        </nav>
      </NotebookDrawers>
      <button className="cn-back" type="button" onClick={()=>leave(onClose)}><ArrowLeft size={16}/> Volver a la app</button>
    </aside>
    <main className="cn-main" ref={surface} aria-hidden={mobile&&rail?true:undefined}>
      <header className="cn-top v2-topbar">
        <button ref={menuButton} type="button" className="cn-mobile" onClick={()=>setRail(true)} aria-expanded={rail} aria-label="Abrir menú"><Menu size={19}/></button>
        <span className="cn-breadcrumb"><span className="v2-status-pill">{tenantLabel}</span><span>{category.label} / {String(exercise.number).padStart(2,"0")}</span></span>
        <button className="v2-search-pill" type="button" onClick={()=>setChatOpen(v=>!v)} aria-expanded={chatOpen} aria-label="Chat transversal"><MessageSquare size={18}/><span>Chat</span></button>
      </header>
      <div className="cn-scroll" ref={scrollRef}><article className="cn-page"><small>Ejercicio {String(exercise.number).padStart(2,"0")}</small><h1>{exercise.title}</h1>{ready&&!recovering[id]?<NotebookCanvas key={exercise.id} pageId={exercise.id} page={history.present} onChange={editPage} onUndo={()=>updateHistory(undoPage)} onRedo={()=>updateHistory(redoPage)} canUndo={history.past.length>0} canRedo={history.future.length>0} onTargetChange={setDictationTarget}/>:<p role="status">{recovering[id]?"Recuperando documento…":errors[id]||"Cargando documento…"}</p>}{ready&&<small role="status">{demo?"Demo · borrador de sesión":busy[id]?"Guardando…":errors[id]|| (dirty?"Cambios pendientes":saved[id]?.version===0?"Documento inicial":"Guardado")}</small>}{!demo&&errors[id]&&<div className="cn-recovery">{ready&&<button type="button" onClick={copyDraft}>Descargar borrador</button>}{conflicts[id]?<button type="button" disabled={busy[id]} onClick={()=>void recover()}>Cargar versión guardada</button>:<button type="button" disabled={busy[id]} onClick={()=>ready?void save(id):setRetry(v=>v+1)}>Reintentar</button>}</div>}</article></div>
      <FloatingDictation surface={surface} target={ready&&!recovering[id]?target:null} onTarget={setDictationTarget} resolveDrop={(x,y)=>ready&&!recovering[id]&&surface.current?resolveNotebookDrop(surface.current,exercise.id,x,y):null} onInsert={insertVoice}/>
      {sample&&<section className="cn-example" aria-label="Conversación de demostración">
        <header><strong>{sample.title}</strong><button type="button" onClick={()=>setExampleId(null)} aria-label="Cerrar ejemplo"><X size={16}/></button></header>
        <p>Conversación de ejemplo. No es un hilo real ni contiene datos de tu empresa.</p>
      </section>}
    </main>
    {!mobile&&chatOpen&&<aside className="cn-chat"><DesktopChatDock side="right"><SidebarChat chat={contextualChat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/></DesktopChatDock></aside>}
    {mobile&&chatOpen&&!rail&&<MobileChatSheet chat={contextualChat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/>}
  </div>;
}
