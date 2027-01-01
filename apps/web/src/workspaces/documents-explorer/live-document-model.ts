import { txt } from "../../i18n";
export type DocumentRow={id:string;name:string;mimeType:string;size:number;createdAt:string;pageCount:number;contentSha256?:string};
export type DocumentCursor={cursorUpdatedAt:string;cursorId:string};
export type DocumentPage={tenantId:string;items:DocumentRow[];nextCursor:DocumentCursor|null};
export function validateDocumentPage(raw:unknown,tenantId:string):DocumentPage{
 const p=raw as DocumentPage;
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||p.items.some(x=>!x||typeof x.id!=="string"||!x.id||typeof x.name!=="string"||typeof x.mimeType!=="string"||!Number.isSafeInteger(x.size)||x.size<0||!Number.isSafeInteger(x.pageCount)||x.pageCount<0||typeof x.createdAt!=="string"||!Number.isFinite(Date.parse(x.createdAt)))||new Set(p.items.map(x=>x.id)).size!==p.items.length||(p.nextCursor!==null&&(!p.nextCursor||typeof p.nextCursor.cursorUpdatedAt!=="string"||typeof p.nextCursor.cursorId!=="string")))throw Error(txt("Documentos no verificables"));
 return {tenantId:p.tenantId,items:p.items.map(({id,name,mimeType,size,createdAt,pageCount,contentSha256})=>({id,name,mimeType,size,createdAt,pageCount,...(typeof contentSha256==="string"&&/^[a-f0-9]{64}$/.test(contentSha256)?{contentSha256}:{})})),nextCursor:p.nextCursor};
}
