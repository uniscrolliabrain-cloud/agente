import InkTitle from "../../components/InkTitle";
import {useEffect,useRef,useState} from "react";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {coverUrl} from "./catalog";
import {ProjectBoard} from "../../product/work/ProjectBoard";
import "../tasks-automations-v1/workspace.css";
import {projectPortfolio,searchDirectory,matchingProjects,projectStatus} from "../../product/company/directory";
import {validatePortfolioPage,type PortfolioProject,type PortfolioCursor} from "./live-portfolio-model";
const when=(at:string)=>Number.isFinite(Date.parse(at))?new Date(at).toLocaleDateString("es-ES",{dateStyle:"medium"}):"Fecha no disponible";
function Rail({title,items,open,saved,toggle}:{title:string;items:PortfolioProject[];open:(id:string)=>void;saved:string[];toggle:(id:string)=>void}){
 const rail=useRef<HTMLDivElement>(null);
 if(!items.length)return null;
 return <section className="cv-shelf"><header><h2>{title}</h2><div><button aria-label="Anterior" onClick={()=>rail.current?.scrollBy({left:-rail.current.clientWidth*.85,behavior:"smooth"})}>‹</button><button aria-label="Siguiente" onClick={()=>rail.current?.scrollBy({left:rail.current.clientWidth*.85,behavior:"smooth"})}>›</button></div></header><div className="cv-rail" ref={rail}>{items.map(p=><article key={p.id} className="cv-card" style={{backgroundImage:"linear-gradient(0deg,#171322e8,transparent 85%),url("+coverUrl("work")+")"}}><button className="cv-open" onClick={()=>open(p.id)}><small>Proyecto · {projectStatus(p.status)}</small><h3>{p.name}</h3><span>{when(p.updatedAt)}</span></button><button className="cv-save" aria-label="Mi lista temporal" aria-pressed={saved.includes(p.id)} onClick={()=>toggle(p.id)}>{saved.includes(p.id)?"✓":"+"}</button></article>)}</div></section>;
}
export default function LivePortfolio(){
 const [session]=useState(captureSession),[rows,setRows]=useState<PortfolioProject[]>([]),[cursor,setCursor]=useState<PortfolioCursor|null>(null);
 const [request,setRequest]=useState<{cursor:PortfolioCursor|null;revision:number}>({cursor:null,revision:0});
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [board,setBoard]=useState(false);
 const [query,setQuery]=useState(""),[filter,setFilter]=useState("Todos"),[saved,setSaved]=useState<string[]>([]),[selected,setSelected]=useState<string|null>(null),[hero,setHero]=useState<string|null>(null),[tab,setTab]=useState("Resumen");
 useEffect(()=>{
  const controller=new AbortController();setState("loading");
  if(!session.session?.tenantId||!session.isCurrent()){setState("error");setError("Empresa no resuelta");return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/portfolio/projects"+suffix,{signal:controller.signal}).then(raw=>{
   const page=validatePortfolioPage(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   setRows(old=>request.cursor?[...new Map([...old,...page.items].map(p=>[p.id,p])).values()]:page.items);setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;setRows([]);setSelected(null);setHero(null);setSaved([]);setCursor(null);setState("error");setError(e instanceof ApiError&&e.status===403?"Acceso denegado":"No se pudo verificar la cartera");});
  return()=>controller.abort();
 },[request,session]);
 if(!session.isCurrent())return null;
 const refresh=()=>{setRows([]);setSelected(null);setHero(null);setSaved([]);setCursor(null);setState("loading");setRequest(old=>({cursor:null,revision:old.revision+1}));};
 const supported=filter==="Todos"||filter==="Proyecto";
 const directory=rows.map(projectPortfolio);
 const found=new Set(searchDirectory(directory,query,"project").map(p=>p.ref.id));
 const visible=supported?rows.filter(p=>found.has(p.id)):[];
 const featured=visible.find(p=>p.id===hero)??visible[0],detail=rows.find(p=>p.id===selected);
 function open(id:string){setSelected(id);setTab("Resumen");}
 function toggle(id:string){setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 const shelf=(title:string,items:PortfolioProject[])=><Rail key={title} title={title} items={items} open={open} saved={saved} toggle={toggle}/>;
 return <main className="cv-root"><header className="cv-heading"><small>SISTEMA OPERATIVO EMPRESARIAL</small><h1><InkTitle>Cartera.</InkTitle></h1><p>Las relaciones que hacen crecer tu empresa.</p><p>Proyectos de tu ámbito personal en la empresa activa. Mi lista es temporal.</p><input aria-label="Buscar cartera" placeholder="Buscar proyecto…" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={refresh}>Actualizar</button><button aria-pressed={board} onClick={()=>setBoard(v=>!v)}>{board?"Ver cartera":"Ver tablero"}</button><nav>{["Todos","Cliente","Proyecto","Lead","Campaña","Propuesta","Factura","Contrato","Soporte"].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>setFilter(k)}>{k}</button>)}</nav></header>
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando cartera…</p>:!supported?<p>Esta categoría no está conectada a una fuente autorizada.</p>:<>
 {board?<ProjectBoard items={visible} onOpen={open}/>:<>{featured&&<section className="cv-hero" style={{backgroundImage:"linear-gradient(90deg,#171322e8,transparent),url("+coverUrl("work")+")"}}><small>PROYECTO · {projectStatus(featured.status)}</small><h2>{featured.name}</h2><p>Actualizado: {when(featured.updatedAt)}</p><div><button onClick={()=>open(featured.id)}>Revisar ahora</button><button onClick={()=>toggle(featured.id)}>{saved.includes(featured.id)?"✓ En mi lista":"+ Mi lista"}</button></div><nav>{visible.slice(0,6).map(p=><button key={p.id} aria-label={p.name} aria-pressed={featured.id===p.id} onClick={()=>setHero(p.id)}>●</button>)}</nav></section>}
 {shelf("Mi lista temporal",visible.filter(p=>saved.includes(p.id)))}{shelf("Explorar cartera",visible)}{shelf("Seguir trabajando",visible.filter(p=>p.status==="active"))}</>}
 <p>Valor, progreso, cobros y riesgos: fuentes verificadas pendientes.</p>{!visible.length&&<p>No hay proyectos en los registros cargados. Los datos históricos sin ámbito empresarial no se incluyen.</p>}
 {cursor&&<button onClick={()=>setRequest(old=>({cursor,revision:old.revision+1}))}>Cargar más</button>}
 </>}
 {state==="ready"&&detail&&<div className="cv-overlay" onClick={()=>setSelected(null)}><article role="dialog" aria-modal="true" aria-label={detail.name} className="cv-detail" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setSelected(null)}}><div className="cv-detail-hero" style={{backgroundImage:"linear-gradient(0deg,#171322d9,transparent),url("+coverUrl("work")+")"}}><button autoFocus className="cv-close" onClick={()=>setSelected(null)}>Cerrar ×</button><h2>{detail.name}</h2><p>Proyecto · {projectStatus(detail.status)}</p></div><div className="cv-detail-body"><nav>{["Resumen","Desarrollo","Relaciones","Galería","Actividad"].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</nav>
 {tab==="Resumen"?<><p>Creado: {when(detail.createdAt)}</p><p>Actualizado: {when(detail.updatedAt)}</p><p>Importe y progreso no verificados.</p></>:tab==="Relaciones"?<><p>Coincidencias de referencia de cliente entre proyectos cargados; no acreditan relaciones del grafo.</p>{matchingProjects(projectPortfolio(detail),directory).map(p=><button key={p.ref.id} onClick={()=>open(p.ref.id)}>{p.name}</button>)}</>:<p>Fuente autorizada pendiente de conexión.</p>}<button onClick={()=>toggle(detail.id)}>{saved.includes(detail.id)?"Quitar de mi lista temporal":"Añadir a mi lista temporal"}</button></div></article></div>}</main>;
}
