import type {AppView} from "../../components/SidebarV2";
import { txt } from "../../i18n";
export function normalizeSearch(value:string):string{return value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();}
export function searchEntries<T extends {label:string}>(entries:readonly T[],query:string):T[]{
 const q=normalizeSearch(query);return entries.filter(e=>normalizeSearch(e.label).includes(q));
}
export const searchDestinations={task:"tasks",memory:"memory",artifact:"documents",thread:"chat",project:"projects"} as const satisfies Record<string,AppView>;
export function destinationFor(kind:string):AppView|null{
 return Object.prototype.hasOwnProperty.call(searchDestinations,kind)?searchDestinations[kind as keyof typeof searchDestinations]:null;
}
export function validateHits(raw:unknown):{kind:string;id:string;title:string}[]{
 if(!Array.isArray(raw))throw Error(txt("Invalid search response"));
 const seen=new Set<string>();
 return raw.flatMap(h=>{
  if(!h||typeof h.kind!=="string"||!destinationFor(h.kind)||typeof h.id!=="string"||!h.id||typeof h.title!=="string"||!h.title.trim())return [];
  const key=JSON.stringify([h.kind,h.id]);if(seen.has(key))return [];seen.add(key);
  return [{kind:h.kind,id:h.id,title:h.title}];
 }).slice(0,10);
}
