/** Consumer contracts only. Never confer server authority. */
export type Scope = Readonly<{tenantId:string;actorId:string;sessionRevision:number}>;
export type Ref = Readonly<{source:string;kind:string;id:string;revision?:string}>;
export type Coverage = "complete"|"partial"|"unknown";
export type Read<T> =
 | {state:"ready";value:T;coverage:Coverage;asOf:string;sourceAsOf?:string}
 | {state:"unavailable"|"forbidden"|"failed"};
export type Intent<T> = Readonly<{intentId:string;ref:Ref;expectedRevision:string;input:T}>;
export type Outcome =
 | {state:"confirmed";ref:Ref;receipt:Ref}
 | {state:"admitted";ref:Ref}
 | {state:"requiresDecision";ref:Ref}
 | {state:"rejected"|"uncertain"|"unavailable"};
export type ReadPort<Q,T> = (query:Q,signal:AbortSignal)=>Promise<Read<T>>;
export type IntentPort<T> = (intent:Intent<T>)=>Promise<Outcome>;
export const unavailableRead = async ():Promise<Read<never>>=>({state:"unavailable"});
export const unavailableIntent = async ():Promise<Outcome>=>({state:"unavailable"});
export function sameScope(a:Scope,b:Scope):boolean {
 return a.tenantId===b.tenantId && a.actorId===b.actorId && a.sessionRevision===b.sessionRevision;
}
export function refKey(ref:Ref):string {
 return JSON.stringify([ref.source,ref.kind,ref.id]);
}
export function scopedKey(scope:Scope,ref:Ref):string {
 return JSON.stringify([scope.tenantId,scope.actorId,scope.sessionRevision,refKey(ref)]);
}
export function sameRevision(a:Ref,b:Ref):boolean {
 return refKey(a)===refKey(b) && typeof a.revision==="string" && a.revision.length>0 && a.revision===b.revision;
}
