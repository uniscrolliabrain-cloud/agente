import {useEffect,useState} from "react";
import type {Read} from "../base/contracts";
import {formatName,formatSize,previewable,type DocumentItem,type DocumentContent} from "./model";
/** Displays only authorized content supplied by the caller. Never fetches or builds URLs. */
export function DocumentReader({item,content}:{item:DocumentItem;content:Read<DocumentContent>}){
 const preview=previewable(item,content);
 const blob=preview?.blob??null,kind=preview?.kind;
 const [view,setView]=useState<{blob:Blob;url:string}|null>(null);
 const [text,setText]=useState<{blob:Blob;value:string}|null>(null);
 const [failed,setFailed]=useState<Blob|null>(null);
 useEffect(()=>{
  setView(null);setText(null);setFailed(null);
  if(!blob)return;
  // Do not embed HTML, SVG or other active content. PDFs remain download-only
  // until the authorized isolated viewer is connected.
  if(kind==="image"){const url=URL.createObjectURL(blob);setView({blob,url});return()=>URL.revokeObjectURL(url);}
  if(kind==="text"){let active=true;void blob.text().then(value=>{if(active)setText({blob,value});}).catch(()=>{if(active)setFailed(blob);});return()=>{active=false;};}
 },[blob,kind]);
 return <><h2>{item.name}</h2><p>{formatName(item.mimeType)} · {formatSize(item.size)}</p>
 <p>Registrado el {Number.isFinite(Date.parse(item.createdAt))?new Date(item.createdAt).toLocaleDateString("es-ES"):"día no disponible"}</p>
 {item.mimeType==="application/pdf"&&item.pageCount!==undefined&&<p>Páginas registradas: {item.pageCount}</p>}
 {blob&&failed===blob?<p role="alert">No he podido mostrar el contenido.</p>:blob&&view?.blob===blob?<img src={view.url} alt={item.name} onError={()=>setFailed(blob)} style={{maxWidth:"100%"}}/>:blob&&text?.blob===blob?<pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{text.value}</pre>:<p>{blob?"Abriendo…":content.state==="ready"?"La vista previa de este archivo no está disponible.":content.state==="forbidden"?"No tienes acceso al contenido.":content.state==="failed"?"No he podido abrir el contenido.":"El contenido todavía no está disponible desde aquí."}</p>}
 </>;
}
