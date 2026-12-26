// Valida el contrato histórico de lectura empresarial que cubren estas pruebas.
export type CompilationStatus={tenantId:string;authority:"none";publication:{state:"unavailable"}|{state:"published";version:number;digest:string;capabilityCount:number};activation:"unknown";readiness:"unknown"};
export function validateCompilation(raw:unknown,tenant:string):CompilationStatus{
 const r=raw as CompilationStatus,p=r?.publication;
 if(r?.tenantId!==tenant||r.authority!=="none"||r.activation!=="unknown"||r.readiness!=="unknown"||!p||!["published","unavailable"].includes(p.state))throw Error("Estado de compilación no verificable");
 if(p.state==="published"&&(!Number.isSafeInteger(p.version)||p.version<1||!/^[a-f0-9]{64}$/.test(p.digest)||!Number.isSafeInteger(p.capabilityCount)||p.capabilityCount<0))throw Error("Publicación no verificable");
 return r;
}
