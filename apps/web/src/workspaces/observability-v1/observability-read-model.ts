import { txt } from "../../i18n";
export type Phase={sequence:string;eventId:string;at:string;jobId:string;state:"queued"|"running"|"completed"|"failed"|"cancelled";receiptId:string};
export type Journey={schemaVersion:"2.0";phases:Phase[];nextCursor:string;hasMore:boolean;authority:"none"};
const cursor=(v:unknown):v is string=>typeof v==="string"&&/^(0|[1-9]\d{0,18})$/.test(v)&&BigInt(v)<=9223372036854775807n;
const id=(v:unknown)=>typeof v==="string"&&v.length>0&&v.length<=200;
export function validateJourney(raw:unknown,after:string):Journey{
 const r=raw as Journey;
 if(!cursor(after)||r?.schemaVersion!=="2.0"||r.authority!=="none"||typeof r.hasMore!=="boolean"||!Array.isArray(r.phases)||r.phases.length>100)throw Error(txt("Recorrido no verificable"));
 let prev=after;const ids=new Set<string>();
 for(const p of r.phases){
  if(!p||!cursor(p.sequence)||BigInt(p.sequence)<=BigInt(prev)||!id(p.eventId)||ids.has(p.eventId)||!id(p.jobId)||!id(p.receiptId)||!Number.isFinite(Date.parse(p.at))||!["queued","running","completed","failed","cancelled"].includes(p.state))throw Error(txt("Evento o cursor inválido"));
  prev=p.sequence;ids.add(p.eventId);
 }
 if(r.nextCursor!==prev||(r.hasMore&&r.phases.length!==100))throw Error(txt("Continuación no verificable"));
 return r;
}
export function mergeJourney(previous:Phase[],page:Journey){
 const byId=new Map(previous.map(p=>[p.eventId,p]));
 for(const p of page.phases){const old=byId.get(p.eventId);if(old&&JSON.stringify(old)!==JSON.stringify(p))throw Error(txt("Evento repetido con contenido distinto"));byId.set(p.eventId,p);}
 return [...byId.values()].sort((a,b)=>BigInt(a.sequence)<BigInt(b.sequence)?-1:BigInt(a.sequence)>BigInt(b.sequence)?1:0).slice(-200);
}
