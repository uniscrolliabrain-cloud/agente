import InkTitle from "../../components/InkTitle";
import {useEffect,useRef,useState} from "react";
import {useAppBridge} from "../../lib/app-bridge";
import {useLiveRefresh} from "../../hooks/useLiveRefresh";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {coverUrl} from "./catalog";
import {ProjectBoard} from "../../product/work/ProjectBoard";
import "../tasks-automations-v1/workspace.css";
import LeadShelf from "./LeadShelf";
import ProjectContent from "./ProjectContent";
import {createProject} from "../../api/projects";
import {projectPortfolio,searchDirectory,matchingProjects,projectStatus} from "../../product/company/directory";
import {validatePortfolioPage,type PortfolioProject,type PortfolioCursor} from "./live-portfolio-model";
const when=(at:string)=>Number.isFinite(Date.parse(at))?new Date(at).toLocaleDateString("es-ES",{dateStyle:"medium"}):"Fecha no disponible";
function Rail({title,items,open,saved,toggle}:{title:string;items:PortfolioProject[];open:(id:string)=>void;saved:string[];toggle:(id:string)=>void}){
 const rail=useRef<HTMLDivElement>(null);
 if(!items.length)return null;
 return <section className="cv-shelf"><header><h2>{title}</h2><div><button aria-label="Anterior" onClick={()=>rail.current?.scrollBy({left:-rail.current.clientWidth*.85,behavior:"smooth"})}>‹</button><button aria-label="Siguiente" onClick={()=>rail.current?.scrollBy({left:rail.current.clientWidth*.85,behavior:"smooth"})}>›</button></div></header><div className="cv-rail" ref={rail}>{items.map(p=><article key={p.id} className="cv-card" style={{backgroundImage:"linear-gradient(0deg,#171322e8,transparent 85%),url("+coverUrl("work")+")"}}><button className="cv-open" onClick={()=>open(p.id)}><small>Proyecto · {projectStatus(p.status)}</small><h3>{p.name}</h3><span>{when(p.updatedAt)}</span></button><button className="cv-save" aria-label="Mi lista temporal" aria-pressed={saved.includes(p.id)} onClick={()=>toggle(p.id)}>{saved.includes(p.id)?"✓":"+"}</button></article>)}</div></section>;
}
export default function LivePortfolio(){
 const bridge=useAppBridge();
 const [session]=useState(captureSession),[rows,setRows]=useState<PortfolioProject[]>([]),[cursor,setCursor]=useState<PortfolioCursor|null>(null);
 const [request,setRequest]=useState<{cursor:PortfolioCursor|null;revision:number;quiet?:boolean}>({cursor:null,revision:0}),paged=useRef(false);
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [board,setBoard]=useState(false),[name,setName]=useState(""),[adding,setAdding]=useState(false),[addError,setAddError]=useState("");
 const [query,setQuery]=useState(""),[filter,setFilter]=useState("Todos"),[saved,setSaved]=useState<string[]>([]),[selected,setSelected]=useState<string|null>(bridge?.target?.view==="projects"?bridge.target.id:null),[hero,setHero]=useState<string|null>(null),[tab,setTab]=useState("Resumen");
 useEffect(()=>{
  const controller=new AbortController();if(!request.quiet)setState("loading");
  if(!session.session?.tenantId||!session.isCurrent()){setState("error");setError("Empresa no resuelta");return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/portfolio/projects"+suffix,{signal:controller.signal}).then(raw=>{
   const page=validatePortfolioPage(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   const more=paged.current=Boolean(request.cursor)||(paged.current&&Boolean(request.quiet));
   setRows(old=>more?[...new Map([...old,...page.items].map(p=>[p.id,p])).values()]:page.items);if(!request.quiet||!more)setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;if(request.quiet&&!(e instanceof ApiError&&e.status===403))return;setRows([]);setSelected(null);setHero(null);setSaved([]);setCursor(null);setState("error");setError(e instanceof ApiError&&e.status===403?"Acceso denegado":"No se pudo verificar la cartera");});
  return()=>controller.abort();
 },[request,session]);
 useLiveRefresh(()=>{if(state==="ready")setRequest(old=>({cursor:null,revision:old.revision+1,quiet:true}));});
 if(!session.isCurrent())return null;
 const add=async()=>{
  if(adding||!name.trim()||!session.isCurrent())return;
  setAdding(true);setAddError("");
  try{await createProject({name:name.trim()});if(session.isCurrent()){setName("");refresh();}}
  catch{if(session.isCurrent())setAddError("No se ha podido confirmar. Actualiza antes de volver a crearlo.");}
  finally{if(session.isCurrent())setAdding(false);}
 };
 const refresh=()=>{setRows([]);setSelected(null);setHero(null);setSaved([]);setCursor(null);setState("loading");setRequest(old=>({cursor:null,revision:old.revision+1}));};
 const supported=filter==="Todos"||filter==="Proyecto";
 const directory=rows.map(projectPortfolio);
 const found=new Set(searchDirectory(directory,query,"project").map(p=>p.ref.id));
 const visible=supported?rows.filter(p=>found.has(p.id)):[];
 const featured=visible.find(p=>p.id===hero)??visible[0],detail=rows.find(p=>p.id===selected);
 function open(id:string){setSelected(id);setTab("Resumen");}
 function toggle(id:string){setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 const shelf=(title:string,items:PortfolioProject[])=><Rail key={title} title={title} items={items} open={open} saved={saved} toggle={toggle}/>;
 return <main className="cv-root"><header className="cv-heading"><small>SISTEMA OPERATIVO EMPRESARIAL</small><h1><InkTitle>Cartera.</InkTitle></h1><p>Las relaciones que hacen crecer tu empresa.</p><input aria-label="Buscar cartera" placeholder="Buscar proyecto…" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={refresh}>Actualizar</button><button aria-pressed={board} onClick={()=>setBoard(v=>!v)}>{board?"Ver cartera":"Ver tablero"}</button><nav>{["Todos","Cliente","Proyecto","Lead","Campaña","Propuesta","Factura","Contrato","Soporte"].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>setFilter(k)}>{k}</button>)}</nav></header>
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando cartera…</p>:!supported?(filter==="Lead"?null:<p className="cv-empty">Todavía no hay nada guardado aquí.</p>):<>
 {board?<ProjectBoard items={visible} onOpen={open}/>:<>{featured&&<section className="cv-hero" style={{backgroundImage:"linear-gradient(90deg,#171322e8,transparent),url("+coverUrl("work")+")"}}><small>PROYECTO · {projectStatus(featured.status)}</small><h2>{featured.name}</h2><p>Actualizado: {when(featured.updatedAt)}</p><div><button onClick={()=>open(featured.id)}>Revisar ahora</button><button onClick={()=>toggle(featured.id)}>{saved.includes(featured.id)?"✓ En mi lista":"+ Mi lista"}</button></div><nav>{visible.slice(0,6).map(p=><button key={p.id} aria-label={p.name} aria-pressed={featured.id===p.id} onClick={()=>setHero(p.id)}>●</button>)}</nav></section>}
 {shelf("Mi lista temporal",visible.filter(p=>saved.includes(p.id)))}{shelf("Explorar cartera",visible)}{shelf("Seguir trabajando",visible.filter(p=>p.status==="active"))}</>}
 <form className="cv-new" onSubmit={e=>{e.preventDefault();void add();}}><input aria-label="Nombre del proyecto nuevo" placeholder="Nombre del proyecto nuevo" maxLength={200} value={name} onChange={e=>setName(e.target.value)}/><button disabled={adding||!name.trim()}>{adding?"Creando…":"Crear proyecto"}</button></form>{addError&&<p role="alert">{addError}</p>}
 {!visible.length&&<p>{rows.length?"Ningún proyecto coincide con tu búsqueda.":"Todavía no hay proyectos. Crea el primero."}</p>}
 {cursor&&<button onClick={()=>setRequest(old=>({cursor,revision:old.revision+1}))}>Cargar más</button>}
 </>}
 {(filter==="Lead"||(filter==="Todos"&&!board))&&<LeadShelf query={query}/>}
 {state==="ready"&&detail&&<div className="cv-overlay" onClick={()=>setSelected(null)}><article role="dialog" aria-modal="true" aria-label={detail.name} className="cv-detail" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setSelected(null)}}><div className="cv-detail-hero" style={{backgroundImage:"linear-gradient(0deg,#171322d9,transparent),url("+coverUrl("work")+")"}}><button autoFocus className="cv-close" onClick={()=>setSelected(null)}>Cerrar ×</button><h2>{detail.name}</h2><p>Proyecto · {projectStatus(detail.status)}</p></div><div className="cv-detail-body"><nav>{["Resumen","Desarrollo","Relaciones","Galería","Actividad"].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</nav>
 {tab==="Resumen"?<><p>Creado: {when(detail.createdAt)}</p><p>Actualizado: {when(detail.updatedAt)}</p></>:null}{tab!=="Relaciones"&&<ProjectContent id={detail.id} name={detail.name} revision={detail.updatedAt} part={tab}/>}{tab==="Relaciones"?<><p>Otros proyectos del mismo cliente.</p>{matchingProjects(projectPortfolio(detail),directory).map(p=><button key={p.ref.id} onClick={()=>open(p.ref.id)}>{p.name}</button>)}</>:null}<button onClick={()=>toggle(detail.id)}>{saved.includes(detail.id)?"Quitar de mi lista temporal":"Añadir a mi lista temporal"}</button></div></article></div>}</main>;
}
