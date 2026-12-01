export type CodeSelectionScope={tenantId:string;projectId:string|null;repositoryId:string|null;revision:string|null;sessionId:string|null};
export type CodeSelection={scope:CodeSelectionScope;generation:number};
export function changeCodeSelection(current:CodeSelection,next:CodeSelectionScope):CodeSelection{
 const prior=current.scope;
 const repositoryChanged=prior.tenantId!==next.tenantId||prior.projectId!==next.projectId||prior.repositoryId!==next.repositoryId;
 const revisionChanged=repositoryChanged||prior.revision!==next.revision;
 const scope={...next,revision:repositoryChanged?null:next.revision,sessionId:revisionChanged?null:next.sessionId};
 if(!scope.repositoryId){scope.revision=null;scope.sessionId=null;}
 if(!scope.revision)scope.sessionId=null;
 if(Object.keys(scope).every(k=>scope[k as keyof CodeSelectionScope]===prior[k as keyof CodeSelectionScope]))return current;
 return {scope,generation:current.generation+1};
}
export function acceptsCodeResponse(current:CodeSelection,requested:CodeSelection):boolean{
 return current.generation===requested.generation&&current.scope.tenantId===requested.scope.tenantId&&current.scope.projectId===requested.scope.projectId&&current.scope.repositoryId===requested.scope.repositoryId&&current.scope.revision===requested.scope.revision&&current.scope.sessionId===requested.scope.sessionId;
}
