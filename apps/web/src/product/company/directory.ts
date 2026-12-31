import type {Ref} from "../base/contracts.ts";
import { txt } from "../../i18n/index.ts";
import {refKey} from "../base/contracts.ts";
import type {PortfolioProject} from "../../workspaces/cartera-v1/live-portfolio-model.ts";
export type DirectoryEntry=Readonly<{ref:Ref;name:string;kind:"person"|"department"|"project"|"client";description?:string;enabled?:boolean;clientRef?:Ref}>;
/** Structural: the model does not depend on the HTTP client. */
export type CompanyPeople={tenant:{id:string};members:readonly {userId:string;name:string;role:string;active:boolean}[]};
const normalized=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
export function searchDirectory<T extends DirectoryEntry>(entries:readonly T[],query:string,kind?:DirectoryEntry["kind"]):T[]{
 const q=normalized(query);
 return entries.filter(e=>(!kind||e.kind===kind)&&normalized(e.name+" "+(e.description??"")).includes(q));
}
export function peopleFromCompany(data:CompanyPeople,tenant:string):DirectoryEntry[]{
 if(data.tenant.id!==tenant)throw Error(txt("Company mismatch"));
 const seen=new Set<string>();
 return data.members.map(member=>{
  if(!member.userId||seen.has(member.userId)||typeof member.name!=="string"||typeof member.active!=="boolean")throw Error(txt("Invalid member"));
  seen.add(member.userId);
  const description=member.role==="owner"?txt("Propietario"):member.role==="admin"?txt("Administrador"):member.role==="member"?txt("Miembro"):txt("Función no confirmada");
  return {ref:{source:"company-members",kind:"person",id:member.userId},name:member.name,kind:"person",description,enabled:member.active};
 });
}
/** Only an explicitly published department identity may be projected as a department.
 * Legacy role configuration is not proof of a department, presence or current work. */
export function projectDepartment(record:{id:string;name:string;published:boolean;enabled:boolean},source:string):DirectoryEntry|null{
 if(!record.published||!record.id||!record.name.trim()||!source.trim())return null;
 return {ref:{source,kind:"department",id:record.id},kind:"department",name:record.name,enabled:record.enabled};
}
export function projectPortfolio(row:PortfolioProject):DirectoryEntry{
 return {ref:{source:"portfolio-projects",kind:"project",id:row.id},kind:"project",name:row.name,...(row.clientId?{clientRef:{source:"portfolio-client-reference",kind:"client",id:row.clientId}}:{})};
}
export function matchingProjects(project:DirectoryEntry,entries:readonly DirectoryEntry[]):DirectoryEntry[]{
 if(project.kind!=="project"||!project.clientRef)return [];
 const key=refKey(project.clientRef);
 return entries.filter(e=>e.kind==="project"&&refKey(e.ref)!==refKey(project.ref)&&e.clientRef&&refKey(e.clientRef)===key);
}
export function projectStatus(status:string):string{
 switch(status){case "active":return txt("Activo");case "completed":return txt("Finalizado");case "archived":return txt("Archivado");case "draft":return txt("Borrador");case "paused":return txt("En pausa");default:return txt("Estado no confirmado");}
}
export type Identity={id:string;name:string;role:string};
/** Published work identities of one company. Never presence, never a running process. */
export function readIdentities(raw:unknown,tenant:string):Identity[]{
 if(!raw||typeof raw!=="object")throw Error(txt("Invalid identities"));
 const p=raw as {tenantId?:unknown;personas?:unknown};
 if(p.tenantId!==tenant||!Array.isArray(p.personas))throw Error(txt("Invalid scope"));
 const seen=new Set<string>();
 return p.personas.map(r=>{
  if(!r||typeof r.personaId!=="string"||!r.personaId||seen.has(r.personaId)||typeof r.displayName!=="string"||typeof r.role!=="string"||[r.personaId,r.displayName,r.role].includes("[REDACTED]"))throw Error(txt("Invalid identity"));
  seen.add(r.personaId);return {id:r.personaId,name:r.displayName,role:r.role};
 });
}
