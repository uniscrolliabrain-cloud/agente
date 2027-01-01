import { txt } from "../../i18n/index.ts";
export type PortfolioProject={id:string;name:string;status:string;clientId:string|null;createdAt:string;updatedAt:string};
export type PortfolioCursor={cursorUpdatedAt:string;cursorId:string};
export type PortfolioPage={tenantId:string;items:PortfolioProject[];nextCursor:PortfolioCursor|null};
export function validatePortfolioPage(raw:unknown,tenantId:string):PortfolioPage{
 const p=raw as PortfolioPage;
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||p.items.some(x=>!x||typeof x.id!=="string"||!x.id||typeof x.name!=="string"||typeof x.status!=="string"||typeof x.createdAt!=="string"||typeof x.updatedAt!=="string"||(x.clientId!==null&&typeof x.clientId!=="string"))||new Set(p.items.map(x=>x.id)).size!==p.items.length||(p.nextCursor!==null&&(!p.nextCursor||typeof p.nextCursor.cursorUpdatedAt!=="string"||typeof p.nextCursor.cursorId!=="string")))throw Error(txt("Cartera no verificable"));
 return p;
}
export function relatedProjects(project:PortfolioProject,rows:readonly PortfolioProject[]){
 return project.clientId?rows.filter(x=>x.id!==project.id&&x.clientId===project.clientId):[];
}
