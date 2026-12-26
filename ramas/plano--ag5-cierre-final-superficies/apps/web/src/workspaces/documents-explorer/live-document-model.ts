export type DocumentRow={id:string;name:string;mimeType:string;size:number;createdAt:string;pageCount:number};
export type DocumentCursor={cursorUpdatedAt:string;cursorId:string};
export type DocumentPage={tenantId:string;items:DocumentRow[];nextCursor:DocumentCursor|null};
export function validateDocumentPage(raw:unknown,tenantId:string):DocumentPage{
 const p=raw as DocumentPage;
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||p.items.some(x=>!x||typeof x.id!=="string"||!x.id||typeof x.name!=="string"||typeof x.mimeType!=="string"||!Number.isSafeInteger(x.size)||x.size<0||!Number.isSafeInteger(x.pageCount)||x.pageCount<0||typeof x.createdAt!=="string"||!Number.isFinite(Date.parse(x.createdAt)))||new Set(p.items.map(x=>x.id)).size!==p.items.length||(p.nextCursor!==null&&(!p.nextCursor||typeof p.nextCursor.cursorUpdatedAt!=="string"||!Number.isFinite(Date.parse(p.nextCursor.cursorUpdatedAt))||typeof p.nextCursor.cursorId!=="string"||!p.nextCursor.cursorId.trim()||p.nextCursor.cursorId.length>200)))throw Error("Documentos no verificables");
 return {tenantId:p.tenantId,items:p.items.map(({id,name,mimeType,size,createdAt,pageCount})=>({id,name,mimeType,size,createdAt,pageCount})),nextCursor:p.nextCursor?{cursorUpdatedAt:p.nextCursor.cursorUpdatedAt,cursorId:p.nextCursor.cursorId}:null};
}

/** A continuation is an opaque server cursor; reject exact repetition, not a
 * fabricated order derived from the artifact's creation timestamp. */
export function mergeDocumentPage(previous:DocumentRow[],page:DocumentPage,cursor:DocumentCursor|null){
 if(cursor&&page.nextCursor&&cursor.cursorId===page.nextCursor.cursorId&&cursor.cursorUpdatedAt===page.nextCursor.cursorUpdatedAt)throw Error("Cursor documental repetido");
 return cursor?[...new Map([...previous,...page.items].map(x=>[x.id,x])).values()]:page.items;
}
