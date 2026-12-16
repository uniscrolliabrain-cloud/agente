import type {NotebookPage,NotebookBlock} from "./notebook-model";
export type NotebookDraft={baseVersion:number;page:NotebookPage};
export type NotebookSourceReference={kind:"company-notebook-page";id:string;revision:number};
export function notebookSource(id:string,version:number):NotebookSourceReference|null{
  return Number.isSafeInteger(version)&&version>0?{kind:"company-notebook-page",id,revision:version}:null;
}
const key=(tenant:string,actor:string,id:string)=>"agntia_notebook_draft_v2:"+JSON.stringify([tenant,actor,id]);
function validBlock(b:NotebookBlock){return !!b&&typeof b.id==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(b.id)&&typeof b.text==="string"&&b.text.length<=20000&&["text","heading","list","quote","link"].includes(b.kind);}
export function readDraft(tenant:string,actor:string,id:string):NotebookDraft|null{
  try{
    const raw=sessionStorage.getItem(key(tenant,actor,id));
    if(!raw)return null;
    const d=JSON.parse(raw) as NotebookDraft;
    const blocks=d?.page?.blocks;
    if(!Number.isSafeInteger(d?.baseVersion)||d.baseVersion<0||!Array.isArray(blocks)||blocks.length<1||blocks.length>256||!blocks.every(validBlock)||new Set(blocks.map(b=>b.id)).size!==blocks.length||blocks.reduce((n,b)=>n+b.text.length,0)>200000)return null;
    return {baseVersion:d.baseVersion,page:{blocks:blocks.map(b=>({id:b.id,kind:b.kind,text:b.text}))}};
  }catch{return null;}
}
export function writeDraft(tenant:string,actor:string,id:string,draft:NotebookDraft|null):boolean{
  try{
    if(draft)sessionStorage.setItem(key(tenant,actor,id),JSON.stringify(draft));
    else sessionStorage.removeItem(key(tenant,actor,id));
    return true;
  }catch{return false;}
}
