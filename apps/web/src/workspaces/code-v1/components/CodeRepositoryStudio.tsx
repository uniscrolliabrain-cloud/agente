import { useEffect, useState, type FormEvent } from "react";
import { REPOS } from "../code-data";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceSearch, WorkspaceSplit, WorkspaceEmpty } from "./WorkspacePrimitives";

import { parseCodeTarget, type CodeTargetDraft } from "../studio-context";
export type { CodeTargetDraft } from "../studio-context";

export function CodeRepositoryStudio({target,onTarget,authenticated=false}:{target:CodeTargetDraft|null;onTarget:(value:CodeTargetDraft|null)=>void;authenticated?:boolean}){
 const [query,setQuery]=useState("");
 const [repository,setRepository]=useState(target?.repository??"");
 const [branch,setBranch]=useState(target?.branch??"");
 const [head,setHead]=useState(target?.expectedHead??"");
 const [error,setError]=useState("");
 useEffect(()=>{setRepository(target?.repository??"");setBranch(target?.branch??"");setHead(target?.expectedHead??"");setError("");},[target]);
 const repo=(authenticated?[]:REPOS).find(r=>r.name===repository);
 const matches=(authenticated?[]:REPOS).filter(r=>(r.name+" "+r.project).toLowerCase().includes(query.toLowerCase()));
 function select(name:string){setRepository(name);setBranch("");setHead("");setError("");}
 function submit(e:FormEvent){
  e.preventDefault();
  const parsed=parseCodeTarget({repository,branch,expectedHead:head});
  if(!parsed){setError("Indica repositorio, rama y SHA completo de 40 caracteres.");return;}
  onTarget(parsed);setError("");
 }
 return <WorkspacePage title="Repositorios y ramas" description={authenticated?"Selección manual no verificada. Catálogo GitHub autorizado aún no disponible.":"Selección local de contexto. Inventario de ejemplo; GitHub todavía no conectado."}>
 <WorkspaceSearch value={query} onChange={setQuery} label="Buscar repositorio"/>
 <WorkspaceSplit navigation={<WorkspaceSection title={authenticated?"Repositorios autorizados":"Inventario de ejemplo"}>{matches.map(r=><WorkspaceRow key={r.name} title={r.name} description={r.project} meta={r.name===repository?"Seleccionado":undefined} onSelect={()=>select(r.name)}/>)}{!matches.length&&<WorkspaceEmpty title={authenticated?"Catálogo real no conectado":"Sin coincidencias"}/>}</WorkspaceSection>}>
 <WorkspaceSection title="Contexto de desarrollo" description="El SHA se introduce manualmente; no se ha verificado contra GitHub.">
 <form onSubmit={submit}>
 <label style={{display:"block"}}>Repositorio <input required value={repository} onChange={e=>select(e.target.value)}/></label>
 {repo&&<div>{repo.branches.map(b=><WorkspaceRow key={b.name} title={b.name} description={b.note} onSelect={()=>{setBranch(b.name);setHead("");}}/>)}</div>}
 <label style={{display:"block"}}>Rama <input required value={branch} onChange={e=>{setBranch(e.target.value);setHead("");}}/></label>
 <label style={{display:"block"}}>SHA esperado <input required pattern="[a-f0-9]{40}" value={head} onChange={e=>setHead(e.target.value)}/></label>
 <button className="acw-action acw-primary" type="submit">Usar contexto local</button>
 <button className="acw-action" type="button" onClick={()=>onTarget(null)}>Quitar selección</button>
 </form>{error&&<p role="alert">{error}</p>}
 {target&&<p role="status">Contexto local: {target.repository} · {target.branch} · {target.expectedHead.slice(0,8)} (no verificado)</p>}
 </WorkspaceSection></WorkspaceSplit>
 </WorkspacePage>;
}
