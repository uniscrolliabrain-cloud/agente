import { txt } from "../../../i18n";
import { uploadFile } from "../../../api/files";
import { photoForChat } from "../../../lib/chat-photo";
import type { ChatAttachment } from "../../../types/api";
import { Fragment, lazy, Suspense, useEffect, useRef, useState } from "react";
import { Menu, X, Plus, Settings, MessageSquare, Github, ArrowLeft, ShieldCheck } from "lucide-react";
import { InicioGaming, MandosGaming } from "../../../juego/CodeGaming";
import { CodeComposer, ETHICAL_HACKER, previewModels } from "./CodeComposer";
import { ElegirModelo } from "./ElegirModelo";
import { CodePermissions } from "./CodePermissions";
import { useCodeLive } from "../hooks/useCodeLive";
import { CodeMessage, ApprovalCard } from "./CodeMessage";
import { useCodePreview } from "../hooks/useCodePreview";
import { CodeBrand } from "./CodeBrand";
import { useCodeTerminals } from "../hooks/useCodeTerminals";
import { useCodeVideo } from "../hooks/useCodeVideo";
import { useEstudio } from "../estudio/useEstudio";
import { useHandsFree } from "../hooks/useHandsFree";
import { terminalLabel } from "../adapters/CodeTerminals";
import "../styles/code-shell.css";
import "../styles/code-juego.css";
import "../styles/code-relieve.css";

const TerminalPanel=lazy(()=>import("./TerminalPanel"));
const VideoPanel=lazy(()=>import("./VideoPanel"));
const BarraJuego=lazy(()=>import("../../../juego/Jugar"));
const EstudioPanel=lazy(()=>import("../estudio/EstudioPanel"));

/** Alto que queda de verdad con el teclado del movil abierto; el navegador no encoge la pagina solo. */
function useVisibleArea(dentro?:{readonly current:HTMLElement|null}){
 const read=()=>{
  const top=window.visualViewport?.offsetTop??0,height=window.visualViewport?.height??window.innerHeight,hueco=dentro?.current?.parentElement?.getBoundingClientRect();
  // JUEGO_ESTUDIO_V1 - dentro de El Mundo ocupa su hueco, entre la cabecera y los botones de abajo, menos lo que tape el teclado.
  if(!hueco)return {height,top};
  const desde=Math.max(0,top-hueco.top);
  return {height:Math.max(0,Math.min(hueco.bottom,top+height)-hueco.top-desde),top:desde};
 };
 const [area,setArea]=useState(read);
 useEffect(()=>{
  const viewport=window.visualViewport;
  const change=()=>{
   if(viewport&&viewport.scale>1.01)return;
   setArea(previous=>{const next=read();return previous.height===next.height&&previous.top===next.top?previous:next;});
  };
  viewport?.addEventListener("resize",change);viewport?.addEventListener("scroll",change);window.addEventListener("resize",change);
  const caja=dentro?.current?.parentElement,mira=caja?new ResizeObserver(change):undefined;if(caja)mira!.observe(caja);change();
  return ()=>{mira?.disconnect();viewport?.removeEventListener("resize",change);viewport?.removeEventListener("scroll",change);window.removeEventListener("resize",change);};
 },[]);
 return area;
}

async function uploadCodeFile(file:File):Promise<ChatAttachment>{
 const uploaded=await uploadFile(await photoForChat(file));
 return {id:uploaded.id,name:uploaded.name,size:uploaded.size};
}
const thinkingLabels = [txt("Pensando…"), txt("Preparando la respuesta…"), txt("Sigo trabajando…")];

function CodeThinking({ sending }: { sending: boolean }) {
 const [label,setLabel]=useState(0);
 useEffect(()=>{
  if(sending)return;
  const timer=window.setInterval(()=>setLabel(value=>(value+1)%thinkingLabels.length),3400);
  return ()=>window.clearInterval(timer);
 },[sending]);
 return <div className="agcode-thinking" role="status">
  <CodeBrand size={30}/>
  <span key={sending?"sending":label}>{sending?txt("Enviando…"):thinkingLabels[label]}</span>
 </div>;
}

export function CodeChatShell({onClose,live=false,juego=false,recoveryScope}:{onClose:()=>void;live?:boolean;juego?:boolean;recoveryScope?:{tenantId:string;actorId:string}}) {
 const [rail,setRail]=useState(false);
 const [desktopRail,setDesktopRail]=useState(!juego);
 const shellRef=useRef<HTMLDivElement>(null);
 const [settings,setSettings]=useState(false);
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
 const terminals=useCodeTerminals(live);
 const video=useCodeVideo(live,terminals.open);
 const estudio=useEstudio(live,terminals.open);
 const estudioOpen=estudio.abierto&&!terminals.open;
 const videoOpen=video.open&&!terminals.open&&!estudioOpen;
 const remote=useCodeLive(live,recoveryScope,videoOpen?video.id:null,estudioOpen?estudio.id:null);
 const {chats,active,setActive,draft,setDraft,selection,setSelection,current}=live?remote:preview;
 const connected=live&&remote.connected;
 const area=useVisibleArea(juego?shellRef:undefined);
 const footerRef=useRef<HTMLElement>(null);
 const [footer,setFooter]=useState(90);
 useEffect(()=>{
  if(!footerRef.current)return;
  const observer=new ResizeObserver(([entry])=>setFooter(Math.round((entry?.target as HTMLElement).offsetHeight)));
  observer.observe(footerRef.current);
  return ()=>observer.disconnect();
 },[]);
 const models=live?remote.models:previewModels;
 const model=models.find(item=>item.id===selection.model);
 // CODE_JUEGO_V2 - en El Mundo se usa el primer modelo que haya puesto: allí no se eligen.
 const primero=juego&&connected&&!current&&!model?.configured?models.find(item=>item.configured)?.id:undefined;
 useEffect(()=>{if(primero)setSelection({model:primero,engine:"codex"});},[primero,setSelection]);
 const hacker=models.some(item=>item.id===ETHICAL_HACKER&&(!live||item.configured));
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
 },[messageCount,reply?.text,thinking,terminals.open,videoOpen,estudioOpen,area.height]);

 function openChat(id:string|null){
  composerGeneration.current+=1;
  stickToBottom.current=true;
  setComposerEpoch(n=>n+1);
  setActive(id);
  if(!live)setDraft("");
  const conversation=chats.find(chat=>chat.id===id);
  if(conversation&&!live)setSelection(conversation.selection);
  setRail(false);
 }
 function newChat(ethical:boolean){
  openChat(null);
  if(ethical)setSelection({model:ETHICAL_HACKER,engine:"codex"});
  else if(selection.model===ETHICAL_HACKER){const usual=models.find(item=>item.id!==ETHICAL_HACKER&&(!live||item.configured));if(usual)setSelection({model:usual.id,engine:"codex"});}
 }
 function send(attachment?:{id:string}|readonly {id:string}[]){
  const attachments:readonly {id:string}[]=attachment?(Array.isArray(attachment)?attachment:[attachment as {id:string}]):[];
  if(!canSend||(!draft.trim()&&!attachments.length))return;
  stickToBottom.current=true;
  if(document.activeElement instanceof HTMLTextAreaElement)document.activeElement.blur();
  if(live){
   const generation=composerGeneration.current;
   void remote.submit(auto,attachments,terminals.visible?.id).then(accepted=>{if(accepted&&generation===composerGeneration.current)setComposerEpoch(n=>n+1);});
  }else preview.submit();
 }

 const canStop=live&&connected&&remote.running&&!remote.stopping&&!remote.submitting;
 const voice=useHandsFree({draft,onDraft:setDraft,canSend:canSend&&!busy&&!remote.recoverableAttachments,onSend:()=>send(),onStop:()=>void remote.stop()});
 const notice=voice.error||terminals.error||video.error;

 // JUEGO_ESTUDIO_V1 - los tres paneles de El Mundo: se abre uno y se esconden los otros; otra vez, se cierra.
 const paneles=juego&&live?{
  ...(estudio.hay?{estudio:{abierto:estudioOpen,toca:()=>{if(estudioOpen)estudio.esconde();else{terminals.hide();video.hide();estudio.muestra();}}}}:{}),
  ...(video.available?{video:{abierto:videoOpen,toca:()=>{if(videoOpen)video.hide();else{terminals.hide();estudio.esconde();video.show();}}}}:{}),
  ...(terminals.available?{terminal:{abierto:terminals.open,toca:()=>{if(terminals.open)terminals.hide();else{estudio.esconde();video.hide();terminals.show();}}}}:{}),
 }:{};
 return <div ref={shellRef} className="agcode-shell" data-juego={juego||undefined} role="region" aria-label="Agntia Code" style={{top:area.top,bottom:"auto",height:area.height}}>
  {rail&&<button className="agcode-scrim" aria-label={txt("Cerrar menú")} onClick={()=>setRail(false)}/>}
  <aside ref={railRef} id="agcode-navigation" className={"agcode-rail"+(rail?" agcode-mobile-open":"")+(desktopRail?"":" agcode-desktop-hidden")}>
   <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2></div><button className="agcode-icon agcode-rail-close" aria-label={txt("Cerrar menú")} onClick={()=>setRail(false)}><X/></button></div>
   {!juego&&<div className="agcode-card agcode-row"><Github size={21}/><div className="agcode-grow"><strong>{txt("Repositorio")}</strong><div className="agcode-muted">{live?remote.checkout||txt("Sin repositorio conectado"):txt("Vista previa")}</div></div></div>}
   <nav className="agcode-nav" aria-label={txt("Conversaciones")}><button onClick={()=>newChat(false)}><Plus size={19}/>{" "}{txt("Nueva conversación")}</button>{hacker&&<button onClick={()=>newChat(true)}><ShieldCheck size={19}/>{" "}{txt("Ethical Hacker")}</button>}
    {([[txt("Chats"),chats.filter(chat=>chat.selection.model!==ETHICAL_HACKER)],[txt("Ethical Hacker"),chats.filter(chat=>chat.selection.model===ETHICAL_HACKER)]] as const).map(([title,list],i)=>(i===0||list.length>0)&&<Fragment key={title}><strong>{title} ({list.length})</strong>{list.map(chat=><button key={chat.id} aria-current={active===chat.id?"page":undefined} onClick={()=>openChat(chat.id)}><MessageSquare size={18}/><span className="agcode-chat-title">{chat.title}</span></button>)}</Fragment>)}</nav>
   <div className="agcode-grow"/><div className="agcode-card"><strong>{live?(connected?juego?txt("Conectado"):txt("Computer conectado"):juego?txt("Sin conectar"):txt("Computer sin conectar")):"Demo"}</strong>{live&&remote.executionBusy&&<p className="agcode-muted">{txt("Ejecución activa")}</p>}</div>
   {!juego&&<button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/>{" "}{txt("Volver a la app")}</button>}
  </aside>
  <section className="agcode-stage" onPointerDown={showChrome} onFocusCapture={showChrome}>
   <header className="agcode-top" data-quiet={!juego&&!!current&&!chrome&&!rail&&!settings}>
    <button ref={menuRef} className="agcode-icon" aria-label={juego?txt("Mis conversaciones"):txt("Alternar menú")} aria-controls="agcode-navigation"
     onClick={()=>{if(window.matchMedia("(max-width:767px)").matches)setRail(value=>!value);else setDesktopRail(value=>!value);}}>{juego?<MessageSquare size={21}/>:<Menu size={23}/>}</button>
    {juego&&<MandosGaming paneles={paneles}/>}
    {!juego&&<button className="agcode-icon" aria-label={txt("Configuración")} onClick={()=>setSettings(true)}><Settings size={22}/></button>}
   </header>
   <main className="agcode-main" ref={scrollRef} onScroll={event=>{
    const main=event.currentTarget;
    stickToBottom.current=main.scrollHeight-main.scrollTop-main.clientHeight<80;
   }}>
    {current?<div className="agcode-thread">
     {current.messages.map(message=><CodeMessage key={message.id} message={message}/>)}
     {!live&&<p className="agcode-muted">{txt("Vista previa temporal. No se ha guardado en Computer.")}</p>}
     {live&&remote.approvals.map(request=><ApprovalCard key={request.id} request={request} onDecision={remote.decide}/>)}
     {thinking&&<CodeThinking sending={remote.submitting}/>}
    </div>:juego?<InicioGaming escribe={setDraft} {...(estudio.hay?{estudio:(h:"personaje"|"musica"|"escena")=>{terminals.hide();video.hide();estudio.abreHerramienta(h);estudio.muestra();}}:{})} {...(paneles.video?{video:paneles.video.toca}:{})}/>:<div className="agcode-welcome"><CodeBrand size={92}/><h1>{selection.model===ETHICAL_HACKER?txt("Ethical Hacker"):"Agntia Code"}</h1></div>}
   </main>
   <footer className="agcode-bottom" ref={footerRef} style={terminals.open||videoOpen||estudioOpen?{paddingBottom:24}:undefined}>
    {live&&remote.error&&<div className="agcode-row agcode-connection">
     <p role="alert" className="agcode-grow agcode-muted">{remote.reconnecting?txt("Comprobando conexión con Computer…"):remote.error}</p>
     {!connected&&<button type="button" disabled={remote.reconnecting} onClick={remote.reconnect}>{remote.reconnecting?txt("Reconectando…"):txt("Reconectar")}</button>}
    </div>}
    {live&&remote.recoverableAttachments&&<div className="agcode-attachment" role="status">
     <p>{txt("Envío pendiente con")}{" "}{remote.recoverableAttachments.length}{" "}{txt("archivo(s). No necesitas volver a subirlos.")}</p>
     {remote.recoverableAttachments.map(ref=><div key={ref.id}>{txt("Adjunto ·")}{" "}{ref.id}</div>)}
     <button type="button" disabled={!canSend||remote.submitting} onClick={()=>send(remote.recoverableAttachments)}>{txt("Reintentar envío original")}</button>
    </div>}
    {live&&(terminals.visible&&(!juego||terminals.open)||remote.watching||voice.state!=="off"||notice)&&<div className="agcode-context" role="status">
     {terminals.visible&&(!juego||terminals.open)&&<span><span>{terminalLabel(terminals.visible)}</span></span>}
     {remote.watching&&!busy&&<span><span>{txt("Vigilando")}{" "}{remote.watching.name}…</span><button type="button" onClick={()=>void remote.stop()}>{txt("Parar")}</button></span>}
     {voice.state==="listening"&&<span>{txt("Te escucho…")}</span>}
     {voice.state==="sending"&&<span>{txt("Se envía al callar")}<button type="button" onClick={voice.hold}>{txt("Cancelar")}</button></span>}
     {voice.state==="waiting"&&<span>{txt("Se enviará al terminar esto")}<button type="button" onClick={voice.hold}>{txt("Cancelar")}</button></span>}
     {notice&&<span role="alert"><span>{notice}</span><button type="button" aria-label={txt("Quitar aviso")} onClick={()=>{voice.clearError();terminals.clearError();video.clearError();}}>{txt("Vale")}</button></span>}
    </div>}
    {juego&&live&&active&&<Suspense fallback={null}><BarraJuego sesion={active} ocupado={busy} escribe={setDraft}/></Suspense>}
    <CodeComposer soloJuegos={juego} key={String(active)+":"+composerEpoch} draft={live&&remote.submitting?"":draft} onDraft={value=>{showChrome();setDraft(value);}} state={state} canSend={canSend&&!(live&&remote.recoverableAttachments)} attachmentsExecutable={!live||remote.attachmentsEnabled} multipleAttachments={live&&remote.multipleAttachmentsEnabled&&!auto} upload={live&&!juego&&!remote.recoverableAttachments?uploadCodeFile:undefined}
     onTerminal={live&&terminals.available?()=>terminals.show(terminals.server?"computer":undefined):undefined} onVideo={live&&video.available?()=>{terminals.hide();estudio.esconde();video.show();}:undefined} onEstudio={live&&estudio.hay?()=>{terminals.hide();estudio.muestra();}:undefined} onServer={live&&terminals.server?()=>terminals.show("server"):undefined}
     voice={live&&!juego&&voice.supported?{on:voice.state!=="off",toggle:voice.toggle}:undefined}
     canStop={canStop} onSend={attachment=>send(attachment)} onStop={()=>void remote.stop()}/>
   </footer>
   {live&&terminals.open&&<Suspense fallback={null}><TerminalPanel fotos={!juego} terminals={terminals} available={area.height} composer={footer}/></Suspense>}
   {live&&videoOpen&&<Suspense fallback={null}><VideoPanel video={video} available={area.height} composer={footer}/></Suspense>}
   {live&&estudioOpen&&<Suspense fallback={null}><EstudioPanel e={estudio} available={area.height} composer={footer}
    {...(video.available?{onVideo:(id?:string)=>{if(id)video.select(id);estudio.esconde();video.show();}}:{})} {...(terminals.available?{onTerminal:()=>terminals.show(terminals.server?"computer":undefined)}:{})} onEscribe={setDraft}/></Suspense>}
  </section>
  {settings&&<CodePermissions onClose={()=>setSettings(false)} connected={connected} policy={remote.tools?.policy??{}}
   operations={remote.tools?.operations??[]} onChange={remote.changePolicy} controls={remote.controls??undefined}
   onControlsChange={remote.changeControls} executionBusy={remote.executionBusy} modelSettings={<ElegirModelo models={models} selection={selection} onChoose={live?remote.chooseModel:setSelection} connected={connected} disabled={live&&remote.executionBusy} inChat={!!active}/>}/>}
 </div>;
}
