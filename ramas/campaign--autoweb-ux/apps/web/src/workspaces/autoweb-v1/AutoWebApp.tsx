import { useState, useSyncExternalStore, useRef, type FormEvent, type CSSProperties } from "react";
import { ArrowDown, ArrowUpRight, Check, ChevronDown, FileText, Globe2, LayoutTemplate, LogIn, LogOut, Menu, Plus, ShieldCheck, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getSessionRevision, subscribeToSessionChanges } from "../../api/client";
import { CodeBrand } from "../code-v1/components/CodeBrand";
import { CodeComposer } from "../code-v1/components/CodeComposer";
import { CodeMessage } from "../code-v1/components/CodeMessage";
import { useCodePreview } from "../code-v1/hooks/useCodePreview";
import "../code-v1/styles/code-shell.css";
import catalog from "./catalog.snapshot.json";
import { emptyPreferences, toggleTemplate, toggleProfile, toggleLayout, safePublicUrl, type Layout, type Preferences } from "./preferences";
import "./autoweb.css";

const descriptions:Record<string,string>={
 T01:"Presenta lo que haces con claridad y personalidad.",T02:"Deja que tu trabajo sea el protagonista.",
 T03:"Explica tu producto y sus funcionalidades.",T04:"Da a conocer tu negocio y su información práctica."
};
const labels:Record<string,string>={"ceramic-luxury":"Cerámica y lujo","swiss-editorial":"Editorial suizo","cinematic":"Cinematográfico","digital-precision":"Precisión digital","organic-nature":"Orgánico","spatial-future":"Futuro espacial"};
const layouts:readonly {id:Layout;name:string;detail:string}[]=[
 {id:"text-led",name:"Texto protagonista",detail:"Lectura directa y clara"},
 {id:"media-split",name:"Imagen y texto",detail:"Requiere imagen autorizada"},
 {id:"editorial",name:"Editorial",detail:"Ritmo y espacio"}
];
function Sketch({kind}:{kind:string}) {
 // Deliberately schematic, never a screenshot or generated site.
 return <div className={"aw-sketch aw-sketch-"+kind} aria-hidden="true">
  <div className="aw-sketch-nav"><i/><span/><span/></div>
  <div className="aw-sketch-hero"><div><i/><b/><b/><em/></div><div className="aw-sketch-visual"/></div>
  <div className="aw-sketch-bottom">{[0,1,2].map(n=><div key={n}><i/><b/><b/></div>)}</div>
 </div>;
}
function Access({auth}:{auth:ReturnType<typeof useAuth>}) {
 const [open,setOpen]=useState(false),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const trigger=useRef<HTMLButtonElement>(null), dialog=useRef<HTMLDialogElement>(null);
 function close(){dialog.current?.close();setOpen(false);setPassword("");trigger.current?.focus();}
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;setBusy(true);setError("");try{await auth.login(email,password);close();}catch{setError("No se pudo iniciar sesión. Comprueba los datos.");}finally{setBusy(false);}}
 if(auth.booting)return <span className="aw-muted" role="status">Comprobando sesión…</span>;
 if(auth.isAuthenticated)return <div className="aw-account"><span>{auth.user?.name??"Sesión activa"}</span><button className="aw-quiet" onClick={()=>void auth.logout()}><LogOut size={15}/> Salir</button></div>;
 return <><button ref={trigger} className="aw-quiet" onClick={()=>{setOpen(true);dialog.current?.showModal();}}><LogIn size={16}/> Acceder</button>
 <dialog ref={dialog} className="aw-dialog" onCancel={e=>{e.preventDefault();close();}} aria-labelledby="aw-access-title">
 <form onSubmit={submit}><div className="aw-between"><h2 id="aw-access-title">Accede a AgntiaPro</h2><button type="button" className="aw-icon" onClick={close} aria-label="Cerrar acceso"><X size={20}/></button></div>
 <label>Correo electrónico<input autoComplete="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label>Contraseña<input autoComplete="current-password" type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
 {error&&<p role="alert">{error}</p>}<button className="aw-primary" disabled={busy||!open} type="submit">{busy?"Accediendo…":"Entrar"}</button>
 <p className="aw-muted">Usa tu cuenta de AgntiaPro. La ejecución de webs aún está pendiente de certificación.</p></form></dialog></>;
}
function Workspace({realSession,booting,onResetDemo}:{realSession:boolean;booting:boolean;onResetDemo:()=>void}){
 const chat=useCodePreview();
 const [demo,setDemo]=useState(false);
 const [rail,setRail]=useState(false);
 const [prefs,setPrefs]=useState<Preferences>({...emptyPreferences});
 const [website,setWebsite]=useState(""),[websiteDraft,setWebsiteDraft]=useState(""),[urlError,setUrlError]=useState("");
 const [sourceOpen,setSourceOpen]=useState(false);
 const gallery=useRef<HTMLElement>(null),hero=useRef<HTMLElement>(null), menu=useRef<HTMLButtonElement>(null);
 const selected=catalog.templates.find(t=>t.id===prefs.templateId);
 const demoActive=demo&&!realSession&&!booting;
 const choices=!!(prefs.templateId||prefs.profileId||prefs.layout);
 function newConversation(){chat.setActive(null);chat.setDraft("");setPrefs({...emptyPreferences});setWebsite("");setWebsiteDraft("");setUrlError("");setRail(false);menu.current?.focus();}
 function saveWebsite(e:FormEvent<HTMLFormElement>){e.preventDefault();const url=safePublicUrl(websiteDraft);if(!url){setUrlError("Introduce una URL http o https completa, sin credenciales ni fragmentos.");return;}setUrlError("");setWebsite(url);}
 const scroll=(ref:{current:HTMLElement|null})=>ref.current?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 return <>
 <div className="aw-viewport">
  <header className="aw-topbar"><div className="aw-top-left"><button ref={menu} className="aw-icon" aria-label="Conversaciones locales" aria-expanded={rail} aria-controls="aw-history" onClick={()=>setRail(v=>!v)}><Menu size={21}/></button><span className="aw-wordmark"><CodeBrand size={30}/> <span>AutoWeb<small>by AgntiaPro</small></span></span></div><div className="aw-top-right"><span className="aw-status"><span/> {demoActive?"Demo local":"Acceso anticipado"}</span></div></header>
  {rail&&<><button className="aw-scrim" aria-label="Cerrar conversaciones" onClick={()=>{setRail(false);menu.current?.focus();}}/><aside id="aw-history" className="aw-history" aria-label="Conversaciones locales" onKeyDown={e=>{if(e.key==="Escape"){setRail(false);menu.current?.focus();}}}><div className="aw-between"><strong>Conversaciones</strong><button className="aw-icon" autoFocus aria-label="Cerrar menú" onClick={()=>{setRail(false);menu.current?.focus();}}><X size={19}/></button></div><button className="aw-quiet" onClick={newConversation}><Plus size={18}/> Nueva conversación</button>{demoActive&&chat.chats.map(c=><button key={c.id} aria-current={chat.active===c.id?"page":undefined} onClick={()=>{chat.setActive(c.id);chat.setDraft("");setPrefs({...emptyPreferences});setWebsite("");setWebsiteDraft("");setUrlError("");setRail(false);menu.current?.focus();scroll(hero);}}>{c.title}</button>)}<p className="aw-muted">Historial temporal de esta demo. No se guarda en el servidor.</p></aside></>}
  <section ref={hero} className="aw-hero" aria-labelledby="aw-heading">
   <div className="aw-hero-inner">
    <div className="aw-emblem"><CodeBrand size={70}/></div>
    <p className="aw-kicker">ESTUDIO WEB CON IA</p>
    <h1 id="aw-heading">Tu próxima web<br/> empieza hablando.</h1>
    <p className="aw-lede">Cuéntame qué haces, cómo quieres que se vea tu marca y qué necesitas conseguir.</p>
    <div className="aw-chat agcode-shell" data-autoweb="true">
      {demoActive&&chat.current&&<div className="aw-thread" aria-live="polite" aria-label="Mensajes de prueba">{chat.current.messages.map(m=><CodeMessage key={m.id} message={m}/>)}</div>}
      {demoActive&&chat.current&&<p className="aw-muted" role="status">Nota local registrada. No se ha llamado a ningún agente.</p>}
      {choices&&<div className="aw-selection" aria-label="Preferencias locales">
       {selected&&<button onClick={()=>setPrefs(s=>toggleTemplate(s,selected.id))}>{selected.name}<X size={13}/></button>}
       {prefs.profileId&&<button onClick={()=>setPrefs(s=>toggleProfile(s,s.profileId!))}>{labels[prefs.profileId]}<X size={13}/></button>}
       {prefs.layout&&<button onClick={()=>setPrefs(s=>({...s,layout:null}))}>{layouts.find(x=>x.id===prefs.layout)?.name}<X size={13}/></button>}
       </div>}
      <CodeComposer draft={chat.draft} onDraft={chat.setDraft} state="idle" canSend={demoActive} canStop={false}
       onSend={()=>{if(demoActive)chat.submit();}} onStop={()=>{}} attachmentsExecutable={false}/>
    </div>
    <div className="aw-note" role="status">{booting?"Comprobando sesión.":realSession?"Sesión real · generación y adjuntos pendientes de certificación.":demoActive?"Demo explícita · sólo notas de ejemplo en memoria, no datos personales.":"Explora el diseño. La generación real aún no está conectada."}</div>
    {!realSession&&!booting&&<button className="aw-text-button" onClick={()=>{if(demoActive){onResetDemo();}else{setDemo(true);}}}>{demoActive?"Salir de la demo":"Probar chat en modo local"} <ArrowUpRight size={14}/></button>}
    <div className="aw-shortcuts"><button onClick={()=>scroll(gallery)}><LayoutTemplate size={16}/> Elegir plantilla</button><button onClick={()=>{setSourceOpen(true);document.getElementById("aw-sources")?.scrollIntoView({block:"start"});}}><Globe2 size={16}/> Tengo una web</button></div>
   </div>
   <button className="aw-discover" onClick={()=>scroll(gallery)}>Explorar diseños <ArrowDown size={16}/></button>
  </section>
  <main className="aw-main" ref={gallery} id="aw-catalog">
   <section aria-labelledby="aw-template-title">
    <div className="aw-section-head"><div><p className="aw-kicker">01 / PUNTO DE PARTIDA</p><h2 id="aw-template-title">¿Qué vamos a crear?</h2></div><p>Elige una estructura o deja que la conversación defina tu proyecto.</p></div>
    <div className="aw-templates">{catalog.templates.map(t=><button className="aw-template" key={t.id} aria-pressed={prefs.templateId===t.id} onClick={()=>setPrefs(s=>toggleTemplate(s,t.id))}>
      <Sketch kind={t.id}/><div className="aw-template-info"><span className="aw-card-meta">{t.id} · v{t.version} · Esquema</span><strong>{t.name}</strong><p>{descriptions[t.id]}</p>{t.details==="required"&&<small>Necesita información práctica</small>}<span className="aw-select-mark">{prefs.templateId===t.id?<Check size={18}/>:<ArrowUpRight size={18}/>}</span></div>
     </button>)}</div>
    <div className="aw-deferred">{catalog.deferred.map(t=><span key={t.id}>{t.name} · En preparación</span>)}</div>
   </section>
   <section aria-labelledby="aw-style-title">
    <div className="aw-section-head"><div><p className="aw-kicker">02 / DIRECCIÓN ARTÍSTICA</p><h2 id="aw-style-title">El carácter de tu web.</h2></div><p>Una estética independiente de la plantilla. Tu identidad siempre tiene prioridad.</p></div>
    <div className="aw-styles">{catalog.profiles.map(s=><button key={s.id} aria-pressed={prefs.profileId===s.id} className="aw-style" onClick={()=>setPrefs(v=>toggleProfile(v,s.id))}><div className="aw-swatch" style={{"--aw-s-bg":s.palette.background,"--aw-s-fg":s.palette.text,"--aw-s-accent":s.palette.accent,fontFamily:s.typography.heading} as CSSProperties}><span>Aa</span><i/><b/></div><div className="aw-style-info">{labels[s.id]}{prefs.profileId===s.id&&<Check size={15}/>}</div></button>)}</div>
    {selected&&<div className="aw-layouts"><h3>Composición</h3><div>{layouts.map(l=><button key={l.id} disabled={l.id==="media-split"} aria-pressed={prefs.layout===l.id} onClick={()=>setPrefs(s=>toggleLayout(s,l.id,selected.layouts,false))}><strong>{l.name}</strong><small>{l.detail}</small></button>)}</div></div>}
   </section>
   <section id="aw-sources" aria-labelledby="aw-source-title">
    <div className="aw-section-head"><div><p className="aw-kicker">03 / TU NEGOCIO</p><h2 id="aw-source-title">Partimos de lo que ya tienes.</h2></div><p>Opcional. No se importarán datos sin un conector autorizado.</p></div>
    <div className="aw-sources"><button className="aw-source" aria-expanded={sourceOpen} aria-controls="aw-source-form" onClick={()=>setSourceOpen(v=>!v)}><Globe2 size={22}/><span><strong>Web actual</strong><small>{website?"URL anotada localmente":"Anotar URL · captura pendiente"}</small></span><ChevronDown size={18}/></button>
     {sourceOpen&&<form id="aw-source-form" className="aw-source-form" onSubmit={saveWebsite}><label>Dirección de tu web<input type="url" required maxLength={2048} placeholder="https://tuempresa.com" value={websiteDraft} onChange={e=>setWebsiteDraft(e.target.value)}/></label><button className="aw-primary" type="submit">Anotar URL</button>{urlError&&<p role="alert">{urlError}</p>}{website&&<div className="aw-url"><span>{website}</span><button type="button" className="aw-icon" aria-label="Quitar URL" onClick={()=>{setWebsite("");setWebsiteDraft("");}}><X size={17}/></button></div>}<p className="aw-muted">Sólo preferencia local; no se ha visitado ni analizado esta dirección.</p></form>}
     {[["Redes sociales","Conector pendiente"],["Perfil de empresa Google","Conector pendiente"],["Documentos e identidad","Adjuntos pendientes de certificación"]].map(([label,detail])=><div className="aw-source aw-unavailable" key={label}><FileText size={22}/><span><strong>{label}</strong><small>{detail}</small></span><span className="aw-muted">Pendiente</span></div>)}
    </div>
   </section>
   <section className="aw-end"><ShieldCheck size={23}/><h2>Diseña primero. Publica cuando esté listo.</h2><p>La compilación, las vistas previas reales y la auditoría visual necesitan el Computer certificado. Ningún ajuste publica tu web.</p><button className="aw-primary" onClick={()=>scroll(hero)}>Volver al chat</button></section>
  </main>
  <footer className="aw-footer"><span>AutoWeb · AgntiaPro</span><a href="/legal">Privacidad y condiciones</a></footer>
 </div></>;
}
export default function AutoWebApp(){
 const auth=useAuth();
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 const [epoch,setEpoch]=useState(0);
 return <div className="aw-root"><div className="aw-access"><Access auth={auth}/></div>
 <Workspace key={revision+":"+epoch} realSession={auth.isAuthenticated&&auth.mode==="live"} booting={auth.booting} onResetDemo={()=>setEpoch(x=>x+1)}/></div>;
}
