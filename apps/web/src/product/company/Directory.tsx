import {useEffect,useState} from "react";
import {getCompanyOverview} from "../../api/company";
import {captureSession,apiFetch} from "../../api/client";
import {peopleFromCompany,searchDirectory,type DirectoryEntry} from "./directory";
import {refKey} from "../base/contracts";

export function Directory(){
 const [session]=useState(captureSession);
 const [people,setPeople]=useState<DirectoryEntry[]|null>(null);
 const [identities,setIdentities]=useState<{id:string;name:string;role:string}[]|null>(null);
 const [query,setQuery]=useState("");
 const [selected,setSelected]=useState<string|null>(null);
 const [refresh,setRefresh]=useState(0);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  const ctl=new AbortController(),tenant=session.session?.tenantId;
  setPeople(null);setIdentities(null);setSelected(null);setLoading(true);
  if(!tenant||!session.isCurrent()){setLoading(false);return;}
  const valid=()=>!ctl.signal.aborted&&session.isCurrent();
  void Promise.allSettled([
   getCompanyOverview(ctl.signal).then(r=>peopleFromCompany(r,tenant)),
   apiFetch<unknown>("/api/agent-personas",{signal:ctl.signal}).then(r=>readIdentities(r,tenant))
  ]).then(([p,i])=>{if(valid()){setPeople(p.status==="fulfilled"?p.value:null);setIdentities(i.status==="fulfilled"?i.value:null);setLoading(false);}});
  return ()=>ctl.abort();
 },[session,refresh]);
 if(!session.isCurrent())return null;
 const visible=searchDirectory(people??[],query,"person");
 const norm=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
 const personas=(identities??[]).filter(i=>norm(i.name+" "+i.role).includes(norm(query)));
 const detail=visible.find(p=>refKey(p.ref)===selected);
 return <main className="tev-root"><header><h1>Equipo.</h1><p>Personas e identidades de trabajo de tu empresa.</p></header>
 <div className="tev-tools"><input aria-label="Buscar en equipo" placeholder="Buscar por nombre o función" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}}/><button disabled={loading} onClick={()=>setRefresh(n=>n+1)}>Actualizar</button></div>
 {loading?<p role="status">Consultando equipo…</p>:<>
 <section aria-label="Personas"><h2>Personas</h2>{people===null?<p role="alert">No se pudo consultar la lista de personas.</p>:<><p>{visible.length} personas en la selección</p><div className="tev-grid">{visible.map(p=><button key={refKey(p.ref)} aria-pressed={selected===refKey(p.ref)} onClick={()=>setSelected(refKey(p.ref))}><strong>{p.name}</strong><p>{p.description}</p><small>{p.enabled?"Membresía activa":"Membresía inactiva"}</small></button>)}</div></>}</section>
 {detail&&<section aria-label="Ficha de persona"><h3>{detail.name}</h3><p>{detail.description}</p><p>{detail.enabled?"Membresía activa":"Membresía inactiva"} · No indica presencia en línea.</p><button onClick={()=>setSelected(null)}>Cerrar ficha</button></section>}
 <section aria-label="Identidades de trabajo"><h2>Identidades de trabajo</h2>{identities===null?<p role="alert">No se pudieron consultar las identidades.</p>:<><p>{personas.length} identidades registradas en esta selección. No representan procesos en ejecución.</p><div className="tev-grid">{personas.map(i=><article key={i.id}><strong>{i.name}</strong><p>{i.role}</p></article>)}</div></>}</section>
 </>}
 </main>;
}
export function readIdentities(raw:unknown,tenant:string):{id:string;name:string;role:string}[]{
 if(!raw||typeof raw!=="object")throw Error("Invalid identities");
 const p=raw as {tenantId?:unknown;personas?:unknown};
 if(p.tenantId!==tenant||!Array.isArray(p.personas))throw Error("Invalid scope");
 const seen=new Set<string>();
 return p.personas.map(r=>{
  if(!r||typeof r.personaId!=="string"||!r.personaId||seen.has(r.personaId)||typeof r.displayName!=="string"||typeof r.role!=="string"||[r.personaId,r.displayName,r.role].includes("[REDACTED]"))throw Error("Invalid identity");
  seen.add(r.personaId);return {id:r.personaId,name:r.displayName,role:r.role};
 });
}
