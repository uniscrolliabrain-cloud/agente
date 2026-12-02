import { useState } from "react";
import { Menu, X, Plus, Send, Settings, MessageSquare, Github, ArrowLeft, ChevronDown, Code2, Layers } from "lucide-react";
import { CodeBrand } from "./CodeBrand";
import "../styles/code-shell.css";

type Conversation = {id:string; title:string; messages:string[]};
export function CodeChatShell({onClose,onLegacy}:{onClose:()=>void;onLegacy?:()=>void}) {
 const [rail,setRail]=useState(false);
 const [desktopRail,setDesktopRail]=useState(true);
 const [chats,setChats]=useState<Conversation[]>([]);
 const [active,setActive]=useState<string|null>(null);
 const [draft,setDraft]=useState("");
 const [settings,setSettings]=useState(false);
 const current=chats.find(c=>c.id===active);
 function submit(){
  const value=draft.trim();if(!value)return;
  if(current)setChats(prev=>prev.map(c=>c.id===current.id?{...c,messages:[...c.messages,value]}:c));
  else {const id=crypto.randomUUID();setChats(prev=>[{id,title:value.slice(0,55),messages:[value]},...prev]);setActive(id);}
  setDraft("");
 }
 return <div className="agcode-shell" role="dialog" aria-modal="true" aria-label="Agntia Code">
 {rail&&<button className="agcode-scrim" aria-label="Cerrar menú" onClick={()=>setRail(false)}/>}
 <aside className={"agcode-rail"+(rail?" agcode-mobile-open":"")+(desktopRail?"":" agcode-desktop-hidden")}>
 <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2><p className="agcode-muted">Construir con lenguaje natural</p></div><button className="agcode-icon agcode-rail-close" aria-label="Cerrar menú" onClick={()=>setRail(false)}><X/></button></div>
 <div className="agcode-card agcode-row"><Github size={21}/><div className="agcode-grow"><strong>Repositorio</strong><div className="agcode-muted">Sin conexión · vista previa</div></div><ChevronDown size={16}/></div>
 <nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>{setActive(null);setDraft("");setRail(false)}}><Plus size={19}/> Nueva conversación</button><strong>Chats ({chats.length})</strong>{chats.map(c=><button key={c.id} aria-current={active===c.id?"page":undefined} onClick={()=>{setActive(c.id);setRail(false)}}><MessageSquare size={18}/><span className="agcode-chat-title">{c.title}</span></button>)}</nav>
 {onLegacy&&<nav className="agcode-nav" aria-label="Construir"><strong>Construir</strong><button onClick={onLegacy}><Code2 size={19}/> Estudio de código</button><button onClick={onLegacy}><Layers size={19}/> Workspaces de ejemplo</button></nav>}
 <div className="agcode-grow"/><div className="agcode-card"><strong>Computer sin conectar</strong><p className="agcode-muted">Vista previa UX · sin ejecución</p></div><button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/> Volver a la app</button>
 </aside>
 <section className="agcode-stage"><header className="agcode-top"><button className="agcode-icon" aria-label="Alternar menú" onClick={()=>{setRail(v=>!v);setDesktopRail(v=>!v)}}><Menu/></button><CodeBrand size={42}/><div className="agcode-grow"><strong>AgntiaPro</strong><div className="agcode-subbrand">Code &lt;/&gt;</div></div><button className="agcode-icon" aria-label="Configuración" onClick={()=>setSettings(true)}><Settings size={20}/></button><span className="agcode-preview">Demo</span></header>
 <main className="agcode-main">{current?<div className="agcode-thread">{current.messages.map((m,i)=><div className="agcode-message" key={i}>{m}</div>)}<p className="agcode-muted">Instrucciones de ejemplo. No se han enviado a Computer.</p></div>:<><div className="agcode-welcome"><CodeBrand size={100}/><h1>Agntia Code</h1><p>Tu entorno de desarrollo con IA.</p><p>Construye, analiza, refactoriza y despliega.</p></div><svg className="agcode-wave" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="agcode-wave-fill" x2="0" y2="1"><stop stopColor="#e5d9fa"/><stop offset="1" stopColor="#fff"/></linearGradient></defs><path d="M0 90 Q180 0 370 95 T700 85 T1000 20 V200 H0Z" fill="url(#agcode-wave-fill)"/></svg></>}</main>
 <footer className="agcode-bottom"><form className="agcode-composer" onSubmit={e=>{e.preventDefault();submit()}}><textarea rows={2} aria-label="Instrucción" placeholder="Escribe un mensaje a Agntia Code…" value={draft} onChange={e=>setDraft(e.target.value)}/><button type="submit" className="agcode-icon agcode-send" disabled={!draft.trim()} aria-label="Añadir instrucción de ejemplo"><Send size={20}/></button></form></footer>
 </section>{settings&&<div className="agcode-modal" role="dialog" aria-modal="true" aria-label="Configuración"><div className="agcode-card"><div className="agcode-row"><strong className="agcode-grow">Configuración</strong><button aria-label="Cerrar configuración" onClick={()=>setSettings(false)}><X/></button></div><p>Computer y permisos todavía no conectados.</p><p className="agcode-muted">No se han concedido autorizaciones.</p></div></div>}
 </div>;
}
