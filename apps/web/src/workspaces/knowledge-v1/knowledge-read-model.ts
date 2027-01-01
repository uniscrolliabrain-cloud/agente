import { txt } from "../../i18n";
export const memoryKinds=["episodic","semantic","procedural","autobiographical","working"] as const;
export type MemoryKind=typeof memoryKinds[number];
export const memoryLabels:Record<MemoryKind,string>={episodic:txt("Episódica"),semantic:txt("Semántica"),procedural:txt("Procedimental"),autobiographical:txt("Autobiográfica"),working:txt("De trabajo")};
export type Ref={id:string;tenantId:string;revision:number;title:string;epistemic:string;memoryKind?:MemoryKind;lifecycle:string;createdAt:string;expiresAt?:string};
export type Detail=Ref&{kind:string;body:string;/** El recuerdo contado en una frase, si por dentro son datos. */said?:string;evidence:{id:string;tenantId:string;revision:number;kind:string}[];runtimeOutcome?:{scope:string;state:string}};
export function validRef(r:Ref,tenant:string,now=Date.now()){
 return !!r&&r.tenantId===tenant&&typeof r.id==="string"&&r.id.length>0&&Number.isSafeInteger(r.revision)&&r.revision>0&&typeof r.title==="string"&&r.lifecycle==="active"&&(!r.expiresAt||Date.parse(r.expiresAt)>now);
}
export function validateList(hits:Ref[],tenant:string,kind:MemoryKind){
 if(!Array.isArray(hits)||hits.length>50||hits.some(r=>!validRef(r,tenant)||r.memoryKind!==kind)||new Set(hits.map(r=>r.id)).size!==hits.length)throw Error(txt("Referencias no verificables"));
 return hits;
}
export function validateDetail(d:Detail,r:Ref,tenant:string){
 if(!validRef(d,tenant)||d.id!==r.id||d.revision!==r.revision||d.kind!=="memory"||d.memoryKind!==r.memoryKind||typeof d.body!=="string"||!Array.isArray(d.evidence)||d.evidence.some(e=>e.tenantId!==tenant))throw Error(txt("Referencia modificada o no disponible"));
 return d;
}
export function epistemicLabel(e:string){return ({reported_fact:txt("Declaración atribuida"),inference:txt("Inferencia"),hypothesis:txt("Hipótesis"),unknown:txt("Desconocido"),contradicted:txt("Contradicho"),verified_fact:txt("Verificado según registro; comprobar alcance")} as Record<string,string>)[e]??txt("Estado desconocido");}
