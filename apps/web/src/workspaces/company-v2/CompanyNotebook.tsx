import { txt, datosDe } from "../../i18n";
import { useState, useSyncExternalStore, useEffect, useRef } from "react";
import { ArrowLeft, Menu, MessageSquare, X, BookOpen, Fingerprint, Target, Handshake, Users, Workflow, Boxes, ChartNoAxesCombined, PanelsTopLeft } from "lucide-react";
import { BrandLockup } from "../../components/BrandMark";
import SidebarListPanel, { SIDEBAR_LIST_MIN_HEIGHT } from "../../components/SidebarListPanel";
import DesktopChatDock from "../../components/DesktopChatDock";
import SidebarChat, { type DockChat } from "../../components/SidebarChat";
import MobileChatSheet from "../../components/MobileChatSheet";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useRailSwipe } from "../../ux/useRailSwipe";
import { captureSession, getSessionRevision, isDemoSession, subscribeToSessionChanges } from "../../api/client";
import MetaChats from "../smart-ux/MetaChats";
import { companyCategories } from "./company-exercises";
import { exerciseGuides as guias } from "./company-exercise-guides";
import NotebookCanvas from "./NotebookCanvas";
import {readTeamKnowledge, loadNotebookPage,saveNotebookPage,initializeAgntiaNotebook } from "../../api/company-notebook";
import { ApiError } from "../../api/client";
import FloatingDictation from "../../components/FloatingDictation";
import { resolveNotebookDrop } from "./notebook-dictation-target";
import { createHistory,commitPage,undoPage,redoPage,insertDictation,withAnswerSpaces,type PageHistory,type NotebookPage,type DictationTarget } from "./notebook-model";
import "./company-notebook.css";
const exerciseGuides = datosDe(guias);

export interface CompanyNotebookProps {
  onClose: () => void;
  chat: DockChat;
  tenantLabel: string;
  actorId?: string;
  onOpenFullChat: () => void;
  onOpenSettings: () => void;
  onOpenWorkspaces: () => void;
  threads: ReadonlyArray<{id:string;title:string}>;
  activeThreadId: string | null;
  onSelectThread: (id:string) => void;
  onNewThread: () => void;
}

const categoryIcons = {informacion:BookOpen,identidad:Fingerprint,objetivos:Target,relaciones:Handshake,equipo:Users,procesos:Workflow,recursos:Boxes,resultados:ChartNoAxesCombined};

const examples = [
  txt("Conocer nuestra empresa"),txt("Historia del negocio"),txt("Preparar la misión"),
  txt("Revisar la marca"),txt("Plan del trimestre"),txt("Objetivos de esta semana"),
  txt("Entrevista con el equipo"),txt("Organigrama"),txt("Revisar clientes"),
  txt("Proveedores"),txt("Preparar un procedimiento"),txt("Ideas de marketing"),
  txt("Herramientas de trabajo"),txt("Revisar indicadores"),txt("Puesta a punto digital"),
].map((title,index)=>({id:"demo-"+(index+1),title,preview:txt("Ejemplo de conversación")}));

export default function CompanyNotebook(props:CompanyNotebookProps) {
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  return <ScopedNotebook key={revision} {...props}/>;
}
function ScopedNotebook({onClose,chat,tenantLabel,actorId,onOpenFullChat,onOpenSettings,onOpenWorkspaces,threads,activeThreadId,onSelectThread,onNewThread}:CompanyNotebookProps) {
  const [session]=useState(captureSession);
  const demo=isDemoSession();
  const mobile=useMediaQuery("(max-width: 900px)");
  const [categoryId,setCategoryId]=useState(companyCategories[0].id);
  const [selection,setSelection]=useState<Record<string,string>>({});
  // Demo remains session-only; live pages require a verified remote revision.
  const [pages,setPages]=useState<Record<string,PageHistory>>({});
  const [saved,setSaved]=useState<Record<string,{version:number;signature:string}>>({});
  const [errors,setErrors]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState<Record<string,boolean>>({});
  const inflight=useRef(new Set<string>());
  const [retry,setRetry]=useState(0);
  const [initializing,setInitializing]=useState(false);
  const [initializationMessage,setInitializationMessage]=useState("");
  const initializationLock=useRef(false);
  const [conflicts,setConflicts]=useState<Record<string,boolean>>({});
  const [recovering,setRecovering]=useState<Record<string,boolean>>({});
  const surface=useRef<HTMLElement>(null);
  const [dictationTarget,setDictationTarget]=useState<DictationTarget|null>(null);
  const [rail,setRail]=useState(false);
  const [activePanel,setActivePanel]=useState<"exercises"|"chats">("chats");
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
  const starter=():NotebookPage=>({blocks:[{id:"guide-intro",kind:"text",text:guide.intro},...guide.questions.flatMap((text,index)=>[{id:"guide-question-"+index,kind:"heading" as const,text},{id:"guide-answer-"+index,kind:"text" as const,text:""}])]});
  const history=pages[exercise.id]??createHistory(starter());
  const id=exercise.id;
  useEffect(()=>{scrollRef.current?.scrollTo({top:0});},[id]);
  const ready=demo||Boolean(saved[id]);
  const dirty=ready&&!demo&&JSON.stringify(history.present)!==saved[id]?.signature;
  useEffect(()=>{
    if(demo||saved[id]||initializing)return;
    let active=true;
    setErrors(p=>({...p,[id]:""}));
    loadNotebookPage(id).then(record=>{
      if(!active||!session.isCurrent())return;
      const page=record.blocks?{blocks:record.blocks}:starter();
      setPages(p=>({...p,[id]:createHistory(withAnswerSpaces(page))}));
      setSaved(p=>({...p,[id]:{version:record.version,signature:JSON.stringify(withAnswerSpaces(page))}}));
    }).catch(e=>{if(active&&session.isCurrent())setErrors(p=>({...p,[id]:e instanceof Error?e.message:txt("No se pudo cargar")}));});
    return ()=>{active=false;};
  },[id,demo,retry,session,saved,initializing]);
  // MI_EMPRESA_VIVA_V1 - el equipo lee lo guardado unos segundos después; se comprueba, no se supone.
  const [known,setKnown]=useState<Record<string,number>>({});
  const savedVersion=saved[id]?.version??0;
  useEffect(()=>{
    if(demo||savedVersion<1||(known[id]??0)>=savedVersion)return;
    const c=new AbortController();
    const check=()=>readTeamKnowledge(c.signal).then(r=>{if(session.isCurrent())setKnown(Object.fromEntries(r.exercises.map(e=>[e.id,e.version])));}).catch(()=>{});
    const timers=[0,8000,25000].map(ms=>window.setTimeout(()=>void check(),ms));
    return ()=>{c.abort();timers.forEach(t=>window.clearTimeout(t));};
  },[demo,id,savedVersion,session,(known[id]??0)>=savedVersion]);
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
      setErrors(p=>({...p,[pageId]:conflict?txt("Otra sesión guardó una versión diferente. Tu borrador sigue aquí."):e instanceof Error?e.message:txt("No se pudo guardar")}));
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
    if(!session.isCurrent()||inflight.current.has(id)||!window.confirm(txt("¿Cargar la versión guardada y descartar este borrador? Puedes descargarlo antes.")))return;
    inflight.current.add(id);setBusy(p=>({...p,[id]:true}));setRecovering(p=>({...p,[id]:true}));
    try{
      const record=await loadNotebookPage(id);
      if(!session.isCurrent())return;
      const page=record.blocks?{blocks:record.blocks}:starter();
      setPages(p=>({...p,[id]:createHistory(withAnswerSpaces(page))}));
      setSaved(p=>({...p,[id]:{version:record.version,signature:JSON.stringify(withAnswerSpaces(page))}}));
      setErrors(p=>({...p,[id]:""}));setConflicts(p=>({...p,[id]:false}));setDictationTarget(null);
    }catch(e){if(session.isCurrent())setErrors(p=>({...p,[id]:e instanceof Error?e.message:txt("No se pudo recuperar")}));}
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
  const initialize=async()=>{
    if(demo||session.session?.tenantId!=="agntia"||!session.isCurrent()||unsaved||initializationLock.current)return;
    initializationLock.current=true;setInitializing(true);setInitializationMessage("");
    try{
      const result=await initializeAgntiaNotebook();
      if(!session.isCurrent())return;
      setPages({});setSaved({});setErrors({});setConflicts({});setDictationTarget(null);
      setInitializationMessage(result.created+" ejercicios incorporados; "+result.existing+" existentes conservados.");
    }catch(e){if(session.isCurrent())setInitializationMessage(e instanceof Error?e.message:txt("No se pudo completar; puedes reintentar sin sobrescribir páginas."));}
    finally{initializationLock.current=false;if(session.isCurrent())setInitializing(false);}
  };
  const updateHistory=(fn:(h:PageHistory)=>PageHistory)=>{
    const id=exercise.id;
    if(!session.isCurrent()||!ready||recovering[id]||initializationLock.current)return;
    setPages(previous=>({...previous,[id]:fn(previous[id]??createHistory(starter()))}));
  };
  const editPage=(page:NotebookPage)=>updateHistory(h=>commitPage(h,page));
  const target=dictationTarget?.pageId===exercise.id&&history.present.blocks.some(b=>b.id===dictationTarget.blockId&&b.text===dictationTarget.original)?dictationTarget:null;
  const insertVoice=(destination:DictationTarget,text:string)=>{
    if(!session.isCurrent()||!ready||recovering[id]||destination.pageId!==exercise.id)return false;
    const next=insertDictation(exercise.id,history.present,destination,text);
    if(!next)return false;
    updateHistory(h=>{const valid=insertDictation(exercise.id,h.present,destination,text);return valid?commitPage(h,valid):h;});
    const changed=next.blocks.find(b=>b.id===destination.blockId);
    if(changed)setDictationTarget({...destination,start:destination.start+text.length,end:destination.start+text.length,original:changed.text});
    return true;
  };
  const leave=(action:()=>void)=>{if(!unsaved||window.confirm(txt("Hay cambios sin guardar. ¿Salir y perder los borradores pendientes?")))action();};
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
  const selectExercise=(id:string)=>{
    if(!category.exercises.some(e=>e.id===id))return;
    setSelection(previous=>({...previous,[category.id]:id}));
    if(mobile)closeRail();
  };
  const sample=examples.find(e=>e.id===exampleId);
  const contextualChat:DockChat={...chat,send:(text,attachment)=>{
    if(!session.isCurrent()||chat.streaming||chat.sendDisabled)return false;
    return chat.send((txt("Estoy en Mi Empresa, sección") + " ")+category.label+", ejercicio "+exercise.title+" ("+exercise.id+").\n\n"+text,attachment);
  }};
  return <div className="cn-root" data-chat-open={chatOpen} role="dialog" aria-modal="true" aria-label={txt("Mi Empresa")}>
    {mobile&&rail&&<button className="cn-scrim" aria-label={txt("Cerrar menú")} onClick={closeRail}/>}
    <aside ref={railRef} hidden={mobile&&!rail} className={"cn-rail"+(rail?" is-open":"")} aria-label={txt("Navegación de Mi Empresa")}>
      <header className="cn-brand"><BrandLockup/><span className="cn-brand-section">{txt("Mi Empresa")}</span><button className="cn-mobile" type="button" onClick={closeRail} aria-label={txt("Cerrar menú")}><X size={18}/></button></header>
      <div className="cn-lists" data-active-panel={activePanel}>
        <nav className="cn-categories v2-sidebar-nav" aria-label={txt("Categorías")}>
          {companyCategories.map(c=>{const Icon=categoryIcons[c.id];return <button type="button" key={c.id} className={"v2-nav-item"+(c.id===category.id?" active":"")} aria-current={c.id===category.id?"page":undefined} onClick={()=>{setCategoryId(c.id);setExampleId(null)}}><Icon className="v2-nav-icon" size={18}/><span className="cn-nav-label">{c.label}</span></button>})}
        </nav>
        <SidebarListPanel label={category.label} resize={{ storageKey: namespace + "_exercise_panel_height", initialHeight: 180, reservedHeight: SIDEBAR_LIST_MIN_HEIGHT, onStart: () => setActivePanel("exercises") }}>
          <MetaChats embedded key={category.id} namespace={namespace+"_exercises_"+category.id} readOnlyItems items={category.exercises.map(e=>({id:e.id,title:String(e.number).padStart(2,"0")+". "+e.title}))} active={exercise.id} onSelect={selectExercise} onRename={()=>{}}/>
        </SidebarListPanel>
        <SidebarListPanel label={demo?txt("Chats · ejemplos"):txt("Chats")} resize={{ storageKey: namespace + "_chat_panel_height", initialHeight: 180, reservedHeight: SIDEBAR_LIST_MIN_HEIGHT, onStart: () => setActivePanel("chats") }}>
          {demo
            ? <MetaChats embedded namespace={namespace+"_examples"} readOnlyItems items={examples} active={exampleId} onSelect={id=>{setExampleId(id);if(mobile)closeRail()}} onRename={()=>{}}/>
            : <MetaChats embedded namespace={namespace+"_threads"} readOnlyItems items={[...threads]} active={activeThreadId}
                onSelect={id=>{onSelectThread(id);setChatOpen(true);if(mobile)closeRail()}}
                onNew={()=>{onNewThread();setChatOpen(true);if(mobile)closeRail()}} onRename={()=>{}}/>}
        </SidebarListPanel>
      </div>
      <button className="cn-back" type="button" onClick={()=>leave(onOpenWorkspaces)}><PanelsTopLeft size={16}/>{" "}{txt("Workspaces")}</button>
      <button className="cn-back" type="button" onClick={()=>leave(onClose)}><ArrowLeft size={16}/>{" "}{txt("Volver a la app")}</button>
    </aside>
    <main className="cn-main" ref={surface} aria-hidden={mobile&&rail?true:undefined}>
      <header className="cn-top v2-topbar">
        <button ref={menuButton} type="button" className="cn-mobile" onClick={()=>setRail(true)} aria-expanded={rail} aria-label={txt("Abrir menú")}><Menu size={19}/></button>
        <span className="cn-breadcrumb"><span className="v2-status-pill">{tenantLabel}</span><span>{category.label} / {String(exercise.number).padStart(2,"0")}</span></span>
        <button className="v2-search-pill" type="button" onClick={()=>setChatOpen(v=>!v)} aria-expanded={chatOpen} aria-label={txt("Chat transversal")}><MessageSquare size={18}/><span>{txt("Chat")}</span></button>
      </header>
      <div className="cn-scroll" ref={scrollRef}><article className="cn-page"><small>{txt("Ejercicio")}{" "}{String(exercise.number).padStart(2,"0")}</small><h1>{exercise.title}</h1>{!demo&&session.session?.tenantId==="agntia"&&<div className="cn-recovery"><button type="button" disabled={initializing||unsaved} onClick={()=>void initialize()}>{initializing?txt("Incorporando respuestas…"):txt("Incorporar respuestas de AgntiaPro")}</button>{initializationMessage&&<p role="status">{initializationMessage}</p>}</div>}{ready&&!recovering[id]&&!initializing?<NotebookCanvas key={exercise.id} pageId={exercise.id} page={history.present} onChange={editPage} onUndo={()=>updateHistory(undoPage)} onRedo={()=>updateHistory(redoPage)} canUndo={history.past.length>0} canRedo={history.future.length>0} onTargetChange={setDictationTarget}/>:<p role="status">{recovering[id]?txt("Recuperando documento…"):errors[id]||txt("Cargando documento…")}</p>}{ready&&<small role="status">{demo?txt("Demo · borrador de sesión"):busy[id]?txt("Guardando…"):errors[id]|| (dirty?txt("Cambios pendientes"):saved[id]?.version===0?txt("Documento inicial"):(known[id]??0)>=savedVersion?txt("Guardado · tu equipo ya lo sabe"):txt("Guardado"))}</small>}{!demo&&errors[id]&&<div className="cn-recovery">{ready&&<button type="button" onClick={copyDraft}>{txt("Descargar borrador")}</button>}{conflicts[id]?<button type="button" disabled={busy[id]} onClick={()=>void recover()}>{txt("Cargar versión guardada")}</button>:<button type="button" disabled={busy[id]} onClick={()=>ready?void save(id):setRetry(v=>v+1)}>{txt("Reintentar")}</button>}</div>}</article></div>
      <FloatingDictation surface={surface} target={ready&&!recovering[id]&&!initializing?target:null} onTarget={setDictationTarget} resolveDrop={(x,y)=>ready&&!recovering[id]&&!initializing&&surface.current?resolveNotebookDrop(surface.current,exercise.id,x,y):null} onInsert={insertVoice}/>
      {sample&&<section className="cn-example" aria-label={txt("Conversación de demostración")}>
        <header><strong>{sample.title}</strong><button type="button" onClick={()=>setExampleId(null)} aria-label={txt("Cerrar ejemplo")}><X size={16}/></button></header>
        <p>{txt("Conversación de ejemplo. No es un hilo real ni contiene datos de tu empresa.")}</p>
      </section>}
    </main>
    {!mobile&&chatOpen&&<aside className="cn-chat"><DesktopChatDock side="right"><SidebarChat chat={contextualChat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onNewChat={onNewThread} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/></DesktopChatDock></aside>}
    {mobile&&chatOpen&&!rail&&<MobileChatSheet chat={contextualChat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onNewChat={onNewThread} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/>}
  </div>;
}
