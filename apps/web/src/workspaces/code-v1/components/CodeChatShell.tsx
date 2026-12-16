import { codeTargetKey } from "../studio-context";
import { uploadFile } from "../../../api/files";
import type { ChatAttachment } from "../../../types/api";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, X, Plus, Settings, MessageSquare, Github, ArrowLeft, ShieldCheck } from "lucide-react";
import { CodeComposer, CodeModelSelect, previewModels, type CodeEngine } from "./CodeComposer";
import { CodePermissions } from "./CodePermissions";
import { CodePolicyStudio, emptyCodePolicy } from "./CodePolicyStudio";
import { useCodeLive } from "../hooks/useCodeLive";
import { CodeMessage, ApprovalCard } from "./CodeMessage";
import { useCodePreview } from "../hooks/useCodePreview";
import { CodeBrand } from "./CodeBrand";
import { CodeConversationStudio } from "./CodeConversationStudio";
import { CodeExecutionStudio } from "./CodeExecutionStudio";
import { CodeEditorStudio, type DraftFile } from "./CodeEditorStudio";
import { CodeReviewStudio } from "./CodeReviewStudio";
import { CodeCampaignStudio } from "./CodeCampaignStudio";
import { CodeRepositoryStudio, type CodeTargetDraft } from "./CodeRepositoryStudio";
import "../styles/code-shell.css";

async function uploadCodeFile(file:File):Promise<ChatAttachment>{
 const uploaded=await uploadFile(file);
 return {id:uploaded.id,name:uploaded.name,size:uploaded.size};
}
const thinkingLabels = ["Pensando…", "Preparando la respuesta…", "Sigo trabajando…"];

function CodeThinking({ sending }: { sending: boolean }) {
 const [label,setLabel]=useState(0);
 useEffect(()=>{
  if(sending)return;
  const timer=window.setInterval(()=>setLabel(value=>(value+1)%thinkingLabels.length),3400);
  return ()=>window.clearInterval(timer);
 },[sending]);
 return <div className="agcode-thinking" role="status">
  <CodeBrand size={30}/>
  <span key={sending?"sending":label}>{sending?"Enviando…":thinkingLabels[label]}</span>
 </div>;
}

function CodeRunConsent({openHands,contributor,onCancel,onConfirm}:{
 openHands:boolean;contributor:boolean;onCancel:()=>void;onConfirm:()=>void;
}){
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const element=dialog.current;
  element?.showModal();
  return ()=>element?.close();
 },[]);
 return <dialog ref={dialog} className="agcode-permissions agcode-consent"
  aria-labelledby="agcode-consent-title" aria-describedby="agcode-consent-description"
  onCancel={event=>{event.preventDefault();onCancel();}}>
  <header className="agcode-perm-head">
   <div className="agcode-row"><ShieldCheck size={24}/><h2 id="agcode-consent-title">{openHands?"Autorizar OpenHands":"Consentimiento Contributor"}</h2></div>
   <button className="agcode-icon" onClick={onCancel} aria-label="Cerrar autorización"><X size={20}/></button>
  </header>
  <div className="agcode-perm-body" id="agcode-consent-description">
   {openHands&&<p>OpenHands podrá ejecutar acciones de forma autónoma en el espacio de trabajo durante este envío.</p>}
   {contributor&&<p>Al continuar aceptas el tratamiento de datos del programa Contributor para este envío.</p>}
  </div>
  <footer className="agcode-perm-footer">
   <button className="agcode-consent-cancel" onClick={onCancel} autoFocus>Cancelar</button>
   <button onClick={onConfirm}>Autorizar y enviar</button>
  </footer>
 </dialog>;
}

export interface CanonicalCodeChat { panel:ReactNode; threads:readonly {id:string;title:string}[]; activeId:string|null; onSelect:(id:string)=>void; onNew:()=>void }
export function CodeChatShell({onClose,live=false,recoveryScope,canonical}:{onClose:()=>void;live?:boolean;recoveryScope?:{tenantId:string;actorId:string};canonical?:CanonicalCodeChat}) {
 const [rail,setRail]=useState(false);
 const [studio,setStudio]=useState<"campaigns"|"repositories"|"conversations"|"policy"|"editor"|"execution"|"review"|null>(null);
 const [policyDraft,setPolicyDraft]=useState(emptyCodePolicy);
 const [filesByTarget,setFilesByTarget]=useState<Record<string,DraftFile[]>>({});
 const [target,setTarget]=useState<CodeTargetDraft|null>(null);
 const [desktopRail,setDesktopRail]=useState(true);
 const [settings,setSettings]=useState(false);
 const [consent,setConsent]=useState<{attachments:readonly {id:string}[];session:string|null;draft:string;engine:string;model:string;auto:boolean}|null>(null);
 const [composerEpoch,setComposerEpoch]=useState(0);
 const composerGeneration=useRef(0);
 const auto=false;
 const [chrome,setChrome]=useState(true);
 const chromeTimer=useRef<number>();
 const menuRef=useRef<HTMLButtonElement>(null);
 const railRef=useRef<HTMLElement>(null);
 const scrollRef=useRef<HTMLElement>(null);
 const stickToBottom=useRef(true);
 const preview=useCodePreview();
 const remote=useCodeLive(live,recoveryScope);
 const {chats,active,setActive,draft,setDraft,selection,setSelection,current}=live?remote:preview;
 const connected=live&&remote.connected;
 const models=live?remote.models:previewModels;
 const model=models.find(item=>item.id===selection.model);
 const state=live?remote.state:"idle";
 const busy=state==="running"||state==="continuing"||state==="approval";
 const messageCount=current?.messages.length??0;
 const reply=current?.messages.at(-1);
 const thinking=busy&&state!=="approval"&&(remote.submitting||reply?.role!=="assistant");
 const canSend=!live||remote.canSend&&!!model?.configured&&model.engines.includes(selection.engine);

 function showChrome(){
  window.clearTimeout(chromeTimer.current);
  setChrome(true);
  chromeTimer.current=window.setTimeout(()=>setChrome(false),2000);
 }
 useEffect(()=>()=>window.clearTimeout(chromeTimer.current),[]);
 useEffect(()=>{
  if(!busy)return;
  window.clearTimeout(chromeTimer.current);
  setChrome(false);
 },[busy]);
 useEffect(()=>{
  if(!rail)return;
  railRef.current?.querySelector<HTMLButtonElement>(".agcode-rail-close")?.focus();
  return ()=>menuRef.current?.focus();
 },[rail]);
 useEffect(()=>{
  const media=window.matchMedia("(max-width:767px)");
  const change=()=>setRail(false);
  media.addEventListener("change",change);
  return ()=>media.removeEventListener("change",change);
 },[]);
 useEffect(()=>{
  if(!rail)return;
  const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setRail(false)};
  window.addEventListener("keydown",close);
  return ()=>window.removeEventListener("keydown",close);
 },[rail]);
 useEffect(()=>{
  const main=scrollRef.current;
  if(main&&stickToBottom.current)main.scrollTop=main.scrollHeight;
 },[messageCount,reply?.text,thinking]);

 function openChat(id:string|null){
  setStudio(null);
  composerGeneration.current+=1;
  stickToBottom.current=true;
  setConsent(null);
  setComposerEpoch(n=>n+1);
  setActive(id);
  if(!live && id!==null){const saved=preview.chats.find(c=>c.id===id);if(saved)setTarget(saved.target);}
  const conversation=chats.find(chat=>chat.id===id);
  if(conversation)setSelection(conversation.selection);
  setRail(false);
 }
 function send(approved=false,attachment?:{id:string}|readonly {id:string}[]){
  const attachments:readonly {id:string}[]=attachment?(Array.isArray(attachment)?attachment:[attachment as {id:string}]):[];
  if(!canSend||(!draft.trim()&&!attachments.length))return;
  if(live&&!approved&&(remote.needsOpenHands||remote.needsContributor)){
   setConsent({attachments:[...attachments],session:active,draft,engine:selection.engine,model:selection.model,auto});
   return;
  }
  stickToBottom.current=true;
  if(document.activeElement instanceof HTMLTextAreaElement)document.activeElement.blur();
  if(live){
   const generation=composerGeneration.current;
   void remote.submit(auto,{trustedHeadless:approved&&remote.needsOpenHands,contributorConsent:approved&&remote.needsContributor},attachments).then(accepted=>{if(accepted&&generation===composerGeneration.current)setComposerEpoch(n=>n+1);});
  }else preview.submit(target);
 }

 return <div className="agcode-shell" role="region" aria-label="Agntia Code">
  {rail&&<button className="agcode-scrim" aria-label="Cerrar menú" onClick={()=>setRail(false)}/>}
  <aside ref={railRef} id="agcode-navigation" className={"agcode-rail"+(rail?" agcode-mobile-open":"")+(desktopRail?"":" agcode-desktop-hidden")}>
   <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2></div><button className="agcode-icon agcode-rail-close" aria-label="Cerrar menú" onClick={()=>setRail(false)}><X/></button></div>
   <div className="agcode-card agcode-row"><Github size={21}/><div className="agcode-grow"><strong>Repositorio</strong><div className="agcode-muted">{live?remote.checkout||"Sin repositorio conectado":target?target.repository+" · "+target.branch:"Vista previa"}</div></div></div>
   {canonical?<nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>{canonical.onNew();setStudio(null);setRail(false);}}><Plus size={19}/> Nueva conversación</button><strong>Chats ({canonical.threads.length})</strong>{canonical.threads.map(chat=><button key={chat.id} aria-current={canonical.activeId===chat.id?"page":undefined} onClick={()=>{canonical.onSelect(chat.id);setStudio(null);setRail(false);}}><MessageSquare size={18}/><span className="agcode-chat-title">{chat.title}</span></button>)}</nav>:<nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>openChat(null)}><Plus size={19}/> Nueva conversación</button><strong>Chats ({chats.length})</strong>{chats.map(chat=><button key={chat.id} aria-current={active===chat.id?"page":undefined} onClick={()=>openChat(chat.id)}><MessageSquare size={18}/><span className="agcode-chat-title">{chat.title}</span></button>)}</nav>}
   {!live&&<nav className="agcode-nav" aria-label="Herramientas de construcción"><button type="button" aria-pressed={studio==="campaigns"} onClick={()=>{setStudio(v=>v==="campaigns"?null:"campaigns");setRail(false);}}>Campañas y macroturnos</button><button type="button" aria-pressed={studio==="repositories"} onClick={()=>{setStudio(v=>v==="repositories"?null:"repositories");setRail(false);}}>Repositorios y ramas</button><button type="button" aria-pressed={studio==="conversations"} disabled={!!canonical} onClick={()=>{setStudio(v=>v==="conversations"?null:"conversations");setRail(false);}}>Historial de conversaciones</button><button type="button" aria-pressed={studio==="editor"} onClick={()=>{setStudio(v=>v==="editor"?null:"editor");setRail(false);}}>Editor de código</button><button type="button" aria-pressed={studio==="execution"} onClick={()=>{setStudio(v=>v==="execution"?null:"execution");setRail(false);}}>Terminal y ejecuciones</button><button type="button" aria-pressed={studio==="review"} onClick={()=>{setStudio(v=>v==="review"?null:"review");setRail(false);}}>Revisión y entrega</button></nav>}
   <div className="agcode-grow"/><div className="agcode-card"><strong>{live?(connected?"Computer conectado":"Computer sin conectar"):canonical?"Chat canónico · herramientas locales":"Demo"}</strong>{live&&remote.executionBusy&&<p className="agcode-muted">Ejecución activa</p>}</div>
   <button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/> Volver a la app</button>
  </aside>
  <section className="agcode-stage" onPointerDown={showChrome} onFocusCapture={showChrome}>
   <header className="agcode-top" data-quiet={!!current&&!chrome&&!rail&&!settings}>
    <button ref={menuRef} className="agcode-icon" aria-label="Alternar menú" aria-controls="agcode-navigation"
     onClick={()=>{if(window.matchMedia("(max-width:767px)").matches)setRail(value=>!value);else setDesktopRail(value=>!value);}}><Menu size={23}/></button>
    <button className="agcode-icon" aria-label="Configuración" onClick={()=>{if(live)setSettings(true);else setStudio(v=>v==="policy"?null:"policy");}}><Settings size={22}/></button>
   </header>
   {canonical?<div hidden={!!studio} style={{display:studio?"none":"flex",flex:"1 1 0",minHeight:0,flexDirection:"column"}}>{canonical.panel}</div>:<main className="agcode-main" hidden={!!studio} style={studio?{display:"none"}:undefined} ref={scrollRef} onScroll={event=>{
    const main=event.currentTarget;
    stickToBottom.current=main.scrollHeight-main.scrollTop-main.clientHeight<80;
   }}>
    {current?<div className="agcode-thread">
     {current.messages.map(message=><CodeMessage key={message.id} message={message}/>)}
     {!live&&<p className="agcode-muted">Vista previa temporal. No se ha guardado en Computer.</p>}
     {live&&remote.approvals.map(request=><ApprovalCard key={request.id} request={request} onDecision={remote.decide}/>)}
     {thinking&&<CodeThinking sending={remote.submitting}/>}
    </div>:<div className="agcode-welcome"><CodeBrand size={92}/><h1>Agntia Code</h1></div>}
   </main>}
   {!live&&<div hidden={studio!=="campaigns"} style={{flex:"1 1 0",minHeight:0,overflow:"auto",display:studio==="campaigns"?"block":"none"}}><CodeCampaignStudio target={target} onTarget={setTarget} connected={!!canonical&&studio==="campaigns"}/></div>}
   {!live&&<div hidden={studio!=="repositories"} style={{flex:"1 1 0",minHeight:0,overflow:"auto",display:studio==="repositories"?"block":"none"}}><CodeRepositoryStudio target={target} onTarget={setTarget} authenticated={!!canonical}/></div>}
   {!live&&<div hidden={studio!=="conversations"} style={{flex:"1 1 0",minHeight:0,overflow:"auto",display:studio==="conversations"?"block":"none"}}><CodeConversationStudio chats={preview.chats} drafts={preview.drafts} onOpen={openChat}/></div>}
   {!live&&<div hidden={studio!=="policy"} style={{flex:"1 1 0",minHeight:0,overflow:"auto",display:studio==="policy"?"block":"none"}}><CodePolicyStudio selection={selection} onSelection={setSelection} locked={!!active} draft={policyDraft} onDraft={setPolicyDraft}/></div>}
   {!live&&<div hidden={studio!=="editor"} style={{flex:"1 1 0",minHeight:0,overflow:"auto",display:studio==="editor"?"block":"none"}}><CodeEditorStudio target={target} filesByTarget={filesByTarget} setFilesByTarget={setFilesByTarget}/></div>}
   {!live&&<div hidden={studio!=="execution"} style={{flex:"1 1 0",minHeight:0,overflow:"auto",display:studio==="execution"?"block":"none"}}><CodeExecutionStudio target={target} connected={!!canonical&&studio==="execution"}/></div>}
   {!live&&<div hidden={studio!=="review"} style={{flex:"1 1 0",minHeight:0,overflow:"auto",display:studio==="review"?"block":"none"}}><CodeReviewStudio target={target} files={filesByTarget[codeTargetKey(target)]??[]}/></div>}
   {!canonical&&<footer className="agcode-bottom" hidden={!!studio} style={studio?{display:"none"}:undefined}>
    {live&&remote.error&&<div className="agcode-row agcode-connection">
     <p role="alert" className="agcode-grow agcode-muted">{remote.reconnecting?"Comprobando conexión con Computer…":remote.error}</p>
     {!connected&&<button type="button" disabled={remote.reconnecting} onClick={remote.reconnect}>{remote.reconnecting?"Reconectando…":"Reconectar"}</button>}
    </div>}
    {live&&remote.recoverableAttachments&&<div className="agcode-attachment" role="status">
     <p>Envío pendiente con {remote.recoverableAttachments.length} archivo(s). No necesitas volver a subirlos.</p>
     {remote.recoverableAttachments.map(ref=><div key={ref.id}>Adjunto · {ref.id}</div>)}
     <button type="button" disabled={!canSend||remote.submitting||!!consent} onClick={()=>send(false,remote.recoverableAttachments)}>Reintentar envío original</button>
    </div>}
    <CodeComposer key={String(active)+":"+composerEpoch} draft={live&&remote.submitting?"":draft} onDraft={value=>{showChrome();setDraft(value);}} state={state} canSend={canSend&&!(live&&remote.recoverableAttachments)} attachmentsExecutable={!live||remote.attachmentsEnabled} multipleAttachments={live&&remote.multipleAttachmentsEnabled&&!auto} upload={live&&!remote.recoverableAttachments?uploadCodeFile:undefined}
     canStop={live&&connected&&remote.running&&!remote.stopping&&!remote.submitting} onSend={attachment=>send(false,attachment)} onStop={()=>void remote.stop()}/>
   </footer>}
  </section>
  {consent&&<CodeRunConsent openHands={remote.needsOpenHands} contributor={remote.needsContributor}
   onCancel={()=>setConsent(null)} onConfirm={()=>{const pending=consent;setConsent(null);if(pending.session===active&&pending.draft===draft&&pending.engine===selection.engine&&pending.model===selection.model&&pending.auto===auto)send(true,pending.attachments);}}/>}
  {settings&&<CodePermissions onClose={()=>setSettings(false)} connected={connected} policy={remote.tools?.policy??{}}
   operations={remote.tools?.operations??[]} onChange={remote.changePolicy} controls={remote.controls??undefined}
   onControlsChange={remote.changeControls} executionBusy={remote.executionBusy} modelSettings={<section aria-label="Modelo y motor">
    <label className="agcode-perm-op"><span>Modelo</span><CodeModelSelect models={models} selection={selection} onSelection={setSelection}
     connected={connected} disabled={!!active||remote.executionBusy}/></label>
    <label className="agcode-perm-op"><span>Motor</span><select aria-label="Motor" value={selection.engine} disabled={!!active||remote.executionBusy}
     onChange={event=>setSelection({...selection,engine:event.target.value as CodeEngine})}>
     {(model?.engines??[]).map(engine=><option key={engine} value={engine}>{engine==="openhands"?"OpenHands":engine==="opencode"?"OpenCode":"Pi"}</option>)}
    </select></label>
    {active&&<p className="agcode-muted">Abre una conversación nueva para cambiar el modelo o el motor.</p>}
   </section>}/>}
 </div>;
}
