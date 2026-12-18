import { useState, type ReactNode } from "react";
import { Menu, X, Plus, MessageSquare, ArrowLeft } from "lucide-react";
import { CanonicalCodeExecution } from "./CanonicalCodeExecution";
import { GovernedRepositories } from "./GovernedRepositories";
import { GovernedCampaigns } from "./GovernedCampaigns";
import { CodeBrand } from "./CodeBrand";
import "../styles/code-shell.css";

export interface CanonicalCodeChatProps {
 panel:ReactNode; threads:readonly {id:string;title:string}[]; activeId:string|null;
 onSelect:(id:string)=>void; onNew:()=>void;
}
export function CanonicalCodeChat({chat,onClose}:{chat:CanonicalCodeChatProps;onClose:()=>void}){
 const [repositories,setRepositories]=useState(false);
 const [execution,setExecution]=useState(false);
 const [campaigns,setCampaigns]=useState(false);
 const [mobile,setMobile]=useState(false);
 const [desktop,setDesktop]=useState(true);
 return <div className="agcode-shell agcode-canonical" role="region" aria-label="Agntia Code">
 {mobile&&<button className="agcode-scrim" aria-label="Cerrar menú" onClick={()=>setMobile(false)}/>}
 <aside id="agcode-navigation" className={"agcode-rail"+(mobile?" agcode-mobile-open":"")+(desktop?"":" agcode-desktop-hidden")}>
 <div className="agcode-row"><CodeBrand size={44}/><div className="agcode-grow"><small>AgntiaPro</small><h2>Agntia Code</h2></div><button className="agcode-icon agcode-rail-close" aria-label="Cerrar menú" onClick={()=>setMobile(false)}><X/></button></div>
 <nav className="agcode-nav" aria-label="Conversaciones"><button onClick={()=>{chat.onNew();setExecution(false);setCampaigns(false);setRepositories(false);setMobile(false);}}><Plus size={19}/> Nueva conversación</button>
 <strong>Chats ({chat.threads.length})</strong>{chat.threads.map(thread=><button key={thread.id} aria-current={chat.activeId===thread.id?"page":undefined} onClick={()=>{chat.onSelect(thread.id);setExecution(false);setCampaigns(false);setRepositories(false);setMobile(false);}}><MessageSquare size={18}/><span className="agcode-chat-title">{thread.title}</span></button>)}</nav>
 <nav className="agcode-nav" aria-label="Herramientas"><button aria-pressed={execution} onClick={()=>{setExecution(v=>!v);setRepositories(false);setCampaigns(false);setMobile(false);}}>Terminal y ejecuciones</button><button aria-pressed={campaigns} onClick={()=>{setCampaigns(v=>!v);setRepositories(false);setExecution(false);setMobile(false);}}>Campañas y macroturnos</button><button aria-pressed={repositories} onClick={()=>{setRepositories(v=>!v);setExecution(false);setCampaigns(false);setMobile(false);}}>Repositorios y ramas</button></nav>
 <div className="agcode-grow"/><button className="agcode-row" onClick={onClose}><ArrowLeft size={20}/> Volver a la app</button>
 </aside>
 <section className="agcode-stage"><header className="agcode-top"><button className="agcode-icon" aria-label="Alternar menú" aria-controls="agcode-navigation" onClick={()=>{if(window.matchMedia("(max-width:767px)").matches)setMobile(v=>!v);else setDesktop(v=>!v);}}><Menu size={23}/></button><span>{execution?"Terminal y ejecuciones":campaigns?"Campañas y macroturnos":repositories?"Repositorios y ramas":"Conversación"}</span><button className="agcode-icon" aria-label="Cerrar Agntia Code" onClick={onClose}><X size={20}/></button></header>
 <div style={{display:"flex",flex:"1 1 0",minHeight:0,flexDirection:"column"}}><div style={{display:execution||campaigns||repositories?"none":"flex",flex:"1 1 0",minHeight:0,flexDirection:"column"}}>{chat.panel}</div>{execution?<CanonicalCodeExecution/>:campaigns?<GovernedCampaigns/>:repositories?<GovernedRepositories/>:null}</div>
 </section></div>;
}
