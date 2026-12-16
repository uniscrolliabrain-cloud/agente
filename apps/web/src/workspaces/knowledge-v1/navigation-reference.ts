import {validRef,type Detail,type Ref} from "./knowledge-read-model";

// Structural subset of AG2 ChatNavigationContext. No identity, labels, or
// content. The server must resolve this reference again for the actual turn.
export type KnowledgeNavigationContext={
 surfaceId:"memory";
 resource?:{id:string;revision:string};
};
export function knowledgeNavigationContext(
 tenant:string,selected:Ref|null,detail:Detail|null,sessionCurrent:boolean,now=Date.now(),
):KnowledgeNavigationContext{
 const base={surfaceId:"memory"} as const;
 if(!sessionCurrent||!selected||!detail||!validRef(selected,tenant,now)||!validRef(detail,tenant,now)||
 detail.id!==selected.id||detail.revision!==selected.revision||detail.kind!=="memory"||
 detail.memoryKind!==selected.memoryKind)return base;
 return {...base,resource:{id:detail.id,revision:String(detail.revision)}};
}
