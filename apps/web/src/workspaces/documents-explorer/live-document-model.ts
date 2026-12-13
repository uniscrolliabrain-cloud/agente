export type DocumentRow={id:string;name:string;mimeType:string;size:number;createdAt:string;pageCount:number};
export type DocumentCursor={cursorUpdatedAt:string;cursorId:string};
export type DocumentPage={tenantId:string;items:DocumentRow[];nextCursor:DocumentCursor|null};
export function validateDocumentPage(raw:unknown,tenantId:string):DocumentPage{
 const p=raw as DocumentPage;
 if(!p||p.tenantId!==tenantId||!Array.isArray(p.items)||p.items.length>50||(p.items.length===0&&p.nextCursor!==null)||p.items.some(x=>!x||typeof x.id!=="string"||!x.id||typeof x.name!=="string"||typeof x.mimeType!=="string"||!Number.isSafeInteger(x.size)||x.size<0||!Number.isSafeInteger(x.pageCount)||x.pageCount<0||typeof x.createdAt!=="string"||!Number.isFinite(Date.parse(x.createdAt)))||new Set(p.items.map(x=>x.id)).size!==p.items.length||(p.nextCursor!==null&&(!p.nextCursor||typeof p.nextCursor.cursorUpdatedAt!=="string"||!Number.isFinite(Date.parse(p.nextCursor.cursorUpdatedAt))||typeof p.nextCursor.cursorId!=="string"||!p.nextCursor.cursorId.trim()||p.nextCursor.cursorId.length>200)))throw Error("Documentos no verificables");
 return {tenantId:p.tenantId,items:p.items.map(({id,name,mimeType,size,createdAt,pageCount})=>({id,name,mimeType,size,createdAt,pageCount})),nextCursor:p.nextCursor?{cursorUpdatedAt:p.nextCursor.cursorUpdatedAt,cursorId:p.nextCursor.cursorId}:null};
}

/** Opaque server cursor: track the full traversal, not creation-date order. */
export function documentCursorKey(cursor:DocumentCursor){return JSON.stringify([cursor.cursorUpdatedAt,cursor.cursorId]);}
export function validateDocumentContinuation(page:DocumentPage,cursor:DocumentCursor|null,seen:ReadonlySet<string>){
 if(page.nextCursor&&(seen.has(documentCursorKey(page.nextCursor))||(cursor&&documentCursorKey(cursor)===documentCursorKey(page.nextCursor))))throw Error("Cursor documental repetido");
}
export function mergeDocumentPage(previous:DocumentRow[],page:DocumentPage,cursor:DocumentCursor|null){
 validateDocumentContinuation(page,cursor,new Set());
 if(!cursor)return page.items;
 const ids=new Set(previous.map(x=>x.id));
 if(page.items.some(x=>ids.has(x.id)))throw Error("Documento duplicado entre páginas; actualizar consulta");
 return [...previous,...page.items];
}
