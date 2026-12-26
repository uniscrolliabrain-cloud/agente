import { useEffect, useState } from "react";
import { apiFetch, captureSession, subscribeToSessionChanges } from "../../../api/client";
interface Repository { repositoryId:string; repository:string; defaultBranch:string; archived:boolean; branches:{name:string;head:string}[]; possiblyTruncated:boolean }
export function GovernedRepositories(){
 const [rows,setRows]=useState<Repository[]>([]);
 const [selected,setSelected]=useState("");
 const [revision,setRevision]=useState(0);
 const [status,setStatus]=useState("Consultando GitHub…");
 useEffect(()=>subscribeToSessionChanges(()=>{setRows([]);setSelected("");setStatus("Consultando GitHub…");setRevision(v=>v+1);}),[]);
 useEffect(()=>{
  const session=captureSession(), controller=new AbortController();
  setRows([]);setSelected("");setStatus("Consultando GitHub…");
  void apiFetch<Repository[]>("/api/agent/code-repositories",{signal:controller.signal}).then(data=>{
   if(!controller.signal.aborted&&session.isCurrent()){setRows(data);setStatus(data.length?"":"No hay repositorios autorizados.");}
  }).catch(()=>{if(!controller.signal.aborted&&session.isCurrent())setStatus("No se pudo consultar GitHub.");});
  return ()=>controller.abort();
 },[revision]);
 const repo=rows.find(r=>r.repositoryId===selected);
 return <section aria-label="Repositorios y ramas" style={{padding:24,overflow:"auto"}}>
  <h2>Repositorios y ramas</h2><button onClick={()=>setRevision(v=>v+1)}>Actualizar</button>
  {status&&<p role="status">{status}</p>}
  <label>Repositorio <select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Seleccionar repositorio</option>{rows.map(r=><option key={r.repositoryId} value={r.repositoryId}>{r.repository}{r.archived?" (archivado)":""}</option>)}</select></label>
  {repo&&<div className="agcode-card"><h3>{repo.repository}</h3><p>Rama principal: {repo.defaultBranch}</p>{repo.possiblyTruncated&&<p>Se muestran hasta 100 ramas.</p>}{repo.branches.map(b=><div key={b.name}><strong>{b.name}</strong> <code>{b.head}</code></div>)}</div>}
 </section>;
}
