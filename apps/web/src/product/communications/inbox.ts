import type {WhatsAppInboxMessage,WhatsAppDraft} from "../../api/whatsapp";
import { txt } from "../../i18n";
export type ConversationGroup={key:string;items:WhatsAppInboxMessage[];identity:"account-bound"|"sender-provider-only"};
// Missing account identity is legacy: isolate each message rather than merging unknown channels.
export function groupKey(m:WhatsAppInboxMessage){return JSON.stringify(typeof m.accountId==="string"&&m.accountId.trim()?[m.provider,m.accountId,m.from]:[m.provider,null,m.id]);}
export function groupMessages(messages:readonly WhatsAppInboxMessage[]):ConversationGroup[]{
 const groups=new Map<string,WhatsAppInboxMessage[]>(),seen=new Set<string>();
 for(const m of messages){
  if(!m.id||seen.has(m.id)||!m.from||!["meta","evolution"].includes(m.provider)||typeof m.text!=="string"||!Number.isFinite(Date.parse(m.receivedAt)))continue;
  seen.add(m.id);const key=groupKey(m);const items=groups.get(key)??[];items.push(m);groups.set(key,items);
 }
 return [...groups].map(([key,items]):ConversationGroup=>({key,items:items.sort((a,b)=>Date.parse(a.receivedAt)-Date.parse(b.receivedAt)||a.id.localeCompare(b.id)),identity:"sender-provider-only"})).sort((a,b)=>Date.parse(b.items.at(-1)!.receivedAt)-Date.parse(a.items.at(-1)!.receivedAt)||a.key.localeCompare(b.key));
}
const normalize=(value:string)=>value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("es").trim();
export function searchConversations(groups:readonly ConversationGroup[],query:string){
 const q=normalize(query);return groups.filter(g=>g.items.some(m=>normalize(m.from+" "+m.text).includes(q)));
}
export function selectedConversation(groups:readonly ConversationGroup[],key:string):ConversationGroup|undefined{
 return groups.find(g=>g.key===key);
}
export function partitionDrafts(drafts:readonly WhatsAppDraft[],group:ConversationGroup|undefined){
 // Explicit inbound reference only; never join by phone number or provider alone.
 const ids=new Set(group?.items.map(m=>m.id)??[]);
 const linked:WhatsAppDraft[]=[],other:WhatsAppDraft[]=[];
 for(const draft of drafts)(draft.inboxId&&ids.has(draft.inboxId)?linked:other).push(draft);
 return {linked,other};
}
export function providerLabel(provider:string){return provider==="meta"||provider==="evolution"?"WhatsApp":txt("Canal no identificado");}
export function inboundLabel(status:string){
 switch(status){case "received":return txt("Recibido");case "queued":return txt("Pendiente de atención");case "processed":return txt("Procesado");case "failed":return txt("Con incidencias");default:return txt("Recibido · seguimiento no confirmado");}
}
