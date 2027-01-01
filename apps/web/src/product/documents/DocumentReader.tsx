import {useEffect,useState} from "react";
import { txt, txtN, local } from "../../i18n";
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
 return <><p className="pz-quiet">{[formatName(item.mimeType),formatSize(item.size),item.mimeType==="application/pdf"&&item.pageCount?txtN(item.pageCount, "{n} página", "{n} páginas"):"",Number.isFinite(Date.parse(item.createdAt))?txt("guardado el {fecha}", { fecha: new Date(item.createdAt).toLocaleDateString(local()) }):""].filter(Boolean).join(" · ")}</p>
 {blob&&failed===blob?<p role="alert">{txt("No he podido mostrar el contenido.")}</p>:blob&&view?.blob===blob?<img src={view.url} alt={item.name} onError={()=>setFailed(blob)} style={{maxWidth:"100%"}}/>:blob&&text?.blob===blob?<pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{text.value}</pre>:<p>{blob?txt("Abriendo…"):content.state==="ready"?txt("La vista previa de este archivo no está disponible."):content.state==="forbidden"?txt("No tienes acceso al contenido."):content.state==="failed"?txt("No he podido abrir el contenido."):txt("Este archivo todavía no se puede ver desde aquí.")}</p>}
 </>;
}
