import type {Ref,Detail} from "../../workspaces/knowledge-v1/knowledge-read-model";
import {epistemicLabel,validRef} from "../../workspaces/knowledge-v1/knowledge-read-model";
import type {KnowledgeItem,SourceReference} from "./library";
export function projectKnowledge(row:Ref,tenant:string,now=Date.now()):KnowledgeItem|null{
 if(!validRef(row,tenant,now))return null;
 return {ref:{source:"cognitive-knowledge",kind:"memory",id:row.id,revision:String(row.revision)},title:row.title,category:row.memoryKind??"unknown",status:epistemicLabel(row.epistemic),expiresAt:row.expiresAt};
}
export function projectSources(detail:Detail,tenant:string):SourceReference[]{
 if(!validRef(detail,tenant))return [];
 return detail.evidence.filter(e=>!!e&&e.tenantId===tenant&&typeof e.id==="string"&&!!e.id&&typeof e.kind==="string"&&!!e.kind&&Number.isSafeInteger(e.revision)&&e.revision>0).map(e=>({ref:{source:"cognitive-knowledge",kind:e.kind,id:e.id,revision:String(e.revision)},state:"declared"}));
}
