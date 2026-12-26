export const memoryKinds=["episodic","semantic","procedural","autobiographical","working"] as const;
export type MemoryKind=typeof memoryKinds[number];
export const memoryLabels:Record<MemoryKind,string>={episodic:"Episódica",semantic:"Semántica",procedural:"Procedimental",autobiographical:"Autobiográfica",working:"De trabajo"};
export type Ref={id:string;tenantId:string;revision:number;title:string;epistemic:string;memoryKind?:MemoryKind;lifecycle:string;createdAt:string;expiresAt?:string};
export type Detail=Ref&{kind:string;body:string;evidence:{id:string;tenantId:string;revision:number;kind:string}[];runtimeOutcome?:{scope:string;state:string}};
export function validRef(r:Ref,tenant:string,now=Date.now()){
 return !!r&&r.tenantId===tenant&&typeof r.id==="string"&&r.id.length>0&&Number.isSafeInteger(r.revision)&&r.revision>0&&typeof r.title==="string"&&typeof r.epistemic==="string"&&typeof r.createdAt==="string"&&Number.isFinite(Date.parse(r.createdAt))&&r.lifecycle==="active"&&(r.expiresAt===undefined||(typeof r.expiresAt==="string"&&Date.parse(r.expiresAt)>now));
}
export function validateList(hits:Ref[],tenant:string,kind:MemoryKind){
 if(!Array.isArray(hits)||hits.length>50||hits.some(r=>!validRef(r,tenant)||r.memoryKind!==kind)||new Set(hits.map(r=>r.id)).size!==hits.length)throw Error("Referencias no verificables");
 return hits;
}
export function validateDetail(d:Detail,r:Ref,tenant:string){
 if(!validRef(d,tenant)||d.id!==r.id||d.revision!==r.revision||d.kind!=="memory"||d.memoryKind!==r.memoryKind||typeof d.body!=="string"||!Array.isArray(d.evidence)||d.evidence.some(e=>!e||e.tenantId!==tenant||typeof e.id!=="string"||!e.id||!Number.isSafeInteger(e.revision)||e.revision<1||typeof e.kind!=="string"))throw Error("Referencia modificada o no disponible");
 return d;
}
export function epistemicLabel(e:string){return ({reported_fact:"Declaración atribuida",inference:"Inferencia",hypothesis:"Hipótesis",unknown:"Desconocido",contradicted:"Contradicho",verified_fact:"Verificado según registro; comprobar alcance"} as Record<string,string>)[e]??"Estado desconocido";}
