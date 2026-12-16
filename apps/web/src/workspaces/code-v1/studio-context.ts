// Presentation contract only: a selected target is not a verified checkout or authorization.
export interface CodeTargetDraft { repository:string; branch:string; expectedHead:string }
export function parseCodeTarget(value:CodeTargetDraft):CodeTargetDraft|null {
 const repository=value.repository.trim(),branch=value.branch.trim(),expectedHead=value.expectedHead.trim().toLowerCase();
 if(!repository||!branch||!/^[a-f0-9]{40}$/.test(expectedHead))return null;
 return {repository,branch,expectedHead};
}
export function codeTargetKey(target:CodeTargetDraft|null):string {
 return target?JSON.stringify([target.repository,target.branch,target.expectedHead]):"unbound";
}
export function sameCodeTarget(a:CodeTargetDraft|null,b:CodeTargetDraft|null):boolean{return codeTargetKey(a)===codeTargetKey(b);}
