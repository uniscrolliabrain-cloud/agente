import {useEffect,useState} from "react";
import {captureSession} from "../../api/client";
import {getCompanyOverview,type CompanyRole} from "../../api/company";

type Person={id:string;name:string;role:CompanyRole;active:boolean};
type Role={id:string;name:string;owner:string;active:boolean};
type Directory={people:Person[];roles:Role[]};
const nonempty=(x:unknown):x is string=>typeof x==="string"&&x.trim().length>0;
const isRole=(x:unknown):x is CompanyRole=>x==="owner"||x==="admin"||x==="member";
export function readTeamDirectory(raw:unknown,tenant:string):Directory{
 const r=raw as Awaited<ReturnType<typeof getCompanyOverview>>;
 if(!r||r.tenant?.id!==tenant||!Array.isArray(r.members)||!Array.isArray(r.agents)||r.agents.length>500||
 r.members.some(m=>!m||!nonempty(m.userId)||!nonempty(m.name)||!isRole(m.role)||typeof m.active!=="boolean")||
 r.agents.some(a=>!a||!nonempty(a.id)||!nonempty(a.owner)||!nonempty(a.name)||typeof a.active!=="boolean"))
 throw Error("Directorio no verificable");
 const people=r.members.map(m=>({id:m.userId,name:m.name,role:m.role,active:m.active}));
 const roles=r.agents.map(a=>({id:a.id,name:a.name,owner:a.owner,active:a.active}));
 if(new Set(people.map(m=>m.id)).size!==people.length||new Set(roles.map(a=>JSON.stringify([a.owner,a.id]))).size!==roles.length)throw Error("Directorio ambiguo");
 return {people,roles};
}
export default function RealTeam(){
 const [session]=useState(captureSession),[reload,setReload]=useState(0),[directory,setDirectory]=useState<Directory|null>(null),[error,setError]=useState(""),[query,setQuery]=useState("");
 const tenant=session.session?.tenantId;
 useEffect(()=>{
  const ctrl=new AbortController();setDirectory(null);setError("");
  if(!tenant||session.session?.mode!=="live"||!session.isCurrent()){setError("Empresa autorizada no resuelta");return;}
  void getCompanyOverview(ctrl.signal).then(raw=>{
   if(ctrl.signal.aborted||!session.isCurrent())return;
   setDirectory(readTeamDirectory(raw,tenant));
  }).catch(()=>{if(!ctrl.signal.aborted&&session.isCurrent()){setDirectory(null);setError("No se pudo verificar el directorio de esta empresa.");}});
  return()=>ctrl.abort();
 },[tenant,session,reload]);
 if(!session.isCurrent())return null;
 const matches=(value:string)=>value.toLocaleLowerCase("es").includes(query.trim().toLocaleLowerCase("es"));
 const people=directory?.people.filter(p=>matches(p.name+" "+p.role))??[];
 const roles=directory?.roles.filter(p=>matches(p.name))??[];
 return <main className="tev-root"><header><small>MI EMPRESA / EQUIPO</small><h1>Equipo.</h1><p>Personas y roles registrados en la empresa activa.</p><button onClick={()=>{setDirectory(null);setError("");setReload(n=>n+1);}}>Actualizar</button></header>
 <div className="tev-tools"><input aria-label="Buscar equipo" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por nombre o rol"/></div>
 {error?<p role="alert">{error}</p>:!directory?<p role="status">Consultando equipo…</p>:<>
 <section><h2>Personas registradas</h2>{people.map(p=><article key={p.id}><strong>{p.name}</strong><p>{p.role} · {p.active?"Cuenta activa":"Cuenta inactiva"}</p></article>)}{!people.length&&<p>No hay personas en esta consulta.</p>}</section>
 <section><h2>Roles de agente (muestra acotada)</h2>{roles.map(p=><article key={JSON.stringify([p.owner,p.id])}><strong>{p.name}</strong><p>{p.active?"Marcado activo":"Marcado inactivo"}</p></article>)}{!roles.length&&<p>No hay roles en esta consulta.</p>}</section></>}
 <p>La activación gobernada, carga de trabajo, disponibilidad, departamentos y método asociado no se deducen de estas filas. Edición y alta no conectadas en esta vista.</p></main>;
}
