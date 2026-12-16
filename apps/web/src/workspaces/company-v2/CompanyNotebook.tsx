import type { ChatNavigationContext } from "../../api/chat-navigation";
import { useState, useSyncExternalStore, useEffect, useRef } from "react";
import { ArrowLeft, Menu, MessageSquare, X, BookOpen, Fingerprint, Target, Handshake, Users, Workflow, Boxes, ChartNoAxesCombined } from "lucide-react";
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
import { exerciseGuides } from "./company-exercise-guides";
import NotebookCanvas from "./NotebookCanvas";
import { loadNotebookPage,saveNotebookPage,initializeAgntiaNotebook,NotebookVersionConflict } from "../../api/company-notebook";
import MethodConfirmationPanel from "./MethodConfirmationPanel";
import DefinitionReviewPanel from "./DefinitionReviewPanel";
import OperationInspector from "./OperationInspector";
import FloatingDictation from "../../components/FloatingDictation";
import { resolveNotebookDrop } from "./notebook-dictation-target";
import { createHistory,commitPage,undoPage,redoPage,insertDictation,withAnswerSpaces,type PageHistory,type NotebookPage,type DictationTarget } from "./notebook-model";
import {readDraft,writeDraft,notebookSource} from "./notebook-draft";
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
  return <ScopedNotebook key={JSON.stringify([revision,props.actorId])} {...props}/>;
}
function ScopedNotebook({onClose,chat,tenantLabel,actorId,onOpenFullChat,onOpenSettings}:CompanyNotebookProps) {
  const [session]=useState(captureSession);
  const demo=isDemoSession();
  const tenant=session.session?.tenantId;
  const draftScope=!demo&&tenant&&actorId?{tenant,actor:actorId}:null;
  const [storageFailed,setStorageFailed]=useState(false);
  const [restored,setRestored]=useState<Record<string,boolean>>({});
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
    if(demo||!draftScope||saved[id]||initializing)return;
    let active=true;
    setErrors(p=>({...p,[id]:""}));
    loadNotebookPage(id).then(record=>{
      if(!active||!session.isCurrent())return;
      const page=withAnswerSpaces(record.blocks?{blocks:record.blocks}:starter());
      const draft=draftScope?readDraft(draftScope.tenant,draftScope.actor,id):null;
      const different=draft&&JSON.stringify(draft.page)!==JSON.stringify(page);
      setPages(p=>({...p,[id]:createHistory(different?draft.page:page)}));
      setSaved(p=>({...p,[id]:{version:record.version,signature:JSON.stringify(page)}}));
      if(different){
        // Recovery never silently writes: even a matching base requires explicit confirmation.
        const conflict=draft.baseVersion!==record.version;
        setRestored(p=>({...p,[id]:true}));
        setConflicts(p=>({...p,[id]:conflict}));
        setErrors(p=>({...p,[id]:conflict?"La versión guardada cambió. Tu borrador recuperado sigue aquí.":"Borrador recuperado. Revisa y pulsa Guardar borrador."}));
      }
    }).catch(e=>{if(active&&session.isCurrent())setErrors(p=>({...p,[id]:e instanceof Error?e.message:"No se pudo cargar"}));});
    return ()=>{active=false;};
  },[id,demo,retry,session,saved,initializing,tenant,actorId]);
  const save=async(pageId:string)=>{
    const base=saved[pageId],page=pages[pageId]?.present;
    if(demo||!base||!page||conflicts[pageId]||inflight.current.has(pageId)||!session.isCurrent())return;
    const signature=JSON.stringify(page);
    if(signature===base.signature)return;
    inflight.current.add(pageId);setBusy(p=>({...p,[pageId]:true}));setErrors(p=>({...p,[pageId]:""}));
    try{
      const result=await saveNotebookPage(pageId,base.version,page);
      if(!session.isCurrent())return;
      setSaved(p=>({...p,[pageId]:{version:result.version,signature}}));
      setConflicts(p=>({...p,[pageId]:false}));
      setRestored(p=>({...p,[pageId]:false}));
    }catch(e){if(session.isCurrent()){
      const conflict=e instanceof NotebookVersionConflict;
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
      const page=withAnswerSpaces(record.blocks?{blocks:record.blocks}:starter());
      setPages(p=>({...p,[id]:createHistory(page)}));
      setSaved(p=>({...p,[id]:{version:record.version,signature:JSON.stringify(page)}}));
      setErrors(p=>({...p,[id]:""}));setConflicts(p=>({...p,[id]:false}));setRestored(p=>({...p,[id]:false}));setDictationTarget(null);
    }catch(e){if(session.isCurrent())setErrors(p=>({...p,[id]:e instanceof Error?e.message:"No se pudo recuperar"}));}
    finally{inflight.current.delete(id);if(session.isCurrent()){setBusy(p=>({...p,[id]:false}));setRecovering(p=>({...p,[id]:false}));}}
  };
  useEffect(()=>{
    if(demo)return;
    const pending=Object.keys(pages).filter(k=>saved[k]&&JSON.stringify(pages[k].present)!==saved[k].signature&&!busy[k]&&!errors[k]&&!conflicts[k]&&!restored[k]);
    if(!pending.length)return;
    const timer=window.setTimeout(()=>{pending.forEach(k=>void save(k));},700);
    return ()=>window.clearTimeout(timer);
  },[pages,saved,busy,errors,conflicts,restored,demo]);
  useEffect(()=>{
    if(!draftScope||!session.isCurrent())return;
    for(const [pageId,h] of Object.entries(pages)){
      const base=saved[pageId];if(!base)continue;
      // Preserve original version on conflict, not the newer remote base.
      const prior=readDraft(draftScope.tenant,draftScope.actor,pageId);
      const draft=JSON.stringify(h.present)===base.signature?null:{baseVersion:conflicts[pageId]?(prior?.baseVersion??base.version):base.version,page:h.present};
      if(!writeDraft(draftScope.tenant,draftScope.actor,pageId,draft))setStorageFailed(true);
    }
  },[pages,saved,conflicts,tenant,actorId,session]);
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
      setPages({});setSaved({});setErrors({});setConflicts({});setRestored({});setDictationTarget(null);
      setInitializationMessage(result.created+" ejercicios incorporados; "+result.existing+" existentes conservados.");
    }catch(e){if(session.isCurrent())setInitializationMessage(e instanceof Error?e.message:"No se pudo completar; puedes reintentar sin sobrescribir páginas.");}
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
  const leave=(action:()=>void)=>{if(!unsaved||window.confirm(storageFailed||demo?"Hay cambios sin guardar. ¿Salir y perder los borradores pendientes?":"Hay cambios sin guardar. ¿Salir? Los borradores recuperables permanecen en esta pestaña."))action();};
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
  const source = !demo && ready && !dirty && !recovering[id] && !busy[id] && !conflicts[id]
    ? notebookSource(id,saved[id]?.version??0) : null;
  const navigationContext:ChatNavigationContext={
    surfaceId:"company",sectionId:category.id,exerciseId:exercise.id,
    ...(source?{resource:{id:source.id,revision:String(source.revision)}}:{}),
  };
  const contextualChat:DockChat={...chat,navigationContext,send:(text,attachment)=>{
    if(!session.isCurrent()||chat.streaming||chat.sendDisabled)return;
    chat.send(text,attachment,navigationContext);
  }};
  return <div className="cn-root" data-chat-open={chatOpen} role="dialog" aria-modal="true" aria-label="Mi Empresa">
    {mobile&&rail&&<button className="cn-scrim" aria-label="Cerrar menú" onClick={closeRail}/>}
    <aside ref={railRef} hidden={mobile&&!rail} className={"cn-rail"+(rail?" is-open":"")} aria-label="Navegación de Mi Empresa">
      <header className="cn-brand"><BrandLockup/><span className="cn-brand-section">Mi Empresa</span><button className="cn-mobile" type="button" onClick={closeRail} aria-label="Cerrar menú"><X size={18}/></button></header>
      <div className="cn-lists">
        <div className="cn-lists-top">
          <nav className="cn-categories v2-sidebar-nav" aria-label="Categorías">
            {companyCategories.map(c=>{const Icon=categoryIcons[c.id];return <button type="button" key={c.id} className={"v2-nav-item"+(c.id===category.id?" active":"")} aria-current={c.id===category.id?"page":undefined} onClick={()=>{setCategoryId(c.id);setExampleId(null)}}><Icon className="v2-nav-icon" size={18}/><span className="cn-nav-label">{c.label}</span></button>})}
          </nav>
          <SidebarListPanel label={category.label} resize={{ storageKey: namespace + "_exercise_panel_height", initialHeight: 180 }}>
            <MetaChats embedded key={category.id} namespace={namespace+"_exercises_"+category.id} readOnlyItems items={category.exercises.map(e=>({id:e.id,title:String(e.number).padStart(2,"0")+". "+e.title}))} active={exercise.id} onSelect={selectExercise} onRename={()=>{}}/>
          </SidebarListPanel>
        </div>
        <SidebarListPanel label="Chats · ejemplos" search resize={{ storageKey: namespace + "_chat_panel_height", initialHeight: 180, reservedHeight: SIDEBAR_LIST_MIN_HEIGHT }}>
          <MetaChats embedded namespace={namespace+"_examples"} readOnlyItems items={examples} active={exampleId} onSelect={id=>{setExampleId(id);if(mobile)closeRail()}} onRename={()=>{}}/>
        </SidebarListPanel>
      </div>
      <button className="cn-back" type="button" onClick={()=>leave(onClose)}><ArrowLeft size={16}/> Volver a la app</button>
    </aside>
    <main className="cn-main" ref={surface} aria-hidden={mobile&&rail?true:undefined}>
      <header className="cn-top v2-topbar">
        <button ref={menuButton} type="button" className="cn-mobile" onClick={()=>setRail(true)} aria-expanded={rail} aria-label="Abrir menú"><Menu size={19}/></button>
        <span className="cn-breadcrumb"><span className="v2-status-pill">{tenantLabel}</span><span>{category.label} / {String(exercise.number).padStart(2,"0")}</span></span>
        <button className="v2-search-pill" type="button" onClick={()=>setChatOpen(v=>!v)} aria-expanded={chatOpen} aria-label="Chat transversal"><MessageSquare size={18}/><span>Chat</span></button>
      </header>
      <div className="cn-scroll" ref={scrollRef}><article className="cn-page"><small>Ejercicio {String(exercise.number).padStart(2,"0")}</small><h1>{exercise.title}</h1>{!demo&&session.session?.tenantId==="agntia"&&<div className="cn-recovery"><button type="button" disabled={initializing||unsaved} onClick={()=>void initialize()}>{initializing?"Incorporando respuestas…":"Incorporar respuestas de AgntiaPro"}</button>{initializationMessage&&<p role="status">{initializationMessage}</p>}</div>}{ready&&!recovering[id]&&!initializing?<NotebookCanvas key={exercise.id} pageId={exercise.id} page={history.present} onChange={editPage} onUndo={()=>updateHistory(undoPage)} onRedo={()=>updateHistory(redoPage)} canUndo={history.past.length>0} canRedo={history.future.length>0} onTargetChange={setDictationTarget}/>:<p role="status">{recovering[id]?"Recuperando documento…":errors[id]||"Cargando documento…"}</p>}{ready&&<small role="status">{demo?"Demo · borrador de sesión":busy[id]?"Guardando…":errors[id]|| (dirty?"Cambios pendientes":saved[id]?.version===0?"Documento inicial":"Guardado · v"+saved[id]?.version)}</small>}{!demo&&errors[id]&&<div className="cn-recovery">{ready&&<button type="button" onClick={copyDraft}>Descargar borrador</button>}{conflicts[id]?<button type="button" disabled={busy[id]} onClick={()=>void recover()}>Cargar versión guardada</button>:<button type="button" disabled={busy[id]} onClick={()=>ready?void save(id):setRetry(v=>v+1)}>{ready?"Guardar borrador":"Reintentar"}</button>}</div>}{!demo&&ready&&!dirty&&!busy[id]&&!conflicts[id]&&!recovering[id]&&(saved[id]?.version??0)>0&&<DefinitionReviewPanel key={id+":"+saved[id].version} exerciseId={id} revision={saved[id].version}/>}{source&&<MethodConfirmationPanel key={"method:"+id+":"+source.revision} exerciseId={id} revision={source.revision} blocks={history.present.blocks}/>}
        {!demo&&category.id==="procesos"&&<OperationInspector/>}{storageFailed&&<p role="status">No se pudo conservar el borrador en esta pestaña. Descárgalo antes de salir.</p>}</article></div>
      <FloatingDictation surface={surface} target={ready&&!recovering[id]&&!initializing?target:null} onTarget={setDictationTarget} resolveDrop={(x,y)=>ready&&!recovering[id]&&!initializing&&surface.current?resolveNotebookDrop(surface.current,exercise.id,x,y):null} onInsert={insertVoice}/>
      {sample&&<section className="cn-example" aria-label="Conversación de demostración">
        <header><strong>{sample.title}</strong><button type="button" onClick={()=>setExampleId(null)} aria-label="Cerrar ejemplo"><X size={16}/></button></header>
        <p>Conversación de ejemplo. No es un hilo real ni contiene datos de tu empresa.</p>
      </section>}
    </main>
    {!mobile&&chatOpen&&<aside className="cn-chat"><DesktopChatDock side="right"><SidebarChat chat={contextualChat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/></DesktopChatDock></aside>}
    {mobile&&chatOpen&&!rail&&<MobileChatSheet chat={contextualChat} tenantLabel={tenantLabel} onClose={()=>setChatOpen(false)} onOpenFullChat={()=>leave(onOpenFullChat)} onOpenSettings={()=>leave(onOpenSettings)}/>}
  </div>;
}
