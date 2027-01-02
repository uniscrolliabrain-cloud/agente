import { txt } from "../../i18n";
export type SopSummary={id:string;name:string;active:boolean;version:number};
export function parseSopCatalog(raw:unknown,tenantId:string):{items:SopSummary[];truncated:boolean}{
 const p=raw as {tenantId:string;items:SopSummary[];truncated:boolean};
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||typeof p.truncated!=="boolean"||
 p.items.some(x=>!x||typeof x.id!=="string"||!x.id||x.id==="[REDACTED]"||typeof x.name!=="string"||x.name==="[REDACTED]"||typeof x.active!=="boolean"||!Number.isSafeInteger(x.version)||x.version<1)||new Set(p.items.map(x=>x.id)).size!==p.items.length)throw Error(txt("Catálogo no verificable"));
 return {items:p.items.map(({id,name,active,version})=>({id,name,active,version})),truncated:p.truncated};
}
