import { txt } from "../../../i18n";
import { useState } from "react";
import { GraduationCap, Clock3 } from "lucide-react";
import { JOURNAL } from "../code-data";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceSearch, WorkspaceDetails, WorkspaceEmpty, WorkspaceAction } from "./WorkspacePrimitives";
export type LearningView="academia"|"bitacora";
const lessons=[
 [txt("Leer un repo sin clonarlo"),txt("Auditoría"),txt("Identifica README, manifiestos, licencia y revisión de referencia. Distingue lectura de ejecución.")],
 [txt("Clasificar el estado sin inflarlo"),txt("Auditoría"),txt("Separa documentación, esqueleto, implementación y producto local. Registra la evidencia disponible.")],
 [txt("Documentar variables sin valores"),txt("Seguridad"),txt("Registra únicamente nombres y propósito declarado. Nunca copies secretos a la documentación.")],
 [txt("De esqueleto a implementación"),txt("Construcción"),txt("Define contratos, dependencias y criterios de aceptación antes de implementar.")],
 [txt("Producto local a servicio"),txt("Construcción"),txt("Identifica persistencia, configuración, límites de ejecución y requisitos de publicación.")],
 [txt("Licencia y propiedad"),txt("Seguridad"),txt("Comprueba la licencia declarada y los permisos de reutilización antes de distribuir.")]
];
const decisions=[[txt("Licencia de repositorios"),txt("Revisar las licencias declaradas antes de reutilizar código.")],[txt("Documentación de entrada"),txt("Comprobar que cada repositorio dispone de una guía de instalación.")]];
export function LearningWorkspace({view}:{view:LearningView}){
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState(txt("Todas"));
 const [selected,setSelected]=useState<string|null>(null);
 const [reviewed,setReviewed]=useState<string[]>([]);
 const match=(s:string)=>s.toLowerCase().includes(query.toLowerCase());
 const visible=lessons.filter(l=>(category===txt("Todas")||l[1]===category)&&match(l.join(" ")));
 const lesson=lessons.find(l=>l[0]===selected);
 const entries=JOURNAL.filter(j=>(category===txt("Todas")||j[2]===category)&&match(j.join(" ")));
 if(view==="academia")return <WorkspacePage title={txt("Academia")} description={txt("Aprende a auditar, construir y publicar tus proyectos.")}><WorkspaceSearch value={query} onChange={setQuery} label={txt("Buscar lección")}/><div className="acw-tabs">{[txt("Todas"),txt("Auditoría"),txt("Construcción"),txt("Seguridad")].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><WorkspaceSection title={txt("Biblioteca de aprendizaje")}>{visible.map(([title,group])=><WorkspaceRow key={title} icon={<GraduationCap size={20}/>} title={title} description={group} meta={reviewed.includes(title)?txt("Leída en esta vista"):undefined} onSelect={()=>setSelected(title)}/>)}{!visible.length&&<WorkspaceEmpty title={txt("Sin lecciones coincidentes")}/>}</WorkspaceSection>{lesson&&<WorkspaceSection title={lesson[0]} description={txt("Ficha introductoria de ejemplo")} actions={<WorkspaceAction onClick={()=>setSelected(null)}>{txt("Cerrar")}</WorkspaceAction>}><p>{lesson[2]}</p><WorkspaceAction onClick={()=>setReviewed(v=>v.includes(lesson[0])?v.filter(t=>t!==lesson[0]):[...v,lesson[0]])}>{reviewed.includes(lesson[0])?txt("Marcar como pendiente"):txt("Marcar como leída")}</WorkspaceAction></WorkspaceSection>}<WorkspaceDetails title={txt("Ruta recomendada")}><WorkspaceRow title={txt("Auditar repositorios")} description={txt("Inventario, licencias y estado")}/><WorkspaceRow title={txt("Escribir la ficha")} description={txt("Comandos, variables y límites")}/><WorkspaceRow title={txt("Abrir el proyecto")} description={txt("Repositorios, ramas y entornos")}/></WorkspaceDetails></WorkspacePage>;
 return <WorkspacePage title={txt("Bitácora")} description={txt("Registro de ejemplo de actividad y decisiones.")} actions={<WorkspaceAction primary disabled>{txt("Nueva entrada")}</WorkspaceAction>}><WorkspaceSearch value={query} onChange={setQuery} label={txt("Buscar entrada")}/><div className="acw-tabs">{[txt("Todas"),txt("Entrega"),txt("Hallazgo"),txt("Decisión")].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><WorkspaceSection title={txt("Entradas recientes")}>{entries.map(([when,title,tag])=><WorkspaceRow key={title} icon={<Clock3 size={18}/>} title={title} description={when+(" " + txt("· escenario sintético"))} meta={tag}/>)}{!entries.length&&<WorkspaceEmpty title={txt("Sin entradas coincidentes")}/>}</WorkspaceSection><WorkspaceSection title={txt("Decisiones de ejemplo")}>{decisions.map(([title,note])=><WorkspaceDetails key={title} title={title}><p>{note}</p><p>{txt("No constituye una decisión pendiente verificada del repositorio real.")}</p></WorkspaceDetails>)}</WorkspaceSection></WorkspacePage>;
}
