import { useEffect, useRef, useState } from "react";
import { Menu, X, Plus, Settings, MessageSquare, Github, ArrowLeft } from "lucide-react";
import { CodeComposer, CodeModelSelect, previewModels } from "./CodeComposer";
import { CodePermissions } from "./CodePermissions";
import { useCodeLive } from "../hooks/useCodeLive";
import { CodeMessage, ApprovalCard } from "./CodeMessage";
import { useCodePreview } from "../hooks/useCodePreview";
import { CodeBrand } from "./CodeBrand";
import "../styles/code-shell.css";

export function CodeChatShell({ onClose, live = false }: { onClose: () => void; live?: boolean }) {
 const [rail,setRail]=useState(false);
 const [desktopRail,setDesktopRail]=useState(true);
 const preview=useCodePreview();
 const remote=useCodeLive(live);
 const {chats,active,setActive,draft,setDraft,selection,setSelection,current,submit}=live?remote:preview;
 const connected=live&&remote.connected;
 const models=live?remote.models:previewModels;
 const [settings,setSettings]=useState(false);
 const menuRef=useRef<HTMLButtonElement>(null);
 const railRef=useRef<HTMLElement>(null);
 useEffect(()=>{if(!rail)return;railRef.current?.querySelector<HTMLButtonElement>(".agcode-rail-close")?.focus();return()=>menuRef.current?.focus()},[rail]);
 useEffect(()=>{const media=window.matchMedia("(max-width:767px)");const change=()=>setRail(false);media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[]);
 useEffect(()=>{if(!rail)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setRail(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[rail]);
 return <div className="agcode-shell" role="region" aria-label="Agntia Code">
 {rail&&<button className="agcode-scrim" aria-label="Cerrar menú" onClick={()=>setRail(false)}/>}
 <aside ref={railRef} id="agcode-navigation" className={"agcode-rail"+(rail?" agcode-mobile-open":"")+(desktopRail?"":" agcode-desktop-hidden")}>
 <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2></div><button className="agcode-icon agcode-rail-close" aria-label="Cerrar menú" onClick={()=>setRail(false)}><X/></button></div>
 <div className="agcode-card agcode-row"><Github size={21}/><div className="agcode-grow"><strong>Repositorio</strong><div className="agcode-muted">{live ? remote.checkout || "Sin repositorio conectado" : "Vista previa"}</div></div></div>
 <nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>{setActive(null);if(!live)setDraft("");setRail(false)}}><Plus size={19}/> Nueva conversación</button><strong>Chats ({chats.length})</strong>{chats.map(c=><button key={c.id} aria-current={active===c.id?"page":undefined} onClick={()=>{setActive(c.id);if(!live)setDraft("");setSelection(c.selection);setRail(false)}}><MessageSquare size={18}/><span className="agcode-chat-title">{c.title}</span></button>)}</nav>
 <div className="agcode-grow"/><div className="agcode-card"><strong>{live ? (connected ? "Computer conectado" : "Computer sin conectar") : "Demo"}</strong>{live && remote.executionBusy && <p className="agcode-muted">Ejecución activa</p>}</div><button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/> Volver a la app</button>
 </aside>
 <section className="agcode-stage"><header className="agcode-top"><button ref={menuRef} className="agcode-icon" aria-label="Alternar menú" aria-controls="agcode-navigation" onClick={()=>{if(window.matchMedia("(max-width:767px)").matches)setRail(v=>!v);else setDesktopRail(v=>!v)}}><Menu/></button><CodeBrand size={42}/><div className="agcode-grow"><strong>AgntiaPro</strong><div className="agcode-subbrand">Code &lt;/&gt;</div></div><button className="agcode-icon" aria-label="Configuración" onClick={()=>setSettings(true)}><Settings size={20}/></button></header>
 <main className="agcode-main">{current?<div className="agcode-thread">{current.messages.map(m=><CodeMessage key={m.id} message={m}/>)}{!live&&<p className="agcode-muted">Vista previa temporal. No se ha enviado ni guardado esta conversación en Computer.</p>}{live&&remote.approvals.map(a=><ApprovalCard key={a.id} request={a} onDecision={remote.decide}/>)}</div>:<><div className="agcode-welcome"><CodeBrand size={100}/><h1>Agntia Code</h1></div><svg className="agcode-wave" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="agcode-wave-fill" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#e5d9fa"/><stop offset="1" stopColor="#fff"/></linearGradient></defs><path d="M0 90 Q180 0 370 95 T700 85 T1000 20 V200 H0Z" fill="url(#agcode-wave-fill)"/></svg></>}</main>
 <footer className="agcode-bottom">
 {live && remote.error && (
   <div className="agcode-row agcode-connection">
     <p role="alert" className="agcode-grow agcode-muted">{remote.reconnecting ? "Comprobando conexión con Computer…" : remote.error}</p>
     {!connected && <button type="button" disabled={remote.reconnecting} onClick={remote.reconnect}>{remote.reconnecting ? "Reconectando…" : "Reconectar"}</button>}
   </div>
 )}
 {live&&connected&&selection.engine==="openhands"&&<label className="agcode-row"><input type="checkbox" checked={remote.trustedHeadless} onChange={e=>remote.setTrustedHeadless(e.target.checked)}/> Autorizar OpenHands autónomo</label>}
 {live&&connected&&remote.models.find(m=>m.id===selection.model)?.provider==="muse"&&<label className="agcode-row"><input type="checkbox" checked={remote.contributorConsent} onChange={e=>remote.setContributorConsent(e.target.checked)}/> Acepto el tratamiento de datos del programa Contributor</label>}
 <CodeComposer draft={draft} onDraft={setDraft} models={models} selection={selection} onSelection={setSelection} state={live?remote.state:"idle"} connected={connected} preview={!live} stopping={live&&remote.stopping} sendAllowed={!live||remote.canSend} locked={!!current} onSend={auto=>void submit(auto)} onStop={()=>{if(live)void remote.stop()}}/>
 </footer>
 </section>{settings&&<CodePermissions onClose={()=>setSettings(false)} connected={connected} policy={remote.tools?.policy??{}} operations={remote.tools?.operations??[]} onChange={remote.changePolicy} controls={remote.controls??undefined} onControlsChange={remote.changeControls} executionBusy={remote.executionBusy} modelSettings={<label className="agcode-perm-op"><span>Modelo de la conversación</span><CodeModelSelect models={models} selection={selection} onSelection={setSelection} connected={connected} disabled={!!current||remote.executionBusy}/></label>}/>}
 </div>;
}
