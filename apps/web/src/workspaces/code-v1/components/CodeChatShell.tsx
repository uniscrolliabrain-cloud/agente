import { useEffect, useState } from "react";
import { Menu, X, Plus, Settings, MessageSquare, Github, ArrowLeft, Code2, Layers } from "lucide-react";
import { CodeComposer, previewModels } from "./CodeComposer";
import { CodePermissions } from "./CodePermissions";
import { CodeMessage, ApprovalCard } from "./CodeMessage";
import { useCodeLive } from "../hooks/useCodeLive";
import { useCodePreview } from "../hooks/useCodePreview";
import { CodeBrand } from "./CodeBrand";
import "../styles/code-shell.css";

export function CodeChatShell({onClose,onLegacy,live=false}:{onClose:()=>void;onLegacy?:()=>void;live?:boolean}) {
 const [rail,setRail]=useState(false);
 const [desktopRail,setDesktopRail]=useState(true);
 const preview=useCodePreview();
 const remote=useCodeLive(live);
 const {chats,active,setActive,draft,setDraft,selection,setSelection,current,submit}=live?remote:preview;
 const connected=live&&remote.connected;
 const [settings,setSettings]=useState(false);
 useEffect(()=>{if(!rail)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setRail(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[rail]);
 return <div className="agcode-shell" role="region" aria-label="Agntia Code">
 {rail&&<button className="agcode-scrim" aria-label="Cerrar menú" onClick={()=>setRail(false)}/>}
 <aside id="agcode-navigation" className={"agcode-rail"+(rail?" agcode-mobile-open":"")+(desktopRail?"":" agcode-desktop-hidden")}>
 <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2><p className="agcode-muted">Construir con lenguaje natural</p></div><button className="agcode-icon agcode-rail-close" aria-label="Cerrar menú" onClick={()=>setRail(false)}><X/></button></div>
 <div className="agcode-card agcode-row"><Github size={21}/><div className="agcode-grow"><strong>Repositorio</strong><div className="agcode-muted">{live?(remote.checkout||"Computer sin conexión"):"Sin conexión · vista previa"}</div></div></div>
 <nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>{setActive(null);setDraft("");setRail(false)}}><Plus size={19}/> Nueva conversación</button><strong>Chats ({chats.length})</strong>{chats.map(c=><button key={c.id} aria-current={active===c.id?"page":undefined} onClick={()=>{setActive(c.id);setDraft("");setSelection(c.selection);setRail(false)}}><MessageSquare size={18}/><span className="agcode-chat-title">{c.title}</span></button>)}</nav>
 {onLegacy&&<nav className="agcode-nav" aria-label="Construir"><strong>Construir</strong><button onClick={onLegacy}><Code2 size={19}/> Estudio de código</button><button onClick={onLegacy}><Layers size={19}/> Workspaces de ejemplo</button></nav>}
 <div className="agcode-grow"/><div className="agcode-card"><strong>{connected?"Computer conectado":"Computer sin conectar"}</strong><p className="agcode-muted">{live?(remote.executionBusy?"Ejecución activa":"Entorno privado"):"Vista previa UX · sin ejecución"}</p></div><button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/> Volver a la app</button>
 </aside>
 <section className="agcode-stage"><header className="agcode-top"><button className="agcode-icon" aria-label="Alternar menú" aria-controls="agcode-navigation" onClick={()=>{if(window.matchMedia("(max-width:767px)").matches)setRail(v=>!v);else setDesktopRail(v=>!v)}}><Menu/></button><CodeBrand size={42}/><div className="agcode-grow"><strong>AgntiaPro</strong><div className="agcode-subbrand">Code &lt;/&gt;</div></div><button className="agcode-icon" aria-label="Configuración" onClick={()=>setSettings(true)}><Settings size={20}/></button><span className="agcode-profile" aria-label="Perfil de ejemplo">AG</span></header>
 <main className="agcode-main">{current?<div className="agcode-thread">{current.messages.map(m=><CodeMessage key={m.id} message={m}/>)}{!live&&<p className="agcode-muted">Vista previa temporal. No se ha enviado ni guardado esta conversación en Computer.</p>}{live&&remote.approvals.map(a=><ApprovalCard key={a.id} request={a} onDecision={remote.decide}/>)}</div>:<><div className="agcode-welcome"><CodeBrand size={100}/><h1>Agntia Code</h1><p>Tu entorno de desarrollo con IA.</p><p>Construye, analiza y refactoriza tu código.</p></div><svg className="agcode-wave" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="agcode-wave-fill" x2="0" y2="1"><stop stopColor="#e5d9fa"/><stop offset="1" stopColor="#fff"/></linearGradient></defs><path d="M0 90 Q180 0 370 95 T700 85 T1000 20 V200 H0Z" fill="url(#agcode-wave-fill)"/></svg></>}</main>
 <footer className="agcode-bottom">
 {live&&remote.error&&<p role="alert" className="agcode-muted">{remote.error}</p>}
 {live&&selection.engine==="openhands"&&<label className="agcode-row"><input type="checkbox" checked={remote.trustedHeadless} onChange={e=>remote.setTrustedHeadless(e.target.checked)}/> Autorizar OpenHands autónomo</label>}
 {live&&remote.models.find(m=>m.id===selection.model)?.provider==="muse"&&<label className="agcode-row"><input type="checkbox" checked={remote.contributorConsent} onChange={e=>remote.setContributorConsent(e.target.checked)}/> Acepto el tratamiento de datos del programa Contributor</label>}
 <CodeComposer draft={draft} onDraft={setDraft} models={live?remote.models:previewModels} selection={selection} onSelection={setSelection} state={live?remote.state:"idle"} connected={connected} preview={!live} sendAllowed={!live||remote.canSend} locked={!!current} onSend={auto=>void submit(auto)} onStop={()=>{if(live)void remote.stop()}}/>
 </footer>
 </section>{settings&&<CodePermissions onClose={()=>setSettings(false)} connected={connected} policy={remote.tools?.policy??{}} operations={remote.tools?.operations??[]} onChange={remote.changePolicy} controls={remote.controls??undefined} onControlsChange={remote.changeControls} executionBusy={remote.executionBusy}/>}
 </div>;
}
