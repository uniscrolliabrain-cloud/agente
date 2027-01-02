import type {Ref,Read} from "../base/contracts";
import { txt, local } from "../../i18n";
import {refKey,sameRevision} from "../base/contracts";
export type DocumentItem=Readonly<{ref:Ref;name:string;mimeType:string;size:number;createdAt:string;pageCount?:number}>;
export type DocumentFilter=Readonly<{query?:string;mimeType?:string;/** Visible format name: several MIME types can share one. */format?:string;sort?:"recent"|"name"|"size"}>;
const normalize=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
export function filterDocuments(items:readonly DocumentItem[],filter:DocumentFilter):DocumentItem[]{
 const q=normalize(filter.query??"");
 const seen=new Set<string>();
 const result:DocumentItem[]=[];
 for(const item of items){
  const key=refKey(item.ref);
  if(seen.has(key))throw Error(txt("Duplicate document reference"));
  seen.add(key);
  if((!q||normalize(item.name).includes(q))&&(!filter.mimeType||item.mimeType===filter.mimeType)&&(!filter.format||formatName(item.mimeType)===filter.format))result.push(item);
 }
 const date=(s:string)=>Number.isFinite(Date.parse(s))?Date.parse(s):-Infinity;
 return result.sort((a,b)=>{
  const n=filter.sort==="name"?a.name.localeCompare(b.name,"es"):filter.sort==="size"?b.size-a.size:date(a.createdAt)===date(b.createdAt)?0:date(b.createdAt)>date(a.createdAt)?1:-1;
  return n||refKey(a.ref).localeCompare(refKey(b.ref));
 });
}
export function formatSize(bytes:number):string{
 if(!Number.isSafeInteger(bytes)||bytes<0)return txt("Tamaño desconocido");
 const units=["B","KB","MB","GB","TB"];
 let value=bytes,index=0;while(value>=1000&&index<units.length-1){value/=1000;index++;}
 return new Intl.NumberFormat(local(),{maximumFractionDigits:index?1:0}).format(value)+" "+units[index];
}
const canonicalMime=(value:string)=>value.split(";")[0]?.trim().toLowerCase()??"";
const imageTypes=new Set(["image/png","image/jpeg","image/webp","image/gif","image/avif"]);
export function previewKind(mimeType:string):"image"|"pdf"|"text"|"download"{
 const mime=canonicalMime(mimeType);
 if(mime&&imageTypes.has(mime))return "image";
 if(mime==="application/pdf")return "pdf";
 if(["text/plain","application/json","text/csv","text/markdown","text/yaml","application/xml"].includes(mime))return "text";
 return "download";
}
export function formatName(mimeType:string):string{
 const mime=mimeType.split(";")[0]?.trim().toLowerCase();
 if(mime==="application/pdf")return "PDF";
 if(mime==="application/vnd.openxmlformats-officedocument.wordprocessingml.document")return "Word";
 if(mime==="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")return "Excel";
 if(mime==="application/vnd.openxmlformats-officedocument.presentationml.presentation")return "PowerPoint";
 if(mime==="text/csv")return "CSV";
 if(mime==="text/plain")return txt("Texto");
 if(mime==="application/json")return "JSON";
 if(mime?.startsWith("image/"))return txt("Imagen");
 if(mime?.startsWith("audio/"))return "Audio";
 if(mime?.startsWith("video/"))return txt("Vídeo");
 return txt("Archivo");
}
const previewLimits={image:20_000_000,text:256_000} as const;
/** What may be shown inline. The bytes must match the registered file: same exact revision,
 * same kind of format and the registered size; otherwise there is no preview. */
export function previewable(item:DocumentItem,content:Read<DocumentContent>):{kind:"image"|"text";blob:Blob}|null{
 if(content.state!=="ready"||!sameRevision(content.value.ref,item.ref))return null;
 const blob=content.value.blob,kind=previewKind(blob.type);
 if((kind!=="image"&&kind!=="text")||canonicalMime(blob.type)!==canonicalMime(item.mimeType)||blob.size!==item.size||blob.size>previewLimits[kind])return null;
 return {kind,blob};
}
/** Content comes from an authorized adapter, never a URL inferred from metadata. */
export type DocumentContent={ref:Ref;blob:Blob};
export type DocumentContentPort=(ref:Ref,signal:AbortSignal)=>Promise<Read<DocumentContent>>;
