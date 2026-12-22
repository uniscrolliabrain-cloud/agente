import InkTitle from "../../components/InkTitle";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BookOpen, Check, ChevronLeft, ChevronRight, Compass, Search, Sparkles, X } from "lucide-react";
import { formationCourses, type FormationCourse } from "../formation/catalog";
import {searchCourses,savedCourses,toggleSaved,nextCourses} from "../../product/learning/catalog";
import {getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {useSyncExternalStore} from "react";
import { BrandLockup } from "../../components/BrandMark";
import "./formation-v4.css";

type View = "inicio" | "buscar" | "biblioteca";
const art = [
"formacion-01-pensamiento","formacion-02-cognicion","formacion-03-lenguaje","formacion-04-espacio-trabajo",
"formacion-05-agenda","formacion-06-equipo","formacion-07-datos","formacion-08-automatizacion",
"formacion-09-comunicacion","formacion-10-creatividad","formacion-11-decisiones","formacion-12-futuro"
] as const;
const picks = ["IA01","IA02","IA03","IA12","IA21","IA23","IA31","IA38","IA42","IA47","R01","P01"];
const titles = ["Pensar con claridad","Una nueva forma de trabajar","El lenguaje de la IA","Tu empresa como sistema","Organiza el día","Trabaja en equipo","Decisiones con datos","Automatiza con criterio","Comunica mejor","Crear con LAIA","Elegir bien","El trabajo que viene"];
type Feature = {id:string;art:string;label:string};
const features:Feature[] = picks.map((id,i)=>({id,art:art[i],label:titles[i]}));
const selectedCourses = features.map(f=>({...f,course:formationCourses.find(c=>c.id===f.id)})).filter((f):f is Feature & {course:FormationCourse}=>!!f.course);
const collections = [
 {id:"empezar",name:"Empieza por aquí",subtitle:"Una introducción tranquila y práctica",ids:["IA01","IA02","IA03","P01"]},
 {id:"trabajar",name:"Tu trabajo, más ligero",subtitle:"Organización, decisiones y automatización",ids:["IA12","IA21","IA23","IA31"]},
 {id:"crear",name:"Nuevas posibilidades",subtitle:"Herramientas, creatividad y comunicación",ids:["IA38","IA42","IA47","R01"]}
];
const getArt=(id:string)=>features.find(f=>f.id===id)?.art??art[0];

function Cover({course,featured=false}:{course:FormationCourse;featured?:boolean}){
 return <div className={"fv-cover "+(featured?"fv-cover-large":"")}><img src={`${import.meta.env.BASE_URL}formation/images/${getArt(course.id)}.webp`} alt="" loading={featured?"eager":"lazy"} decoding="async"/><span className="fv-cover-wash"/></div>;
}
function CourseCard({course,onOpen,saved,onToggle}:{course:FormationCourse;onOpen:()=>void;saved:boolean;onToggle:()=>void}){
 return <article className="fv-card"><button className="fv-card-main" onClick={onOpen}><Cover course={course}/><span className="fv-card-kind">MICROLECCIÓN · EN PREPARACIÓN</span><strong>{course.title}</strong><span className="fv-card-cta">Explorar lección <ArrowRight size={15}/></span></button><button className="fv-save" aria-label={saved?"Quitar de mi biblioteca":"Guardar en mi biblioteca"} aria-pressed={saved} onClick={onToggle}>{saved?<Check size={17}/>:<Bookmark size={17}/>}</button></article>;
}
function CourseSheet({course,onClose,onOpen,saved,onToggle}:{course:FormationCourse;onClose:()=>void;onOpen:(id:string)=>void;saved:boolean;onToggle:()=>void}){
 const closeRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{closeRef.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==="Escape")onClose();if(e.key==="Tab"){const dialog=closeRef.current?.closest('[role="dialog"]');const focusables=dialog?.querySelectorAll<HTMLButtonElement>('button:not([disabled])');if(!focusables?.length)return;const first=focusables[0],last=focusables[focusables.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[course.id,onClose]);
 const related=nextCourses(course,formationCourses).slice(0,2);
 return <div className="fv-modal"><button className="fv-backdrop" onClick={onClose} aria-label="Cerrar ficha"/><section role="dialog" aria-modal="true" aria-labelledby="fv-sheet-title" className="fv-sheet"><div className="fv-sheet-handle" aria-hidden="true"/><div className="fv-sheet-top"><span className="fv-kicker">FORMACIÓN</span><button ref={closeRef} className="fv-icon-btn" onClick={onClose} aria-label="Cerrar"><X size={20}/></button></div><div className="fv-sheet-image"><Cover course={course} featured/></div><div className="fv-sheet-body"><span className="fv-kicker">TRABAJA CON LAIA</span><h2 id="fv-sheet-title">{course.title}</h2><p>{course.description===course.title?"Una idea para descubrir nuevas formas de trabajar. Explora la lección y guarda lo que te interese.":course.description}</p><div className="fv-media-note"><span className="fv-media-dot"/><div><strong>Vídeo en preparación</strong><p>Esta lección todavía no tiene reproducción audiovisual. El tiempo de producción es orientativo; no se ha registrado progreso.</p></div></div><button className="fv-primary" onClick={onToggle}>{saved?<Check size={18}/>:<Bookmark size={18}/>} {saved?"Guardado en tu biblioteca":"Guardar para después"}</button><div className="fv-next"><span className="fv-kicker">SIGUE EXPLORANDO</span>{related.map(c=><button key={c.id} onClick={()=>onOpen(c.id)}>{c.title}<ArrowRight size={17}/></button>)}</div></div></section></div>;
}
export default function FormationV4Workspace(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedFormation key={revision}/>;
}
function ScopedFormation(){
 const [view,setView]=useState<View>("inicio");const [query,setQuery]=useState("");const [saved,setSaved]=useState<string[]>([]);const [selected,setSelected]=useState<FormationCourse|null>(null);const [hero,setHero]=useState(0);const [collection,setCollection]=useState<string|null>(null);const opener=useRef<HTMLElement|null>(null);
 const feature=selectedCourses[hero%selectedCourses.length];
 const open=(id:string)=>{const c=formationCourses.find(c=>c.id===id);if(!c)return;if(!selected)opener.current=document.activeElement as HTMLElement;setSelected(c)};
 const close=()=>{setSelected(null);requestAnimationFrame(()=>opener.current?.focus())};
 const toggle=(id:string)=>setSaved(s=>toggleSaved(formationCourses,s,id));
 const matches=useMemo(()=>searchCourses(formationCourses,query),[query]);
 const shown=view==="biblioteca"?savedCourses(formationCourses,saved):matches;
 const activeCollection=collections.find(c=>c.id===collection);
 return <main className="fv-root"><header className="fv-header"><div className="fv-brand"><BrandLockup markSize={28}/><span>FORMACIÓN <small>CATÁLOGO</small></span></div><nav aria-label="Navegación local de formación" className="fv-nav">{([{id:"inicio",label:"Inicio",Icon:Compass},{id:"buscar",label:"Buscar",Icon:Search},{id:"biblioteca",label:"Tu biblioteca",Icon:BookOpen}] as const).map(({id,label,Icon})=><button key={id} className={view===id?"active":""} aria-current={view===id?"page":undefined} onClick={()=>{setView(id);setCollection(null)}}><Icon size={17}/>{label}{id==="biblioteca"&&saved.length>0?<span className="fv-count">{saved.length}</span>:null}</button>)}</nav><span className="fv-demo">CONTENIDO EN PREPARACIÓN</span></header>
 <div className="fv-page">
 {view==="inicio"&&!activeCollection&&<><div className="fv-intro"><span className="fv-kicker"><Sparkles size={15}/> UNA NUEVA MANERA DE TRABAJAR</span><h1><InkTitle>Deja de aprender la IA.<br/><em>Empieza a trabajar con LAIA.</em></InkTitle></h1><p>Ideas breves, posibilidades enormes. Descubre lo que puedes hacer, a tu ritmo y con tu propio criterio.</p></div><section className="fv-hero" aria-label="Lección destacada"><div className="fv-hero-copy"><span className="fv-kicker">LA SELECCIÓN EDITORIAL · {String(hero+1).padStart(2,"0")}</span><h2>{feature.label}</h2><p>{feature.course.title}. Una invitación a descubrir otra forma de hacer las cosas.</p><button className="fv-primary" onClick={()=>open(feature.id)}>Descubrir la lección <ArrowRight size={18}/></button><div className="fv-hero-pager"><button onClick={()=>setHero(v=>(v+selectedCourses.length-1)%selectedCourses.length)} aria-label="Anterior destacada"><ChevronLeft size={18}/></button><span>{hero+1} / {selectedCourses.length}</span><button onClick={()=>setHero(v=>(v+1)%selectedCourses.length)} aria-label="Siguiente destacada"><ChevronRight size={18}/></button></div></div><div className="fv-hero-image"><Cover course={feature.course} featured/></div></section><div className="fv-section-heading"><div><span className="fv-kicker">RECORRIDOS PARA EXPLORAR</span><h2>Encuentra tu punto de partida.</h2></div><p>Una pequeña selección para imaginar lo que viene.</p></div><div className="fv-collections">{collections.map((c,i)=><button className={"fv-collection fv-collection-"+i} key={c.id} onClick={()=>setCollection(c.id)}><img src={`${import.meta.env.BASE_URL}formation/images/${getArt(c.ids[0])}.webp`} alt="" loading="lazy"/><span><small>COLECCIÓN · {c.ids.length} LECCIONES</small><strong>{c.name}</strong><em>{c.subtitle}</em><ArrowRight size={20}/></span></button>)}</div><div className="fv-section-heading"><div><span className="fv-kicker">PARA DESCUBRIR</span><h2>Un poco de inspiración.</h2></div><button className="fv-text-btn" onClick={()=>setView("buscar")}>Ver catálogo <ArrowRight size={16}/></button></div><div className="fv-grid">{selectedCourses.slice(0,4).map(f=><CourseCard key={f.id} course={f.course} onOpen={()=>open(f.id)} saved={saved.includes(f.id)} onToggle={()=>toggle(f.id)}/>)}</div></>}
 {activeCollection&&<><button className="fv-back" onClick={()=>setCollection(null)}><ArrowLeft size={17}/> Volver al inicio</button><span className="fv-kicker">COLECCIÓN EDITORIAL</span><h1 className="fv-inner-title"><InkTitle>{activeCollection.name}</InkTitle></h1><p className="fv-subtitle">{activeCollection.subtitle}. Contenido audiovisual pendiente de producción.</p><div className="fv-grid">{activeCollection.ids.map(id=>{const c=formationCourses.find(x=>x.id===id);return c?<CourseCard key={id} course={c} onOpen={()=>open(id)} saved={saved.includes(id)} onToggle={()=>toggle(id)}/>:null})}</div></>}
 {view!=="inicio"&&!activeCollection&&<><div className="fv-inner-heading"><span className="fv-kicker">{view==="buscar"?"EXPLORA EL CATÁLOGO":"TU ESPACIO PERSONAL"}</span><h1 className="fv-inner-title"><InkTitle>{view==="buscar"?"¿Qué te gustaría descubrir?":"Tu biblioteca."}</InkTitle></h1><p className="fv-subtitle">{view==="buscar"?"Explora el catálogo de próximas lecciones. Los vídeos todavía están en preparación.":"Las lecciones que has guardado durante esta sesión."}</p></div>{view==="buscar"&&<label className="fv-search"><Search size={21}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar ideas, temas y lecciones…" aria-label="Buscar lecciones"/></label>}{shown.length?<div className="fv-grid">{shown.map(course=><CourseCard key={course.id} course={course} onOpen={()=>open(course.id)} saved={saved.includes(course.id)} onToggle={()=>toggle(course.id)}/>)}</div>:<div className="fv-empty"><BookOpen size={28}/><h2>{view==="biblioteca"?"Tu biblioteca empieza aquí.":"No encontramos esa lección."}</h2><p>{view==="biblioteca"?"Guarda una lección para tenerla a mano durante esta sesión.":"Prueba con otra palabra o explora el catálogo."}</p><button className="fv-primary" onClick={()=>{setView("inicio");setQuery("")}}>Explorar lecciones <ArrowRight size={17}/></button></div>}</>}
 <footer className="fv-footer"><span>AGNTIAPRO · FORMACIÓN</span><span>{formationCourses.length} lecciones previstas · Sin vídeos publicados</span></footer></div>{selected&&<CourseSheet course={selected} onClose={close} onOpen={open} saved={saved.includes(selected.id)} onToggle={()=>toggle(selected.id)}/>}</main>;
}
