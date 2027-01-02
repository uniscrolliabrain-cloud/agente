import { txt } from "../../../i18n";
import { useState } from "react";
import { KeyRound, Activity } from "lucide-react";
import { REPOS, TOTAL_TESTS, ACTIVITY } from "../code-data";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceSearch, WorkspaceDetails, WorkspaceEmpty, WorkspaceAction, WorkspaceTable, WorkspaceStatus } from "./WorkspacePrimitives";
export type QualityView="entornos"|"pruebas"|"observabilidad";
export function QualityWorkspace({view}:{view:QualityView}){
 const [repoName,setRepoName]=useState(REPOS[0].name);
 const repo=REPOS.find(r=>r.name===repoName)??REPOS[0];
 const [env,setEnv]=useState(txt("Desarrollo"));
 const [query,setQuery]=useState("");
 const [countedOnly,setCountedOnly]=useState(false);
 const match=(s:string)=>s.toLowerCase().includes(query.toLowerCase());
 const counted=REPOS.filter(r=>r.tests!==null);
 const suites=REPOS.filter(r=>(!countedOnly||r.tests!==null)&&match(r.name+" "+r.project));
 if(view==="entornos")return <WorkspacePage title={txt("Entornos y secretos")} description={txt("Solo nombres de variables. No se muestran ni recuperan valores.")} actions={<WorkspaceAction primary disabled>{txt("Añadir variable")}</WorkspaceAction>}>
 <label className="acw-repo-select">{txt("Repositorio")}{" "}<select value={repo.name} onChange={e=>{setRepoName(e.target.value);setQuery("")}}>{REPOS.map(r=><option key={r.name}>{r.name}</option>)}</select></label>
 <WorkspaceSection title={txt("Entorno de trabajo")} description={txt("Selección local; las declaraciones no acreditan asignaciones por entorno.")}><div className="acw-tabs">{[txt("Desarrollo"),txt("Preview"),txt("Producción")].map(e=><button type="button" key={e} aria-pressed={env===e} onClick={()=>setEnv(e)}>{e}</button>)}</div><WorkspaceStatus>{txt("Sin conexión ·")}{" "}{env}</WorkspaceStatus></WorkspaceSection>
 <WorkspaceSection title={txt("Variables declaradas")}><WorkspaceSearch value={query} onChange={setQuery} label={txt("Buscar nombre de variable")}/>{repo.env.filter(match).map(k=><WorkspaceRow key={k} icon={<KeyRound size={18}/>} title={k} description={txt("Nombre de ejemplo")} meta={txt("Sin valor")}/>)}{!repo.env.some(match)&&<WorkspaceEmpty title={txt("Sin variables coincidentes")}/>}</WorkspaceSection>
 <WorkspaceDetails title={txt("Gestión segura de secretos")}><p>{txt("Los valores deben permanecer fuera del navegador. La sincronización con proveedores requiere una conexión autorizada; esta vista no dispone de ella.")}</p></WorkspaceDetails></WorkspacePage>;
 if(view==="pruebas")return <WorkspacePage title={txt("Pruebas y calidad")} description={txt("Inventario sintético de pruebas, no resultados de ejecución.")} actions={<WorkspaceAction primary disabled>{txt("Ejecutar pruebas")}</WorkspaceAction>}>
 <div className="acw-facts"><div><strong>{TOTAL_TESTS}</strong><small>{txt("Recuento de ejemplo")}</small></div><div><strong>{counted.length}/{REPOS.length}</strong><small>{txt("Repos con recuento")}</small></div><div><strong>0</strong><small>{txt("Ejecutadas aquí")}</small></div></div>
 <WorkspaceSection title={txt("Evidencia por repositorio")}><WorkspaceSearch value={query} onChange={setQuery} label={txt("Buscar repositorio")}/><label className="acw-filter"><input type="checkbox" checked={countedOnly} onChange={e=>setCountedOnly(e.target.checked)}/>{" "}{txt("Solo repos con recuento")}</label>{suites.length?<WorkspaceTable label={txt("Inventario de pruebas")} columns={[txt("Repositorio"),txt("Pruebas", undefined, "código"),txt("Estado declarado"),txt("Fuente", undefined, "código")]} rows={suites.map(r=>({id:r.name,cells:[r.name,r.tests??txt("Sin dato"),r.stateLabel,r.testsLabel]}))}/>:<WorkspaceEmpty title={txt("Sin resultados")}/>}</WorkspaceSection><WorkspaceDetails title={txt("Ejecuciones y runners")}><WorkspaceEmpty title={txt("Sin runner conectado")} description={txt("No hay resultados, cobertura ni certificaciones disponibles en esta simulación.")}/></WorkspaceDetails></WorkspacePage>;
 return <WorkspacePage title={txt("Observabilidad")} description={txt("Actividad y trazas de ejemplo, sin telemetría conectada.")}><WorkspaceSection title={txt("Estado de conexión")}><WorkspaceEmpty title={txt("Sin runtime conectado")} description={txt("No hay métricas reales de solicitudes, errores ni latencia disponibles.")}/></WorkspaceSection><WorkspaceSection title={txt("Actividad de ejemplo")}><WorkspaceSearch value={query} onChange={setQuery} label={txt("Filtrar actividad")}/>{ACTIVITY.filter(a=>match(a.join(" "))).map(([title,meta,when])=><WorkspaceRow key={title} icon={<Activity size={18}/>} title={title} description={meta} meta={when}/>)}{!ACTIVITY.some(a=>match(a.join(" ")))&&<WorkspaceEmpty title={txt("Sin actividad coincidente")}/>}</WorkspaceSection><WorkspaceDetails title={txt("Trazas y métricas")}><p>{txt("La conexión al runtime y la recuperación de eventos quedan fuera de esta simulación. No se generan gráficos ni estados de salud ficticios.")}</p></WorkspaceDetails></WorkspacePage>;
}
