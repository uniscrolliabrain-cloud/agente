import type {Ref,Coverage} from "../base/contracts";
import {refKey} from "../base/contracts";
import { txt } from "../../i18n";
export type KnowledgeItem=Readonly<{ref:Ref;title:string;category:string;status:string;expiresAt?:string}>;
export function isAvailable(item:KnowledgeItem,now:number):boolean{
 return Number.isFinite(now)&&(!item.expiresAt||Date.parse(item.expiresAt)>now);
}
export function searchLibrary(items:readonly KnowledgeItem[],query:string,now:number):KnowledgeItem[]{
 const normalize=(s:string)=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
 const q=normalize(query);
 return items.filter(item=>isAvailable(item,now)&&normalize(item.title).includes(q));
}
export type SourceReference=Readonly<{ref:Ref;state:"declared"|"available"|"unavailable"}>;
export function sourceSummary(sources:readonly SourceReference[],coverage:Coverage){
 const unique=new Map<string,SourceReference>();
 for(const source of sources){const key=JSON.stringify([refKey(source.ref),source.ref.revision]);const previous=unique.get(key);if(!previous)unique.set(key,source);else if(previous.state!==source.state)unique.set(key,{...source,state:"declared"});}
 const list=[...unique.values()];
 return {declared:list.length,available:list.filter(s=>s.state==="available").length,unavailable:list.filter(s=>s.state==="unavailable").length,coverage};
}
export function sourceLabel(source:SourceReference):string{
 return source.state==="available"?txt("Fuente disponible"):source.state==="unavailable"?txt("Fuente no disponible"):txt("Fuente citada, pendiente de comprobar");
}
export type Relation=Readonly<{id:string;from:Ref;to:Ref;kind:"derived_from"}>;
const revisionKey=(ref:Ref)=>JSON.stringify([refKey(ref),ref.revision]);
export type RelatedItem=Readonly<{edge:Relation;node:KnowledgeItem;direction:"source"|"derived"}>;
export function relatedTo(root:Ref,nodes:readonly KnowledgeItem[],edges:readonly Relation[],now:number):RelatedItem[]{
 const index=new Map(nodes.filter(n=>isAvailable(n,now)).map(n=>[revisionKey(n.ref),n]));
 const key=revisionKey(root);
 if(!index.has(key))return [];
 return edges.flatMap((edge):RelatedItem[]=>{
  const from=revisionKey(edge.from),to=revisionKey(edge.to);
  if(from===to||!index.has(from)||!index.has(to))return [];
  if(from===key)return [{edge,node:index.get(to)!,direction:"source"}];
  if(to===key)return [{edge,node:index.get(from)!,direction:"derived"}];
  return [];
 });
}
