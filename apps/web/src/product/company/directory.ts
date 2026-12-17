import type {Ref} from "../base/contracts";
import {refKey} from "../base/contracts";
import type {CompanyOverview} from "../../api/company";
import type {PortfolioProject} from "../../workspaces/cartera-v1/live-portfolio-model";
export type DirectoryEntry=Readonly<{ref:Ref;name:string;kind:"person"|"department"|"project"|"client";description?:string;enabled?:boolean;clientRef?:Ref}>;
const normalized=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
export function searchDirectory<T extends DirectoryEntry>(entries:readonly T[],query:string,kind?:DirectoryEntry["kind"]):T[]{
 const q=normalized(query);
 return entries.filter(e=>(!kind||e.kind===kind)&&normalized(e.name+" "+(e.description??"")).includes(q));
}
export function peopleFromCompany(data:CompanyOverview,tenant:string):DirectoryEntry[]{
 if(data.tenant.id!==tenant)throw Error("Company mismatch");
 const seen=new Set<string>();
 return data.members.map(member=>{
  if(!member.userId||seen.has(member.userId)||typeof member.name!=="string"||typeof member.active!=="boolean")throw Error("Invalid member");
  seen.add(member.userId);
  const description=member.role==="owner"?"Propietario":member.role==="admin"?"Administrador":member.role==="member"?"Miembro":"Función no confirmada";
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
 switch(status){case "active":return "Activo";case "completed":return "Finalizado";case "archived":return "Archivado";case "draft":return "Borrador";case "paused":return "En pausa";default:return "Estado no confirmado";}
}
