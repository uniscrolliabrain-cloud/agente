import { useState } from "react";
import { previews } from "./registry";
import "./studio.css";
import Patrimony from "./Patrimony";
type Project={id:string;name:string;description:string;color:string;surfaces:string[]};
const projects:Project[]=[
{id:"maitreya",name:"Maitreya",description:"Ecobotic · Proyectos sociales",color:"#438e68",surfaces:["Ciclo regenerativo","Museo robótico","Documental","Comunidad"]},
{id:"sevende",name:"Sevende",description:"Marketing · Ventas · Auditorías",color:"#c46b48",surfaces:["Landing","Curso de marketing","Auditoría","Catálogo de servicios"]},
{id:"ia-dev",name:"IA Dev",description:"Academia · Formación tecnológica",color:"#5689c9",surfaces:["Lección","Laboratorio de código","Itinerario","Evaluación"]},
{id:"agntiapro",name:"AgntiaPro",description:"Software · Dogfooding · Servicios IA",color:"#a78bfa",surfaces:[]}];
const docs=import.meta.glob("../docs/studio/*.md",{eager:true,query:"?raw",import:"default"});
type Tab="Patrimonio"|"Páginas"|"Componentes"|"Versiones"|"Branding"|"Guiones"|"Ideas"|"Campañas";
const tabs:Tab[]=["Patrimonio","Páginas","Componentes","Versiones","Branding","Guiones","Ideas","Campañas"];
export default function Studio(){
 const requested = new URLSearchParams(location.search).get("section");
 const [project,setProject]=useState<Project|null>(()=>requested && requested!=="Proyectos" ? projects.find(p=>p.id==="agntiapro")! : null);
 const [tab,setTab]=useState<Tab>(()=>requested==="Interfaces"?"Páginas":tabs.includes(requested as Tab)?requested as Tab:"Páginas");
 const [mode,setMode]=useState("dark");
 const [view,setView]=useState("");
 const [version,setVersion]=useState("01");
 const [surface,setSurface]=useState("");
 const [draft,setDraft]=useState("");
 const [saved,setSaved]=useState("");
 const choose=(p:Project)=>{setProject(p);setTab("Páginas");setView("");setSurface("");setVersion("01");setDraft("");setSaved("");};
 const list=previews.filter(p=>tab==="Componentes"?p.category==="Componentes":p.category!=="Componentes");
 const url=version==="00"?"http://127.0.0.1:5180/":"/";
 const storageKey="welabs:"+project?.id+":"+tab;
 return <main className="wl" data-mode={mode}>
 <header className="wl-header"><a href={location.origin === "http://127.0.0.1:5178" ? "http://127.0.0.1:5173/" : location.pathname.startsWith("/welabs/") ? "/" : "./full-app.html"} onClick={e=>{const enWeb=location.pathname.startsWith("/welabs/");if((enWeb || location.origin === "http://127.0.0.1:5178") && window.parent !== window){e.preventDefault();window.parent.postMessage({type:"welabs:close"},enWeb ? location.origin : "http://127.0.0.1:5173");}}}>Volver a AgntiaPro</a><button onClick={()=>{setProject(null);setView("");}}>WeLabs</button><span>Creative Interface Factory · 2027</span><select aria-label="Modo visual" value={mode} onChange={e=>setMode(e.target.value)}><option value="light">Claro</option><option value="dark">Oscuro</option><option value="spatial">Espacial</option></select></header>
 {!project?<><section className="wl-hero"><div className="wl-mark">A</div><h1>WeLabs</h1><p>Diseñamos interfaces. Programamos con IA. Creamos empresas.</p></section><section className="wl-grid">{projects.map(p=><button key={p.id} className="wl-project" style={{borderColor:p.color}} onClick={()=>choose(p)}><span className="wl-orb" style={{background:p.color}}/><h2>{p.name}</h2><p>{p.description}</p></button>)}</section><section className="wl-docs"><h2>Conocimiento compartido</h2>{Object.entries(docs).map(([path,body])=><details key={path}><summary>{path.split("/").pop()}</summary><pre>{String(body)}</pre></details>)}</section></>:<>
 <section className="wl-heading"><h1>{project.name}</h1><p>{project.description}</p></section>
 <nav className="wl-tabs">{tabs.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);setView("");setSurface("");setDraft(localStorage.getItem("welabs:"+project.id+":"+t)||"");setSaved("");}}>{t}</button>)}</nav>
 {(tab==="Páginas"||tab==="Componentes")&&(project.id==="agntiapro"?<><div className="wl-controls"><label>Versión <select value={version} onChange={e=>setVersion(e.target.value)}><option value="00">V00 original</option><option value="01">V01 estudio</option></select></label><label>Vista <select value={view} onChange={e=>setView(e.target.value)}><option value="">Seleccionar</option>{tab==="Páginas"&&<option value="canonical-app">Frontend completo actual</option>}{list.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>{view&&<iframe title="Vista aislada" className="wl-frame" sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer" src={view==="canonical-app"?url+"full-app.html":url+"?embed=1&view="+encodeURIComponent(view)}/>}</>:<><p>Catálogo de diseño propuesto · todavía sin implementación.</p><div className="wl-grid">{project.surfaces.map(s=><button key={s} onClick={()=>setSurface(s)}>{s}</button>)}</div>{surface&&<article><h2>{surface}</h2><p>Superficie pendiente de diseñar. Registra el guion en Guiones.</p></article>}</>)}
 {["IAMotion","Generative UI","Experimentos"].includes(requested||"")&&<Patrimony researchOnly/>}
 {tab==="Patrimonio"&&(project.id==="agntiapro"?<Patrimony/>:<p>Patrimonio pendiente de recuperación.</p>)}
 {tab==="Versiones"&&<article><h2>Patrimonio visual</h2>{project.id==="agntiapro"?<><p>V00 · dcc97e7 · snapshot Git</p><a href="http://127.0.0.1:5180/">Abrir V00 local (requiere instalación)</a><p>V01 · estudio en desarrollo</p></>:<p>No hay versiones compiladas todavía.</p>}</article>}
 {["Branding","Guiones","Ideas"].includes(tab)&&<article><h2>{tab}</h2><textarea aria-label={tab} value={draft} onChange={e=>{setDraft(e.target.value);setSaved("");}} placeholder="Referencias, instrucciones y notas de diseño"/><button onClick={()=>{localStorage.setItem(storageKey,draft);setSaved("Guardado en este navegador");}}>Guardar localmente</button><p role="status">{saved}</p></article>}
 {tab==="Campañas"&&<section className="wl-docs">{Object.entries(docs).map(([path,body])=><details key={path}><summary>{path.split("/").pop()}</summary><pre>{String(body)}</pre></details>)}</section>}
 </>}
 </main>;
}
