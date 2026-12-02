import { useEffect, useRef, useState } from "react";
import { Menu, X, Plus, Settings, MessageSquare, Github, ArrowLeft, Code2, Layers, FolderGit2, Bot, FileCode2, Terminal, GitBranch, GitPullRequest, Rocket, Server, Globe, Database, KeyRound, FlaskConical, Activity, GraduationCap, BookOpen, ChevronDown } from "lucide-react";
import { CodeComposer, previewModels } from "./CodeComposer";
import { CodePermissions } from "./CodePermissions";
import { useCodeLive } from "../hooks/useCodeLive";
import { CodeMessage, ApprovalCard } from "./CodeMessage";
import { useCodePreview } from "../hooks/useCodePreview";
import { LearningWorkspace, type LearningView } from "./LearningWorkspace";
import { QualityWorkspace, type QualityView } from "./QualityWorkspace";
import { PublishWorkspace, type PublishView } from "./PublishWorkspace";
import { TechnicalWorkspace, type TechnicalView } from "./TechnicalWorkspace";
import { BuildWorkspace, type BuildView } from "./BuildWorkspace";
import { CodeBrand } from "./CodeBrand";
import "../styles/code-shell.css";

type WorkspaceId="estudio"|BuildView|TechnicalView|PublishView|QualityView|LearningView;
const groups = [
 {name:"Construir",items:[["estudio","Estudio de código",Code2],["proyectos","Proyectos",FolderGit2],["chats","Chats de construcción",MessageSquare],["agente","Agente de código",Bot],["editor","Editor",FileCode2],["terminal","Terminal",Terminal]]},
 {name:"Integrar",items:[["repositorios","Repositorios",Github],["ramas","Ramas y Pull Requests",GitBranch],["revisiones","Revisiones",GitPullRequest]]},
 {name:"Publicar",items:[["despliegues","Despliegues",Rocket],["infraestructura","Infraestructura",Server],["dominios","Dominios y DNS",Globe],["datos","Datos",Database],["entornos","Entornos y secretos",KeyRound]]},
 {name:"Aprender",items:[["pruebas","Pruebas y calidad",FlaskConical],["observabilidad","Observabilidad",Activity],["academia","Academia",GraduationCap],["bitacora","Bitácora",BookOpen]]}
] as const;
export function CodeChatShell({onClose,onLegacy,live=false}:{onClose:()=>void;onLegacy?:()=>void;live?:boolean}) {
 const [view,setView]=useState<WorkspaceId>("estudio");
 const [expanded,setExpanded]=useState<string[]>(["Construir"]);
 const [rail,setRail]=useState(false);
 const [desktopRail,setDesktopRail]=useState(true);
 const preview=useCodePreview();
 const remote=useCodeLive(live);
 const {chats,active,setActive,draft,setDraft,selection,setSelection,current,submit}=live?remote:preview;
 const connected=live&&remote.connected;
 const [settings,setSettings]=useState(false);
 const menuRef=useRef<HTMLButtonElement>(null);
 const railRef=useRef<HTMLElement>(null);
 useEffect(()=>{if(!rail)return;railRef.current?.querySelector<HTMLButtonElement>(".agcode-rail-close")?.focus();return()=>menuRef.current?.focus()},[rail]);
 useEffect(()=>{const media=window.matchMedia("(max-width:767px)");const change=()=>setRail(false);media.addEventListener("change",change);return()=>media.removeEventListener("change",change)},[]);
 useEffect(()=>{const group=groups.find(g=>g.items.some(item=>item[0]===view));if(group)setExpanded(prev=>prev.includes(group.name)?prev:[...prev,group.name]);},[view]);
 useEffect(()=>{if(!rail)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setRail(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[rail]);
 return <div className="agcode-shell" role="region" aria-label="Agntia Code">
 {rail&&<button className="agcode-scrim" aria-label="Cerrar menú" onClick={()=>setRail(false)}/>}
 <aside ref={railRef} id="agcode-navigation" className={"agcode-rail"+(rail?" agcode-mobile-open":"")+(desktopRail?"":" agcode-desktop-hidden")}>
 <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2><p className="agcode-muted">Construir con lenguaje natural</p></div><button className="agcode-icon agcode-rail-close" aria-label="Cerrar menú" onClick={()=>setRail(false)}><X/></button></div>
 <div className="agcode-card agcode-row"><Github size={21}/><div className="agcode-grow"><strong>Repositorio</strong><div className="agcode-muted">{live ? remote.checkout || "Computer sin conexión" : "Sin conexión · vista previa"}</div></div></div>
 <nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>{setView("estudio");setActive(null);setDraft("");setRail(false)}}><Plus size={19}/> Nueva conversación</button><strong>Chats ({chats.length})</strong>{chats.map(c=><button key={c.id} aria-current={view==="estudio"&&active===c.id?"page":undefined} onClick={()=>{setView("estudio");setActive(c.id);setDraft("");setSelection(c.selection);setRail(false)}}><MessageSquare size={18}/><span className="agcode-chat-title">{c.title}</span></button>)}</nav>
 <div className="agcode-workspace-nav">{groups.map(group=><nav key={group.name} className="agcode-nav" aria-label={group.name}><button className="agcode-group-toggle" aria-expanded={expanded.includes(group.name)} onClick={()=>setExpanded(prev=>prev.includes(group.name)?prev.filter(n=>n!==group.name):[...prev,group.name])}><span>{group.name}</span><ChevronDown size={15}/></button>{expanded.includes(group.name)&&group.items.map(([id,label,Icon])=><button key={id} aria-current={view===id?"page":undefined} onClick={()=>{setView(id);setRail(false)}}><Icon size={18}/><span>{label}</span></button>)}</nav>)}{onLegacy&&<button className="agcode-legacy-link" onClick={onLegacy}><Layers size={17}/> Workspaces anteriores</button>}</div>
 <div className="agcode-grow"/><div className="agcode-card"><strong>{connected ? "Computer conectado" : "Computer sin conectar"}</strong><p className="agcode-muted">{live ? (remote.executionBusy ? "Ejecución activa" : "Entorno privado") : "Vista previa UX · sin ejecución"}</p></div><button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/> Volver a la app</button>
 </aside>
 <section className="agcode-stage"><header className="agcode-top"><button ref={menuRef} className="agcode-icon" aria-label="Alternar menú" aria-controls="agcode-navigation" onClick={()=>{if(window.matchMedia("(max-width:767px)").matches)setRail(v=>!v);else setDesktopRail(v=>!v)}}><Menu/></button><CodeBrand size={42}/><div className="agcode-grow"><strong>AgntiaPro</strong><div className="agcode-subbrand">Code &lt;/&gt;</div></div><button className="agcode-icon" aria-label="Configuración" onClick={()=>setSettings(true)}><Settings size={20}/></button><span className="agcode-profile" aria-label="Perfil de ejemplo">AG</span></header>
 <main key={view} className={"agcode-main"+(view==="estudio"?"":" agcode-workspace-main")}>{view!=="estudio"?(view==="proyectos"||view==="chats"||view==="agente"?<BuildWorkspace key={view} view={view} onChat={()=>setView("estudio")}/>:view==="despliegues"||view==="infraestructura"||view==="dominios"||view==="datos"?<PublishWorkspace key={view} view={view}/>:view==="entornos"||view==="pruebas"||view==="observabilidad"?<QualityWorkspace key={view} view={view}/>:view==="academia"||view==="bitacora"?<LearningWorkspace key={view} view={view}/>:<TechnicalWorkspace key={view} view={view}/>):current?<div className="agcode-thread">{current.messages.map(m=><CodeMessage key={m.id} message={m}/>)}{!live&&<p className="agcode-muted">Vista previa temporal. No se ha enviado ni guardado esta conversación en Computer.</p>}{live&&remote.approvals.map(a=><ApprovalCard key={a.id} request={a} onDecision={remote.decide}/>)}</div>:<><div className="agcode-welcome"><CodeBrand size={100}/><h1>Agntia Code</h1><p>Tu entorno de desarrollo con IA.</p><p>Construye, analiza y refactoriza tu código.</p></div><svg className="agcode-wave" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="agcode-wave-fill" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#e5d9fa"/><stop offset="1" stopColor="#fff"/></linearGradient></defs><path d="M0 90 Q180 0 370 95 T700 85 T1000 20 V200 H0Z" fill="url(#agcode-wave-fill)"/></svg></>}</main>
 {view==="estudio" && ( <footer className="agcode-bottom">
 {live&&remote.error&&<p role="alert" className="agcode-muted">{remote.error}</p>}
 {live&&selection.engine==="openhands"&&<label className="agcode-row"><input type="checkbox" checked={remote.trustedHeadless} onChange={e=>remote.setTrustedHeadless(e.target.checked)}/> Autorizar OpenHands autónomo</label>}
 {live&&remote.models.find(m=>m.id===selection.model)?.provider==="muse"&&<label className="agcode-row"><input type="checkbox" checked={remote.contributorConsent} onChange={e=>remote.setContributorConsent(e.target.checked)}/> Acepto el tratamiento de datos del programa Contributor</label>}
 <CodeComposer draft={draft} onDraft={setDraft} models={live?remote.models:previewModels} selection={selection} onSelection={setSelection} state={live?remote.state:"idle"} connected={connected} preview={!live} stopping={live&&remote.stopping} sendAllowed={!live||remote.canSend} locked={!!current} onSend={auto=>void submit(auto)} onStop={()=>{if(live)void remote.stop()}}/>
 </footer>)}
 </section>{settings&&<CodePermissions onClose={()=>setSettings(false)} connected={connected} policy={remote.tools?.policy??{}} operations={remote.tools?.operations??[]} onChange={remote.changePolicy} controls={remote.controls??undefined} onControlsChange={remote.changeControls} executionBusy={remote.executionBusy}/>}
 </div>;
}
