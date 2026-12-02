import { useState } from "react";
import { KeyRound, Activity } from "lucide-react";
import { REPOS, TOTAL_TESTS, ACTIVITY } from "../code-data";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceSearch, WorkspaceDetails, WorkspaceEmpty, WorkspaceAction, WorkspaceTable, WorkspaceStatus } from "./WorkspacePrimitives";
export type QualityView="entornos"|"pruebas"|"observabilidad";
export function QualityWorkspace({view}:{view:QualityView}){
 const [repoName,setRepoName]=useState(REPOS[0].name);
 const repo=REPOS.find(r=>r.name===repoName)??REPOS[0];
 const [env,setEnv]=useState("Desarrollo");
 const [query,setQuery]=useState("");
 const [countedOnly,setCountedOnly]=useState(false);
 const match=(s:string)=>s.toLowerCase().includes(query.toLowerCase());
 const counted=REPOS.filter(r=>r.tests!==null);
 const suites=REPOS.filter(r=>(!countedOnly||r.tests!==null)&&match(r.name+" "+r.project));
 if(view==="entornos")return <WorkspacePage title="Entornos y secretos" description="Solo nombres de variables. No se muestran ni recuperan valores." actions={<WorkspaceAction primary disabled>Añadir variable</WorkspaceAction>}>
 <label className="acw-repo-select">Repositorio <select value={repo.name} onChange={e=>{setRepoName(e.target.value);setQuery("")}}>{REPOS.map(r=><option key={r.name}>{r.name}</option>)}</select></label>
 <WorkspaceSection title="Entorno de trabajo" description="Selección local; las declaraciones no acreditan asignaciones por entorno."><div className="acw-tabs">{["Desarrollo","Preview","Producción"].map(e=><button type="button" key={e} aria-pressed={env===e} onClick={()=>setEnv(e)}>{e}</button>)}</div><WorkspaceStatus>Sin conexión · {env}</WorkspaceStatus></WorkspaceSection>
 <WorkspaceSection title="Variables declaradas"><WorkspaceSearch value={query} onChange={setQuery} label="Buscar nombre de variable"/>{repo.env.filter(match).map(k=><WorkspaceRow key={k} icon={<KeyRound size={18}/>} title={k} description="Nombre de ejemplo" meta="Sin valor"/>)}{!repo.env.some(match)&&<WorkspaceEmpty title="Sin variables coincidentes"/>}</WorkspaceSection>
 <WorkspaceDetails title="Gestión segura de secretos"><p>Los valores deben permanecer fuera del navegador. La sincronización con proveedores requiere una conexión autorizada; esta vista no dispone de ella.</p></WorkspaceDetails></WorkspacePage>;
 if(view==="pruebas")return <WorkspacePage title="Pruebas y calidad" description="Inventario sintético de pruebas, no resultados de ejecución." actions={<WorkspaceAction primary disabled>Ejecutar pruebas</WorkspaceAction>}>
 <div className="acw-facts"><div><strong>{TOTAL_TESTS}</strong><small>Recuento de ejemplo</small></div><div><strong>{counted.length}/{REPOS.length}</strong><small>Repos con recuento</small></div><div><strong>0</strong><small>Ejecutadas aquí</small></div></div>
 <WorkspaceSection title="Evidencia por repositorio"><WorkspaceSearch value={query} onChange={setQuery} label="Buscar repositorio"/><label className="acw-filter"><input type="checkbox" checked={countedOnly} onChange={e=>setCountedOnly(e.target.checked)}/> Solo repos con recuento</label>{suites.length?<WorkspaceTable label="Inventario de pruebas" columns={["Repositorio","Pruebas","Estado declarado","Fuente"]} rows={suites.map(r=>({id:r.name,cells:[r.name,r.tests??"Sin dato",r.stateLabel,r.testsLabel]}))}/>:<WorkspaceEmpty title="Sin resultados"/>}</WorkspaceSection><WorkspaceDetails title="Ejecuciones y runners"><WorkspaceEmpty title="Sin runner conectado" description="No hay resultados, cobertura ni certificaciones disponibles en esta simulación."/></WorkspaceDetails></WorkspacePage>;
 return <WorkspacePage title="Observabilidad" description="Actividad y trazas de ejemplo, sin telemetría conectada."><WorkspaceSection title="Estado de conexión"><WorkspaceEmpty title="Sin runtime conectado" description="No hay métricas reales de solicitudes, errores ni latencia disponibles."/></WorkspaceSection><WorkspaceSection title="Actividad de ejemplo"><WorkspaceSearch value={query} onChange={setQuery} label="Filtrar actividad"/>{ACTIVITY.filter(a=>match(a.join(" "))).map(([title,meta,when])=><WorkspaceRow key={title} icon={<Activity size={18}/>} title={title} description={meta} meta={when}/>)}{!ACTIVITY.some(a=>match(a.join(" ")))&&<WorkspaceEmpty title="Sin actividad coincidente"/>}</WorkspaceSection><WorkspaceDetails title="Trazas y métricas"><p>La conexión al runtime y la recuperación de eventos quedan fuera de esta simulación. No se generan gráficos ni estados de salud ficticios.</p></WorkspaceDetails></WorkspacePage>;
}
