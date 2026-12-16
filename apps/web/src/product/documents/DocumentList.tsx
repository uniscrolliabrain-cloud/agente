import {FileText} from "lucide-react";
import {refKey,type Ref,type Coverage} from "../base/contracts";
import {formatName,formatSize,type DocumentItem} from "./model";
export function DocumentList({items,grid,coverage,onOpen}:{items:readonly DocumentItem[];grid:boolean;coverage:Coverage;onOpen:(ref:Ref)=>void}){
 return <><div className={"dx-files "+(grid?"dx-files-grid":"")}>{items.map(item=><article className="dx-row" key={refKey(item.ref)}>
 <button type="button" className="dx-file" onClick={()=>onOpen(item.ref)}><span className="dx-file-icon"><FileText size={22}/></span><span><strong>{item.name}</strong><small>{formatName(item.mimeType)}</small></span></button>
 <span className="dx-date">{Number.isFinite(Date.parse(item.createdAt))?new Date(item.createdAt).toLocaleDateString("es-ES"):"Fecha desconocida"}<small>{formatSize(item.size)}</small></span>
 </article>)}</div>{!items.length&&<p>{coverage==="complete"?"No hay archivos en esta selección.":"No hay archivos en la información consultada."}</p>}</>;
}
