import {useEffect,useState} from "react";
import {captureSession,apiFetch,ApiError} from "../../api/client";
import {getCompanyOverview,type CompanyOverview} from "../../api/company";
import {validateCompilation,type CompilationStatus} from "./company-read-model";
import StarterTeam from "./StarterTeam";
function errorLabel(e:unknown){return e instanceof ApiError?"Consulta no disponible (HTTP "+e.status+")":"Consulta no verificable";}
export function useRealCompany(enabled:boolean){
 const [session]=useState(captureSession),[reload,setReload]=useState(0);
 const [company,setCompany]=useState<CompanyOverview|null>(null),[publication,setPublication]=useState<CompilationStatus|null>(null),[error,setError]=useState(""),[pubError,setPubError]=useState(""),[loading,setLoading]=useState(true),[pubLoading,setPubLoading]=useState(true);
 const tenant=session.session?.tenantId;
 useEffect(()=>{
  const ctrl=new AbortController();setCompany(null);setPublication(null);setError("");setPubError("");setLoading(true);setPubLoading(true);
  if(!enabled){setLoading(false);setPubLoading(false);return;}
  if(!tenant||session.session?.mode!=="live"){setError("Empresa autorizada no resuelta");setLoading(false);setPubLoading(false);return;}
  const active=()=>!ctrl.signal.aborted&&session.isCurrent();
  void getCompanyOverview(ctrl.signal).then(r=>{if(!active())return;if(r.tenant?.id!==tenant)throw Error("Empresa incorrecta");setCompany(r);setLoading(false);}).catch(e=>{if(active()){setError(errorLabel(e));setLoading(false);}});
  void apiFetch<unknown>("/api/company/compilation-status",{signal:ctrl.signal}).then(r=>{if(active()){setPublication(validateCompilation(r,tenant));setPubLoading(false);}}).catch(e=>{if(active()){setPubError(errorLabel(e));setPubLoading(false);}});
  return ()=>ctrl.abort();
 },[enabled,session,tenant,reload]);
 return {company,publication,error,pubError,loading,pubLoading,refresh:()=>{setCompany(null);setPublication(null);setLoading(true);setPubLoading(true);setReload(n=>n+1);}};
}
export function RealCompanySection({section,state}:{section:string;state:ReturnType<typeof useRealCompany>}){
 const {company,publication,error,pubError,loading,pubLoading}=state;
 const p=publication?.publication;
 return <>
 {loading&&<p role="status">Consultando empresa…</p>}{error&&<p role="alert">{error}</p>}
 {section==="estudio"||section==="identidad"||section==="organizacion"?<section className="co-insp-card"><h2>Identidad y organización registradas</h2>{company&&<><p>{company.tenant.name} · rol de sesión: {company.role}</p>{section==="organizacion"&&<><h3>Personas registradas</h3>{company.members.map(m=><p key={m.userId}>{m.name} · {m.role} · {m.active?"Cuenta activa":"Cuenta inactiva"}</p>)}<h3>Roles de agente en muestra acotada</h3>{company.agents.map((a,i)=><p key={i}>{a.name} · {a.active?"Marcado activo":"Marcado inactivo"}</p>)}<p>No acredita activación gobernada de personas ni capacidades.</p></>}</>}<p>Misión, cultura, organigrama fractal y patrimonio editorial requieren sus fuentes específicas.</p></section>:null}
 {section === "organizacion" && company?.canManageMembers && <StarterTeam key={company.tenant.id} tenantId={company.tenant.id} />}
 {["estudio","versiones","tecnologia","procesos","gobernanza"].includes(section)&&<section className="co-insp-card"><h2>Publicación de dominio</h2>{pubLoading&&<p role="status">Consultando publicación…</p>}{pubError&&<p role="alert">{pubError}</p>}{p?.state==="published"&&<><p>Revisión {p.version} · {p.capabilityCount} capacidades declaradas en publicación.</p><p style={{overflowWrap:"anywhere"}}>Digest: {p.digest}</p></>}{p?.state==="unavailable"&&<p>No se encontró publicación gobernada.</p>}<p>Activación, disponibilidad de adapters y readiness: no verificadas. Publicar, instalar o activar requiere aprobación separada.</p></section>}
 <section className="co-insp-card"><h2>Diseño y evolución</h2><p>Fuente editorial versionada, borradores y diff integral aún no conectados en esta sección. No se muestran escenarios ficticios ni se ejecutan cambios.</p></section></>;
}
