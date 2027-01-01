import type {Ref} from "../base/contracts";
import { txt } from "../../i18n";
export type Procedure={ref:Ref;name:string;configuration:"active"|"inactive"|"unknown"};
export type ProcedureCatalog={items:Procedure[];coverage:"partial"|"unknown"};
export function projectCatalog(raw:unknown,tenantId:string):ProcedureCatalog{
 if(!raw||typeof raw!=="object")throw Error(txt("Invalid catalog"));
 const page=raw as {tenantId?:unknown;items?:unknown;truncated?:unknown};
 if(page.tenantId!==tenantId||!Array.isArray(page.items)||page.items.length>50||typeof page.truncated!=="boolean")throw Error(txt("Invalid catalog scope"));
 const seen=new Set<string>();
 const items:Procedure[]=page.items.map(row=>{
  if(!row||typeof row.id!=="string"||!row.id||row.id==="[REDACTED]"||seen.has(row.id)||typeof row.name!=="string"||!row.name.trim()||row.name==="[REDACTED]")throw Error(txt("Invalid procedure"));
  seen.add(row.id);
  const revision=typeof row.version==="string"&&row.version.trim()&&row.version!=="[REDACTED]"?row.version:typeof row.version==="number"&&Number.isSafeInteger(row.version)&&row.version>=0?String(row.version):undefined;
  return {ref:{source:"chat-sop-catalog",kind:"procedure",id:row.id,...(revision?{revision}:{})},name:row.name,configuration:row.active===true?"active":row.active===false?"inactive":"unknown"};
 });
 // Field filtering and bounded source do not certify the complete company catalog.
 return {items,coverage:page.truncated?"partial":"unknown"};
}
const normalize=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
export function filterProcedures(items:readonly Procedure[],query:string,configuration?:Procedure["configuration"]){
 return items.filter(p=>(!configuration||p.configuration===configuration)&&normalize(p.name).includes(normalize(query))).sort((a,b)=>a.name.localeCompare(b.name,"es")||a.ref.id.localeCompare(b.ref.id));
}
export function configurationLabel(p:Procedure){
 return p.configuration==="active"?txt("Configurado como activo"):p.configuration==="inactive"?txt("Configurado como inactivo"):txt("Configuración no confirmada");
}
