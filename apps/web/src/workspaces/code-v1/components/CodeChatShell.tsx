import { useEffect, useState } from "react";
import { Menu, X, Plus, Settings, MessageSquare, Github, ArrowLeft, Code2, Layers } from "lucide-react";
import { CodeComposer, previewModels } from "./CodeComposer";
import { CodePermissions } from "./CodePermissions";
import { CodeMessage } from "./CodeMessage";
import { useCodePreview } from "../hooks/useCodePreview";
import { LearningWorkspace, type LearningView } from "./LearningWorkspace";
import { QualityWorkspace, type QualityView } from "./QualityWorkspace";
import { PublishWorkspace, type PublishView } from "./PublishWorkspace";
import { TechnicalWorkspace, type TechnicalView } from "./TechnicalWorkspace";
import { BuildWorkspace, type BuildView } from "./BuildWorkspace";
import { CodeBrand } from "./CodeBrand";
import "../styles/code-shell.css";

export function CodeChatShell({onClose,onLegacy}:{onClose:()=>void;onLegacy?:()=>void}) {
 const [view,setView]=useState<"estudio"|BuildView|TechnicalView|PublishView|QualityView|LearningView>("estudio");
 const [rail,setRail]=useState(false);
 const [desktopRail,setDesktopRail]=useState(true);
 const {chats,active,setActive,draft,setDraft,selection,setSelection,current,submit}=useCodePreview();
 const [settings,setSettings]=useState(false);
 useEffect(()=>{if(!rail)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setRail(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[rail]);
 return <div className="agcode-shell" role="region" aria-label="Agntia Code">
 {rail&&<button className="agcode-scrim" aria-label="Cerrar menú" onClick={()=>setRail(false)}/>}
 <aside id="agcode-navigation" className={"agcode-rail"+(rail?" agcode-mobile-open":"")+(desktopRail?"":" agcode-desktop-hidden")}>
 <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2><p className="agcode-muted">Construir con lenguaje natural</p></div><button className="agcode-icon agcode-rail-close" aria-label="Cerrar menú" onClick={()=>setRail(false)}><X/></button></div>
 <div className="agcode-card agcode-row"><Github size={21}/><div className="agcode-grow"><strong>Repositorio</strong><div className="agcode-muted">Sin conexión · vista previa</div></div></div>
 <nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>{setView("estudio");setActive(null);setDraft("");setRail(false)}}><Plus size={19}/> Nueva conversación</button><strong>Chats ({chats.length})</strong>{chats.map(c=><button key={c.id} aria-current={active===c.id?"page":undefined} onClick={()=>{setView("estudio");setActive(c.id);setDraft("");setSelection(c.selection);setRail(false)}}><MessageSquare size={18}/><span className="agcode-chat-title">{c.title}</span></button>)}</nav>
 <nav className="agcode-nav" aria-label="Construir"><strong>Construir</strong>{(["estudio","proyectos","chats","agente"] as const).map((id,i)=><button key={id} aria-current={view===id?"page":undefined} onClick={()=>{setView(id);setRail(false)}}><Code2 size={19}/>{["Estudio de código","Proyectos","Chats de construcción","Agente de código"][i]}</button>)}{(["editor","terminal","repositorios","ramas","revisiones"] as const).map((id,i)=><button key={id} aria-current={view===id?"page":undefined} onClick={()=>{setView(id);setRail(false)}}><Code2 size={19}/>{["Editor","Terminal","Repositorios","Ramas y Pull Requests","Revisiones"][i]}</button>)}</nav><nav className="agcode-nav" aria-label="Publicar"><strong>Publicar</strong>{(["despliegues","infraestructura","dominios","datos"] as const).map((id,i)=><button key={id} aria-current={view===id?"page":undefined} onClick={()=>{setView(id);setRail(false)}}><Layers size={19}/>{["Despliegues","Infraestructura","Dominios y DNS","Datos"][i]}</button>)}<button aria-current={view==="entornos"?"page":undefined} onClick={()=>{setView("entornos");setRail(false)}}><Layers size={19}/> Entornos y secretos</button></nav><nav className="agcode-nav" aria-label="Calidad"><strong>Calidad</strong>{(["pruebas","observabilidad"] as const).map((id,i)=><button key={id} aria-current={view===id?"page":undefined} onClick={()=>{setView(id);setRail(false)}}><Layers size={19}/>{["Pruebas y calidad","Observabilidad"][i]}</button>)}{(["academia","bitacora"] as const).map((id,i)=><button key={id} aria-current={view===id?"page":undefined} onClick={()=>{setView(id);setRail(false)}}><Layers size={19}/>{["Academia","Bitácora"][i]}</button>)}{onLegacy&&<button onClick={onLegacy}><Layers size={19}/> Workspaces anteriores</button>}</nav>
 <div className="agcode-grow"/><div className="agcode-card"><strong>Computer sin conectar</strong><p className="agcode-muted">Vista previa UX · sin ejecución</p></div><button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/> Volver a la app</button>
 </aside>
 <section className="agcode-stage"><header className="agcode-top"><button className="agcode-icon" aria-label="Alternar menú" aria-controls="agcode-navigation" onClick={()=>{if(window.matchMedia("(max-width:767px)").matches)setRail(v=>!v);else setDesktopRail(v=>!v)}}><Menu/></button><CodeBrand size={42}/><div className="agcode-grow"><strong>AgntiaPro</strong><div className="agcode-subbrand">Code &lt;/&gt;</div></div><button className="agcode-icon" aria-label="Configuración" onClick={()=>setSettings(true)}><Settings size={20}/></button><span className="agcode-profile" aria-label="Perfil de ejemplo">AG</span></header>
 <main className="agcode-main">{view!=="estudio"?(view==="proyectos"||view==="chats"||view==="agente"?<BuildWorkspace key={view} view={view} onChat={()=>setView("estudio")}/>:view==="despliegues"||view==="infraestructura"||view==="dominios"||view==="datos"?<PublishWorkspace key={view} view={view}/>:view==="entornos"||view==="pruebas"||view==="observabilidad"?<QualityWorkspace key={view} view={view}/>:view==="academia"||view==="bitacora"?<LearningWorkspace key={view} view={view}/>:<TechnicalWorkspace key={view} view={view}/>):current?<div className="agcode-thread">{current.messages.map(m=><CodeMessage key={m.id} message={m}/>)}<p className="agcode-muted">Vista previa temporal. No se ha enviado ni guardado esta conversación en Computer.</p></div>:<><div className="agcode-welcome"><CodeBrand size={100}/><h1>Agntia Code</h1><p>Tu entorno de desarrollo con IA.</p><p>Construye, analiza y refactoriza tu código.</p></div><svg className="agcode-wave" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="agcode-wave-fill" x2="0" y2="1"><stop stopColor="#e5d9fa"/><stop offset="1" stopColor="#fff"/></linearGradient></defs><path d="M0 90 Q180 0 370 95 T700 85 T1000 20 V200 H0Z" fill="url(#agcode-wave-fill)"/></svg></>}</main>
 {view==="estudio"&&<footer className="agcode-bottom"><CodeComposer draft={draft} onDraft={setDraft} models={previewModels} selection={current?.selection??selection} onSelection={setSelection} state="idle" connected={false} locked={!!current} onSend={()=>submit()} onStop={()=>{}}/></footer>}
 </section>{settings&&<CodePermissions onClose={()=>setSettings(false)}/>}
 </div>;
}
