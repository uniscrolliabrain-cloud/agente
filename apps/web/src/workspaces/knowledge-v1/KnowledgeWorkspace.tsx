import {useState,useRef,useEffect,type ReactNode} from "react";
import { txt } from "../../i18n";
import {Home,BookOpen,PanelLeft,Search,Plus,ChevronRight,ChevronDown,Star,Network,History,Notebook,MessageCircle,X,GripVertical,FileText,ArrowLeft} from "lucide-react";
import {initial,type Page,type Block} from "./model";
import {isSyntheticWorkspace} from "../../api/client";
import RealKnowledge from "./RealKnowledge";
import Mediateca from "./Mediateca";
import BuscadorTodo from "./BuscadorTodo";
import {useAppBridge} from "../../lib/app-bridge";
import {Cabecera,Pantalla} from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";
import "../../design-system/editorial-tokens.css";
import "./knowledge.css";
import ArticleEditor from "./ArticleEditor";
import LibraryHome,{LibraryHero,notebookIds} from "./LibraryHome";
import ChatDock from "../chat-transversal-v3/ChatDock";
import {useOrderedList} from "../../ux/useOrderedList";
import {OrderAnnounce,OrderGhost} from "../../ux/OrderGhost";
import {useRailSwipe} from "../../ux/useRailSwipe";

// KW_NAV_ALIGN_V1 - el menú usa el mismo idioma que las barras de las meta-apps:
// icono de 16, etiqueta de 12 y una sola columna de arranque.
function NavIcon({id}:{id:string}){
 const Icon = id==="page" ? Home
  : id==="favorites" ? Star
  : id==="graph" ? Network
  : id==="activity" ? History
  : BookOpen;
 return <Icon size={16} strokeWidth={1.7} aria-hidden="true"/>;
}
import ChatSheet from "../chat-transversal-v3/ChatSheet";
import "../chat-transversal-v3/chat-v3.css";
// NAV_KNOWLEDGE_V1 - el workspace tiene un solo menú: el de Conocimiento. La
// navegación entre áreas la da la app, así que aquí no se duplica.
type AppNavView="today"|"apps"|"documents"|"projects"|"team"|"formation";
export default function KnowledgeWorkspace(_props:{onNavigate?:(view:AppNavView)=>void}={}){return isSyntheticWorkspace()?<DemoKnowledge/>:<KnowledgeHome/>;}
// MEDIATECA_V1 - Conocimiento reúne la mediateca, el buscador de todo y la memoria de la empresa.
const KNOWLEDGE_TABS=[["memoria",txt("Lo que sabe tu equipo")],["mediateca",txt("Fotos y vídeos")],["buscar",txt("Buscar en todo")]] as const;
type KnowledgeTab=(typeof KNOWLEDGE_TABS)[number][0];
function KnowledgeHome(){
 const [tab,setTab]=useState<KnowledgeTab>(()=>{const v=localStorage.getItem("agntia_kw_tab");return v==="buscar"||v==="mediateca"?v:"memoria";});
 useEffect(()=>{localStorage.setItem("agntia_kw_tab",tab);},[tab]);
 const bridge=useAppBridge();
 return <Pantalla className="es-root cu-wide kn-root">
  <Cabecera title={txt("Conocimiento")} star onBack={()=>bridge?.go("apps")} action={null}/>
  <Abajo><nav className="es-tabs" aria-label={txt("Qué ver")}>{KNOWLEDGE_TABS.map(([id,label])=><button key={id} type="button" aria-current={tab===id?"page":undefined} onClick={()=>setTab(id)}>{label}</button>)}</nav></Abajo>
  <div className="es-body">{tab==="mediateca"?<Mediateca/>:tab==="buscar"?<BuscadorTodo/>:<RealKnowledge/>}</div>
 </Pantalla>;
}
function DemoKnowledge(){
 const [pages,setPages]=useState(initial),[id,setId]=useState("home"),[open,setOpen]=useState(true),[width,setWidth]=useState(70),[expanded,setExpanded]=useState<string[]>(["home","p3"]),[query,setQuery]=useState(""),[view,setView]=useState("page"),[favorites,setFavorites]=useState<string[]>([]),[chat,setChat]=useState(false),[draft,setDraft]=useState(""),[messages,setMessages]=useState<string[]>([]),[editingHome,setEditingHome]=useState(false),[menu,setMenu]=useState(false),[history,setHistory]=useState<string[]>([]),[mobile,setMobile]=useState(false),[chatWidth,setChatWidth]=useState(390);
 useEffect(()=>{const m=matchMedia("(max-width: 700px)");const sync=()=>setMobile(m.matches);sync();m.addEventListener("change",sync);return()=>m.removeEventListener("change",sync);},[]);
 const root=useRef<HTMLDivElement>(null),drag=useRef<{x:number;width:number}|null>(null);
 const page=pages.find(p=>p.id===id)??pages[0];
 const go=(next:string)=>{if(next!==id)setHistory(xs=>[...xs,id]);setId(next);setEditingHome(false);setMenu(false);setView("page");setQuery("");setOpen(false);};
 const update=(patch:Partial<Page>)=>setPages(xs=>xs.map(p=>p.id===page.id?{...p,...patch}:p));
 const add=(kind:Block["kind"])=>{update({blocks:[...page.blocks,{id:crypto.randomUUID(),kind,text:kind==="heading"?txt("Nuevo encabezado"):""}]});setMenu(false);};
 const create=()=>{const next=crypto.randomUUID();setPages(xs=>[...xs,{id:next,parent:page.id,title:txt("Nueva página"),author:"Equipo",blocks:[]}]);setExpanded(xs=>[...new Set([...xs,page.id])]);go(next);};
 const tree=(parent:string|null,depth=0):ReactNode=>pages.filter(p=>p.parent===parent).map(p=>{const children=pages.some(x=>x.parent===p.id),isOpen=expanded.includes(p.id);return <div key={p.id}><div className="kw-tree-row" style={{paddingLeft:depth*12}}><button aria-label={isOpen?txt("Contraer"):txt("Expandir")} disabled={!children} onClick={()=>setExpanded(xs=>isOpen?xs.filter(x=>x!==p.id):[...xs,p.id])}>{isOpen?<ChevronDown size={14}/>:<ChevronRight size={14}/>}</button><button aria-current={id===p.id?"page":undefined} onClick={()=>go(p.id)}><FileText size={15}/>{p.title}</button></div>{isOpen&&tree(p.id,depth+1)}</div>});
 const links=page.blocks.filter(b=>b.target);
 const home=id==="home"&&view==="page";
 const SPACE:[string,string][]=[["page",txt("Inicio")],["favorites",txt("Favoritos")],["graph",txt("Mapa")],["activity",txt("Actividad")],["notebooks",txt("Cuadernos")]];
 const spaceOrder=useOrderedList({ids:SPACE.map(([v])=>v),storageKey:"agntia_kw_nav_order_v1"});
 useRailSwipe({open,onOpen:()=>{setOpen(true);setChat(false);},onClose:()=>setOpen(false)});
 const toggleFavorite=(target:string)=>setFavorites(xs=>xs.includes(target)?xs.filter(x=>x!==target):[...xs,target]);
 return <div ref={root} className="agntia-workspace kw" style={{"--kw-width":width+"%"} as React.CSSProperties}>
 <OrderGhost drag={spaceOrder.drag}/><OrderAnnounce text={spaceOrder.announce}/>
 <header className="kw-top"><button aria-label={txt("Volver")} disabled={!history.length} onClick={()=>{setId(history[history.length-1]);setHistory(xs=>xs.slice(0,-1));setView("page");setQuery("");}}><ArrowLeft size={18}/></button><button aria-label={txt("Menú de conocimiento")} aria-expanded={open} onClick={()=>{setOpen(!open);setChat(false);}}><PanelLeft size={20}/></button><span>{txt("Mi empresa / Conocimiento /")}{" "}{page.title}</span><button aria-label={txt("Favorito")} aria-pressed={favorites.includes(id)} onClick={()=>setFavorites(xs=>xs.includes(id)?xs.filter(x=>x!==id):[...xs,id])}><Star size={18} fill={favorites.includes(id)?"currentColor":"none"}/></button><button onClick={create}><Plus size={17}/> {" "}{txt("Nuevo artículo")}</button></header>
 <div className="kw-body">{open&&<><button className="kw-scrim" aria-label={txt("Cerrar menú")} onClick={()=>setOpen(false)}/><aside className="kw-nav"><div className="kw-nav-head"><BookOpen size={21}/><strong>{txt("Conocimiento")}</strong><button aria-label={txt("Cerrar menú")} onClick={()=>setOpen(false)}><X size={18}/></button></div><button className="kw-new" onClick={create}><Plus size={16}/> {" "}{txt("Nueva página")}</button><small>{txt("MI ESPACIO")}</small>{spaceOrder.sortList(SPACE.map(([v,t])=>({id:v,label:t}))).map(({id:v,label:t})=><button key={v} {...spaceOrder.bindRow(v,t)} onClick={()=>{if(spaceOrder.onRowClick(v))return;if(v==="page")go("home");else{setView(v);setOpen(false);}}}><NavIcon id={v}/><span>{t}</span></button>)}<small>{txt("CONOCIMIENTO EMPRESARIAL")}</small>{tree("home")}<small>{txt("EXPLORACIÓN")}</small>{[["graph",txt("Mapa de conocimiento")],["activity",txt("Actividad")],["notebooks",txt("Cuadernos")]].map(([v,t])=><button key={v} onClick={()=>{setView(v);setOpen(false);}}><NavIcon id={String(v)}/><span>{t}</span></button>)}<button className="kw-grip" role="slider" aria-label={txt("Ancho del menú")} aria-valuemin={35} aria-valuemax={90} aria-valuenow={width} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();setWidth(w=>Math.max(35,Math.min(90,w+(e.key==="ArrowRight"?5:-5))));}}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,width};}} onPointerMove={e=>{if(drag.current)setWidth(Math.max(35,Math.min(90,drag.current.width+(e.clientX-drag.current.x)*100/(root.current?.clientWidth||1))));}} onPointerUp={()=>{drag.current=null;setWidth(w=>[35,70,90].reduce((a,b)=>Math.abs(b-w)<Math.abs(a-w)?b:a));}} onPointerCancel={()=>{drag.current=null;}}/></aside></>}
 {chat&&!mobile&&<div className="ctv kw-chat-host" style={{width:chatWidth}}><ChatDock expanded={false} onWidthChange={setChatWidth}><div className="kw-chat-content"><header>{txt("LAIA · Demo")}{" "}<button onClick={()=>setChat(false)} aria-label={txt("Cerrar chat")}><X size={18}/></button></header><p>{txt("Contexto:")}{" "}{page.title}</p>{messages.map((m,i)=><p key={i}>{m}</p>)}<form onSubmit={e=>{e.preventDefault();if(draft.trim()){setMessages(xs=>[...xs,draft,txt("Consulta registrada en esta demostración.")]);setDraft("");}}}><input aria-label={txt("Mensaje")} value={draft} onChange={e=>setDraft(e.target.value)}/><button>{txt("Enviar")}</button></form></div></ChatDock></div>}<main className="kw-main"><article className={"kw-paper"+(home?" kw-home":"")}>{home?<LibraryHero title={page.title} intro={page.blocks.find(b=>b.id==="intro")?.text??""} onTitle={title=>update({title})} onIntro={text=>update({blocks:page.blocks.map(b=>b.id==="intro"?{...b,text}:b)})}/>:<><BookOpen className="kw-emblem" size={42} strokeWidth={1.2}/><h1>{view==="page"?page.title:({graph:txt("Mapa de conocimiento"),activity:txt("Actividad"),notebooks:txt("Cuadernos"),favorites:txt("Favoritos")} as Record<string,string>)[view]}</h1></>}<div className="kw-search-row"><label className="kw-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={txt("Busca una idea, una página o algo que tu empresa sabe…")}/></label><button onClick={()=>{setChat(true);setOpen(false);}}><MessageCircle size={17}/> {" "}{txt("Preguntar a LAIA")}</button></div><nav className="kw-tabs">{[["page",txt("Biblioteca"),BookOpen],["graph",txt("Mapa"),Network],["activity",txt("Actividad"),History],["notebooks",txt("Cuadernos"),Notebook]].map(([v,t,I])=>{const Icon=I as typeof BookOpen;return <button key={String(v)} aria-current={view===v?"page":undefined} onClick={()=>setView(String(v))}><Icon size={16}/>{String(t)}</button>})}</nav>
 {query?<div>{pages.filter(p=>(p.title+" "+p.blocks.map(b=>b.text).join(" ")).toLowerCase().includes(query.toLowerCase())).map(p=><button className="kw-result" key={p.id} onClick={()=>go(p.id)}>{p.title}<small>{p.author}</small></button>)}</div>:view==="page"?<>{home&&<><LibraryHome pages={pages} blocks={page.blocks} go={go} favorites={favorites} toggleFavorite={toggleFavorite}/><button className="kw-add" onClick={()=>setEditingHome(!editingHome)}>{editingHome?txt("Cerrar edición"):txt("Editar bloques de inicio")}</button></>}{!home&&<ArticleEditor key={page.id} page={page} pages={pages} update={update} go={go}/>}{home&&editingHome&&<><div className="kw-blocks">{page.blocks.map(b=><div className={"kw-block kw-"+b.kind} key={b.id}><button className="kw-block-grip" aria-label={txt("Mover bloque hacia arriba")} onClick={()=>{const bs=[...page.blocks],i=bs.findIndex(x=>x.id===b.id);if(i>0){[bs[i-1],bs[i]]=[bs[i],bs[i-1]];update({blocks:bs});}}}><GripVertical size={15}/></button>{b.kind==="link"?<button className="kw-link" onClick={()=>b.target&&go(b.target)}><FileText size={18}/>{b.text}<ChevronRight size={14}/></button>:<textarea rows={Math.max(1,b.text.split("\n").length,Math.ceil(b.text.length/85))} aria-label={txt("Bloque editable")} onKeyDown={e=>{if(e.key==="/"&&!b.text){e.preventDefault();setMenu(true);}}} value={b.text} onChange={e=>update({blocks:page.blocks.map(x=>x.id===b.id?{...x,text:e.target.value}:x)})}/>}</div>)}</div><button className="kw-add" onClick={()=>setMenu(!menu)}><Plus size={16}/> {" "}{txt("Añadir bloque")}</button>{menu&&<div className="kw-insert">{(["text","heading","note"] as const).map(k=><button key={k} onClick={()=>add(k)}>{{text:"Texto",heading:"Encabezado",note:"Nota"}[k]}</button>)}</div>}<section className="kw-related"><h2>{txt("Referencias entrantes")}</h2>{pages.filter(p=>p.blocks.some(b=>b.target===id)).map(p=><button key={p.id} onClick={()=>go(p.id)}>{p.title}</button>)}</section></>}</>:view==="graph"?<div className="kw-graph"><strong>{page.title}</strong>{links.map(b=><button key={b.id} onClick={()=>b.target&&go(b.target)}>{b.text}</button>)}{!links.length&&<p>{txt("Sin conexiones salientes.")}</p>}</div>:<div>{pages.filter(p=>view==="favorites"?favorites.includes(p.id):view==="notebooks"?notebookIds.includes(p.id):p.id!=="home").map(p=><button className="kw-result" key={p.id} onClick={()=>go(p.id)}>{p.title}<small>{p.author}</small></button>)}</div>}</article></main></div>
 <button className="kw-chat-toggle" onClick={()=>{setChat(!chat);setOpen(false);}}><MessageCircle size={18}/> {" "}{txt("Chat")}</button>{chat&&mobile&&<div className="ctv kw-mobile-chat"><ChatSheet onClose={()=>setChat(false)} onExpand={()=>setChat(false)} onOpenSettings={()=>setChat(false)}><section className="kw-chat-content"><header>{txt("LAIA · Demo")}{" "}<button aria-label={txt("Cerrar chat")} onClick={()=>setChat(false)}><X size={18}/></button></header><p>{txt("Contexto:")}{" "}{page.title}</p>{messages.map((m,i)=><p key={i}>{m}</p>)}<form onSubmit={e=>{e.preventDefault();if(draft.trim()){setMessages(xs=>[...xs,draft,txt("Consulta registrada en esta demostración.")]);setDraft("");}}}><input aria-label={txt("Mensaje")} value={draft} onChange={e=>setDraft(e.target.value)}/><button>{txt("Enviar")}</button></form></section></ChatSheet></div>}</div>;
}
