import {useEffect,useState} from "react";
import {captureSession,apiFetch,ApiError} from "../../api/client";
import {getCompanyOverview,type CompanyOverview} from "../../api/company";
import {validateCompilation,type CompilationStatus} from "./company-read-model";
type Section={id:string;label:string;group:string};
function errorLabel(e:unknown){return e instanceof ApiError?"Consulta no disponible (HTTP "+e.status+")":"Consulta no verificable";}
export default function RealCompany({onClose,sections}:{onClose:()=>void;sections:Section[]}){
 const [session]=useState(captureSession),[section,setSection]=useState("estudio"),[reload,setReload]=useState(0);
 const [company,setCompany]=useState<CompanyOverview|null>(null),[publication,setPublication]=useState<CompilationStatus|null>(null),[error,setError]=useState(""),[pubError,setPubError]=useState(""),[loading,setLoading]=useState(true),[pubLoading,setPubLoading]=useState(true);
 const tenant=session.session?.tenantId;
 useEffect(()=>{
  const ctrl=new AbortController();setCompany(null);setPublication(null);setError("");setPubError("");setLoading(true);setPubLoading(true);
  if(!tenant||session.session?.mode!=="live"){setError("Empresa autorizada no resuelta");setLoading(false);setPubLoading(false);return;}
  const active=()=>!ctrl.signal.aborted&&session.isCurrent();
  void getCompanyOverview(ctrl.signal).then(r=>{if(!active())return;if(r.tenant?.id!==tenant)throw Error("Empresa incorrecta");setCompany(r);setLoading(false);}).catch(e=>{if(active()){setError(errorLabel(e));setLoading(false);}});
  void apiFetch<unknown>("/api/company/compilation-status",{signal:ctrl.signal}).then(r=>{if(active()){setPublication(validateCompilation(r,tenant));setPubLoading(false);}}).catch(e=>{if(active()){setPubError(errorLabel(e));setPubLoading(false);}});
  return ()=>ctrl.abort();
 },[session,tenant,reload]);
 if(!session.isCurrent())return null;
 const current=sections.find(x=>x.id===section);
 const p=publication?.publication;
 return <div className="co-root meta-dock-root" role="dialog" aria-modal="true" aria-label="Mi Empresa · piloto"><aside className="co-rail"><div className="co-brand"><strong>Mi Empresa</strong></div><nav className="co-nav">{sections.map(s=><button key={s.id} aria-current={section===s.id?"page":undefined} onClick={()=>setSection(s.id)}>{s.label}</button>)}</nav><button className="co-back" onClick={onClose}>Volver a la app</button></aside><div className="co-stage"><header className="co-top"><span>Mi Empresa · {company?.tenant.name??"Sesión actual"}</span><button className="co-btn" onClick={()=>{setCompany(null);setPublication(null);setLoading(true);setPubLoading(true);setReload(n=>n+1);}}>Actualizar</button><button className="co-btn" onClick={onClose}>Cerrar</button></header><div className="co-scroll"><main className="co-page"><header className="co-page-head"><div><span className="co-kicker">Piloto de lectura · sin autoridad de publicación</span><h1>{current?.label}</h1></div></header><div className="co-page-body"><div className="co-main">
 {loading&&<p role="status">Consultando empresa…</p>}{error&&<p role="alert">{error}</p>}
 {section==="estudio"||section==="identidad"||section==="organizacion"?<section className="co-insp-card"><h2>Identidad y organización registradas</h2>{company&&<><p>{company.tenant.name} · rol de sesión: {company.role}</p>{section==="organizacion"&&<><h3>Personas registradas</h3>{company.members.map(m=><p key={m.userId}>{m.name} · {m.role} · {m.active?"Cuenta activa":"Cuenta inactiva"}</p>)}<h3>Roles de agente en muestra acotada</h3>{company.agents.map((a,i)=><p key={i}>{a.name} · {a.active?"Marcado activo":"Marcado inactivo"}</p>)}<p>No acredita activación gobernada de personas ni capacidades.</p></>}</>}<p>Misión, cultura, organigrama fractal y patrimonio editorial requieren sus fuentes específicas.</p></section>:null}
 {["estudio","versiones","tecnologia","procesos","gobernanza"].includes(section)&&<section className="co-insp-card"><h2>Publicación de dominio</h2>{pubLoading&&<p role="status">Consultando publicación…</p>}{pubError&&<p role="alert">{pubError}</p>}{p?.state==="published"&&<><p>Revisión {p.version} · {p.capabilityCount} capacidades declaradas en publicación.</p><p style={{overflowWrap:"anywhere"}}>Digest: {p.digest}</p></>}{p?.state==="unavailable"&&<p>No se encontró publicación gobernada.</p>}<p>Activación, disponibilidad de adapters y readiness: no verificadas. Publicar, instalar o activar requiere aprobación separada.</p></section>}
 <section className="co-insp-card"><h2>Diseño y evolución</h2><p>Fuente editorial versionada, borradores y diff integral aún no conectados en esta sección. No se muestran escenarios ficticios ni se ejecutan cambios.</p></section></div></div></main></div></div></div>;
}
