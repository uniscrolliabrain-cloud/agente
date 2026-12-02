import { useState } from "react";
import { GraduationCap, Clock3 } from "lucide-react";
import { JOURNAL } from "../code-data";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceSearch, WorkspaceDetails, WorkspaceEmpty, WorkspaceAction } from "./WorkspacePrimitives";
export type LearningView="academia"|"bitacora";
const lessons=[
 ["Leer un repo sin clonarlo","Auditoría","Identifica README, manifiestos, licencia y revisión de referencia. Distingue lectura de ejecución."],
 ["Clasificar el estado sin inflarlo","Auditoría","Separa documentación, esqueleto, implementación y producto local. Registra la evidencia disponible."],
 ["Documentar variables sin valores","Seguridad","Registra únicamente nombres y propósito declarado. Nunca copies secretos a la documentación."],
 ["De esqueleto a implementación","Construcción","Define contratos, dependencias y criterios de aceptación antes de implementar."],
 ["Producto local a servicio","Construcción","Identifica persistencia, configuración, límites de ejecución y requisitos de publicación."],
 ["Licencia y propiedad","Seguridad","Comprueba la licencia declarada y los permisos de reutilización antes de distribuir."]
];
const decisions=[["Licencia de repositorios","Revisar las licencias declaradas antes de reutilizar código."],["Documentación de entrada","Comprobar que cada repositorio dispone de una guía de instalación."]];
export function LearningWorkspace({view}:{view:LearningView}){
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("Todas");
 const [selected,setSelected]=useState<string|null>(null);
 const [reviewed,setReviewed]=useState<string[]>([]);
 const match=(s:string)=>s.toLowerCase().includes(query.toLowerCase());
 const visible=lessons.filter(l=>(category==="Todas"||l[1]===category)&&match(l.join(" ")));
 const lesson=lessons.find(l=>l[0]===selected);
 const entries=JOURNAL.filter(j=>(category==="Todas"||j[2]===category)&&match(j.join(" ")));
 if(view==="academia")return <WorkspacePage title="Academia" description="Aprende a auditar, construir y publicar tus proyectos."><WorkspaceSearch value={query} onChange={setQuery} label="Buscar lección"/><div className="acw-tabs">{["Todas","Auditoría","Construcción","Seguridad"].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><WorkspaceSection title="Biblioteca de aprendizaje">{visible.map(([title,group])=><WorkspaceRow key={title} icon={<GraduationCap size={20}/>} title={title} description={group} meta={reviewed.includes(title)?"Leída en esta vista":undefined} onSelect={()=>setSelected(title)}/>)}{!visible.length&&<WorkspaceEmpty title="Sin lecciones coincidentes"/>}</WorkspaceSection>{lesson&&<WorkspaceSection title={lesson[0]} description="Ficha introductoria de ejemplo" actions={<WorkspaceAction onClick={()=>setSelected(null)}>Cerrar</WorkspaceAction>}><p>{lesson[2]}</p><WorkspaceAction onClick={()=>setReviewed(v=>v.includes(lesson[0])?v.filter(t=>t!==lesson[0]):[...v,lesson[0]])}>{reviewed.includes(lesson[0])?"Marcar como pendiente":"Marcar como leída"}</WorkspaceAction></WorkspaceSection>}<WorkspaceDetails title="Ruta recomendada"><WorkspaceRow title="Auditar repositorios" description="Inventario, licencias y estado"/><WorkspaceRow title="Escribir la ficha" description="Comandos, variables y límites"/><WorkspaceRow title="Abrir el proyecto" description="Repositorios, ramas y entornos"/></WorkspaceDetails></WorkspacePage>;
 return <WorkspacePage title="Bitácora" description="Registro de ejemplo de actividad y decisiones." actions={<WorkspaceAction primary disabled>Nueva entrada</WorkspaceAction>}><WorkspaceSearch value={query} onChange={setQuery} label="Buscar entrada"/><div className="acw-tabs">{["Todas","Entrega","Hallazgo","Decisión"].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><WorkspaceSection title="Entradas recientes">{entries.map(([when,title,tag])=><WorkspaceRow key={title} icon={<Clock3 size={18}/>} title={title} description={when+" · escenario sintético"} meta={tag}/>)}{!entries.length&&<WorkspaceEmpty title="Sin entradas coincidentes"/>}</WorkspaceSection><WorkspaceSection title="Decisiones de ejemplo">{decisions.map(([title,note])=><WorkspaceDetails key={title} title={title}><p>{note}</p><p>No constituye una decisión pendiente verificada del repositorio real.</p></WorkspaceDetails>)}</WorkspaceSection></WorkspacePage>;
}
