import InkTitle from "../../components/InkTitle";
import {useEffect,useState} from "react";
import {getCompanyOverview} from "../../api/company";
import {captureSession,apiFetch} from "../../api/client";
import {peopleFromCompany,readIdentities,searchDirectory,type DirectoryEntry,type Identity} from "./directory";
import {initialsOf} from "../../components/team/data";
import {professionalOf,type Person} from "../../workspaces/agenda-v1/model";
import {ProfessionalSheet} from "../../workspaces/agenda-v1/ProfessionalSheet";
import {refKey} from "../base/contracts";

export function TeamDirectory(){
 const [session]=useState(captureSession);
 const [people,setPeople]=useState<DirectoryEntry[]|null>(null);
 const [identities,setIdentities]=useState<Identity[]|null>(null);
 const [query,setQuery]=useState("");
 const [selected,setSelected]=useState<string|null>(null);
 const [refresh,setRefresh]=useState(0);
 const [sheet,setSheet]=useState<Person|null>(null);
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
 const plural=(n:number,one:string,many:string)=>`${n} ${n===1?one:many}`;
 const portrait=(name:string,kind:"human"|"ai")=><div className="tev-portrait" data-kind={kind}><span>{initialsOf(name)}</span></div>;
 return <main className="tev-root"><header><small>MI EMPRESA / ORGANIZACIÓN</small><h1><InkTitle>Equipo.</InkTitle></h1><p>Las personas de tu empresa y sus profesionales digitales.</p></header>
 <div className="tev-tools"><input aria-label="Buscar en equipo" placeholder="Buscar por nombre o función" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}}/><button disabled={loading} onClick={()=>setRefresh(n=>n+1)}>Actualizar</button></div>
 {loading?<p className="tev-section" role="status">Consultando equipo…</p>:<>
 <section className="tev-section" aria-label="Personas"><h2>Personas</h2>{people===null?<p role="alert">No se pudo consultar la lista de personas.</p>:<><p className="tev-count">{plural(visible.length,"persona","personas")}</p><div className="tev-grid">{visible.map(p=>{const key=refKey(p.ref);return <button key={key} className="tev-card" aria-pressed={selected===key} onClick={()=>setSelected(selected===key?null:key)}>{portrait(p.name,"human")}<div className="tev-card-body"><small>Persona</small><h2>{p.name}</h2><p>{p.description}</p><footer><span>{p.enabled?"Cuenta activa":"Cuenta inactiva"}</span></footer></div></button>;})}</div></>}</section>
 {detail&&<section className="tev-section" aria-label="Ficha de persona"><h2>{detail.name}</h2><p>{detail.description} · {detail.enabled?"Cuenta activa":"Cuenta inactiva"}. No indica si está conectada ahora.</p><button onClick={()=>setSelected(null)}>Cerrar ficha</button></section>}
 <section className="tev-section" aria-label="Profesionales digitales"><h2>Profesionales digitales</h2>{identities===null?<p role="alert">No se pudieron consultar los profesionales digitales.</p>:personas.length?<><p className="tev-count">{plural(personas.length,"profesional","profesionales")}</p><div className="tev-grid">{personas.map(i=>{const person=professionalOf(i.id),body=<>{portrait(i.name,"ai")}<div className="tev-card-body"><small>Profesional digital</small><h2>{i.name}</h2><p>{i.role}</p></div></>;return person?<button key={i.id} className="tev-card" onClick={()=>setSheet(person)}>{body}</button>:<article key={i.id} className="tev-card">{body}</article>;})}</div></>:<p>{query.trim()?"Ninguno coincide con la búsqueda.":"Tu empresa todavía no tiene profesionales digitales publicados."}</p>}</section>
 </>}
 {sheet&&<ProfessionalSheet person={sheet} onClose={()=>setSheet(null)}/>}
 </main>;
}
