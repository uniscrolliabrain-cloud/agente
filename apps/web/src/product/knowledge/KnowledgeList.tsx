import {refKey,type Ref,type Coverage} from "../base/contracts";
import {searchLibrary,type KnowledgeItem} from "./library";
export function KnowledgeList({items,query,coverage,onOpen,now}:{items:readonly KnowledgeItem[];query:string;coverage:Coverage;onOpen:(ref:Ref)=>void;now:number}){
 const visible=searchLibrary(items,query,now);
 return <>{visible.map(item=><button type="button" className="kw-result" key={refKey(item.ref)} onClick={()=>onOpen(item.ref)}>{item.title}<small>{item.status}</small></button>)}
 {!visible.length&&<p>{coverage==="complete"?"No hay resultados.":"No hay resultados en la información consultada."}</p>}</>;
}
