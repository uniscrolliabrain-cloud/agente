import {useEffect,useState} from "react";
import {refKey,type Read} from "../base/contracts";
import {formatName,formatSize,previewKind,type DocumentItem,type DocumentContent} from "./model";
/** Displays only authorized content supplied by the caller. Never fetches or builds URLs. */
export function DocumentReader({item,content}:{item:DocumentItem;content:Read<DocumentContent>}){
 const blob=content.state==="ready"&&refKey(content.value.ref)===refKey(item.ref)&&content.value.ref.revision===item.ref.revision?content.value.blob:null;
 const kind=blob?previewKind(blob.type):"download";
 const [view,setView]=useState<{blob:Blob;url:string}|null>(null);
 const [text,setText]=useState<{blob:Blob;value:string}|null>(null);
 useEffect(()=>{
  setView(null);setText(null);
  if(!blob)return;
  // Do not embed HTML, SVG or other active content. PDFs remain download-only
  // until the authorized isolated viewer is connected.
  if(kind==="image"){const url=URL.createObjectURL(blob);setView({blob,url});return()=>URL.revokeObjectURL(url);}
  if(kind==="text"&&blob.size<=256000){let active=true;void blob.text().then(value=>{if(active)setText({blob,value});}).catch(()=>{});return()=>{active=false;};}
 },[blob,kind]);
 return <><h2>{item.name}</h2><p>{formatName(item.mimeType)} · {formatSize(item.size)}</p>
 <p>Registrado el {Number.isFinite(Date.parse(item.createdAt))?new Date(item.createdAt).toLocaleDateString("es-ES"):"día no disponible"}</p>
 {item.mimeType==="application/pdf"&&item.pageCount!==undefined&&<p>Páginas registradas: {item.pageCount}</p>}
 {blob&&view?.blob===blob?<img src={view.url} alt={item.name} style={{maxWidth:"100%"}}/>:blob&&text?.blob===blob?<pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{text.value}</pre>:<p>{blob?"La vista previa de este formato no está disponible.":content.state==="forbidden"?"No tienes acceso al contenido.":content.state==="failed"?"No he podido abrir el contenido.":"El contenido todavía no está disponible desde aquí."}</p>}
 </>;
}
