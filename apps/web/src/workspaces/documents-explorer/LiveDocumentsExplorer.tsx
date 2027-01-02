// ARCHIVOS_V2 - los archivos de la empresa: buscar, filtrar por tipo y ver.
import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import { txt, txtN, local } from "../../i18n";
import {FileText,Image as ImageIcon,Search,Trash2} from "lucide-react";
import {useAppBridge} from "../../lib/app-bridge";
import {useLiveRefresh} from "../../hooks/useLiveRefresh";
import {apiFetch,captureSession,ApiError,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {validateDocumentPage,type DocumentRow,type DocumentCursor} from "./live-document-model";
import type {Read} from "../../product/base/contracts";
import {filterDocuments,formatName,formatSize,previewKind,type DocumentContent} from "../../product/documents/model";
import {projectDocument} from "../../product/documents/projection";
import {DocumentReader} from "../../product/documents/DocumentReader";
import {Cabecera,Hoja,Pantalla} from "../piel-v1/Piel";
import { Abajo } from "../piel-v1/Abajo";
import {AVISO_PAPELERA,tiraArchivo} from "../../api/papelera";
import Acciones from "../piel-v1/Acciones";
import Papelera from "../piel-v1/Papelera";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";
export default function LiveDocumentsExplorer(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedDocuments key={revision}/>;
}
function ScopedDocuments(){
 const bridge=useAppBridge();
 const [session]=useState(captureSession),[rows,setRows]=useState<DocumentRow[]>([]),[cursor,setCursor]=useState<DocumentCursor|null>(null);
 const [request,setRequest]=useState<{cursor:DocumentCursor|null;revision:number;quiet?:boolean}>({cursor:null,revision:0}),paged=useRef(false);
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [query,setQuery]=useState(""),[format,setFormat]=useState(""),[sort,setSort]=useState<"recent"|"name"|"size">("recent"),[selected,setSelected]=useState<string|null>(bridge?.target?.view==="documents"?bridge.target.id:null);
 useEffect(()=>{
  const controller=new AbortController();if(!request.quiet)setState("loading");
  if(!session.session?.tenantId||!session.isCurrent()){setState("error");setError(txt("No he podido confirmar tu empresa."));return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/documents"+suffix,{signal:controller.signal}).then(raw=>{
   const page=validateDocumentPage(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   const more=paged.current=Boolean(request.cursor)||(paged.current&&Boolean(request.quiet));
   setRows(old=>more?[...new Map([...old,...page.items].map(x=>[x.id,x])).values()]:page.items);if(!request.quiet||!more)setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;if(request.quiet&&!(e instanceof ApiError&&e.status===403))return;setRows([]);setSelected(null);setCursor(null);setState("error");setError(e instanceof ApiError&&e.status===403?txt("No tienes permiso para ver los archivos."):txt("Ahora mismo no puedo leer los archivos."));});
  return()=>controller.abort();
 },[request,session]);
 const [papelera,setPapelera]=useState(false);
 const selectedForRead=rows.find(x=>x.id===selected);
 const contentKey=state==="ready"&&selectedForRead?.contentSha256?JSON.stringify([selectedForRead.id,selectedForRead.contentSha256,selectedForRead.size,selectedForRead.mimeType]):null;
 const [loaded,setLoaded]=useState<{key:string;content:Read<DocumentContent>}|null>(null);
 useEffect(()=>{
  setLoaded(null);
  if(!contentKey||!selectedForRead||!session.isCurrent())return;
  const row=selectedForRead,revision=row.contentSha256!;
  const kind=previewKind(row.mimeType);
  if((kind!=="text"&&kind!=="image")||row.size>(kind==="text"?256000:10*1024*1024))return;
  const controller=new AbortController();
  const active=()=>!controller.signal.aborted&&session.isCurrent();
  void apiFetch<Blob>("/api/documents/"+encodeURIComponent(row.id)+"/content?revision="+revision,{documentRevision:revision,signal:controller.signal}).then(async blob=>{
   if(!active())return;
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await blob.arrayBuffer())),b=>b.toString(16).padStart(2,"0")).join("");
   if(digest!==revision||blob.type!==row.mimeType||blob.size!==row.size)throw Error(txt("Document mismatch"));
   if(active())setLoaded({key:contentKey,content:{state:"ready",value:{ref:projectDocument(row).ref,blob},coverage:"complete",asOf:new Date().toISOString()}});
  }).catch(e=>{if(active())setLoaded({key:contentKey,content:{state:e instanceof ApiError&&e.status===403?"forbidden":"failed"}});});
  return ()=>controller.abort();
 },[contentKey,session]); // key includes the full revision and presentation metadata
 useLiveRefresh(()=>{if(state==="ready")setRequest(old=>({cursor:null,revision:old.revision+1,quiet:true}));});
 if(!session.isCurrent())return null;
 const refresh=()=>{setRows([]);setSelected(null);setCursor(null);setState("loading");setRequest(old=>({cursor:null,revision:old.revision+1}));};
 const formats=[...new Set(rows.map(x=>formatName(x.mimeType)))].sort((a,b)=>a.localeCompare(b,"es"));
 const visible=filterDocuments(rows.map(projectDocument),{query,format,sort});
 const selectedRow=rows.find(x=>x.id===selected),detail=selectedRow?projectDocument(selectedRow):null;
 return <Pantalla className="es-root"><Cabecera title={txt("Archivos")} star onBack={()=>bridge?.go("apps")} action={<button type="button" className="pz-round" aria-label={txt("Papelera")} onClick={()=>setPapelera(true)}><Trash2 size={20}/></button>}/>
 {formats.length>1&&<Abajo><nav className="es-tabs" aria-label={txt("Tipo de archivo")}>{["",...formats].map(f=><button key={f} type="button" aria-current={format===f?"page":undefined} onClick={()=>setFormat(f)}>{f||txt("Todo")}</button>)}</nav></Abajo>}
 <div className="es-body">
 {rows.length>0&&<><label className="es-search"><Search size={18} aria-hidden="true"/><input type="search" aria-label={txt("Buscar archivos")} placeholder={txt("Buscar archivos")} value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <div className="es-sort"><span>{txtN(visible.length, "{n} archivo", "{n} archivos")}</span><select aria-label={txt("Ordenar")} value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="recent">{txt("Lo más nuevo")}</option><option value="name">{txt("Por nombre")}</option><option value="size">{txt("Lo que más ocupa")}</option></select></div></>}
 {state==="error"?<div className="pz-empty"><p role="alert">{error}</p><button type="button" className="pz-second" onClick={refresh}>{txt("Probar otra vez")}</button></div>
 :state==="loading"&&!rows.length?<p className="pz-quiet" role="status">{txt("Abriendo…")}</p>
 :!rows.length?<div className="pz-empty"><h2>{txt("Aún no hay archivos")}</h2><p>{txt("Aquí se guardan los archivos que compartes con tu equipo en el chat. Los tuyos están en Drive.")}</p>{bridge&&<button type="button" className="pz-main" onClick={()=>bridge.go("drive")}>{txt("Abrir Drive")}</button>}</div>
 :!visible.length?<div className="pz-empty"><p>{txt("No encuentro nada con eso.")}</p></div>
 :visible.map(d=><div className="es-row" key={d.ref.id}><button type="button" onClick={()=>setSelected(d.ref.id)}><span className="es-icon" data-kind={previewKind(d.mimeType)}>{previewKind(d.mimeType)==="image"?<ImageIcon size={20}/>:<FileText size={20}/>}</span><span><b>{d.name}</b><small>{formatName(d.mimeType)} · {formatSize(d.size)} · {new Date(d.createdAt).toLocaleDateString(local(),{day:"numeric",month:"short",year:"numeric"})}</small></span></button></div>)}
 {cursor&&state!=="error"&&<div className="cu-more"><button type="button" className="pz-second" disabled={state==="loading"} onClick={()=>setRequest(old=>({cursor,revision:old.revision+1}))}>{state==="loading"?txt("Un momento…"):txt("Ver más antiguos")}</button></div>}
 </div>
 {state==="ready"&&<Acciones nombre={txt("los archivos")} {...(bridge?{crear:{dice:txt("Subir a Drive"),haz:()=>bridge.go("drive")}}:{})} cosas={visible.map(d=>({id:d.ref.id,nombre:d.name,detalle:`${formatName(d.mimeType)} · ${formatSize(d.size)}`}))}
  borrar={{aviso:()=>AVISO_PAPELERA,haz:async id=>{await tiraArchivo(id);setRows(old=>old.filter(x=>x.id!==id));}}}
  enviar={id=>{const r=rows.find(x=>x.id===id)!;return{titulo:r.name,texto:txt("Está en los archivos de la empresa: «{nombre}».", { nombre: r.name }),mime:r.mimeType,...(r.contentSha256?{archivo:async()=>new File([await apiFetch<Blob>("/api/documents/"+encodeURIComponent(r.id)+"/content?revision="+r.contentSha256,{documentRevision:r.contentSha256!})],r.name,{type:r.mimeType})}:{})};}}/>}
 {papelera&&<Papelera onClose={()=>setPapelera(false)} onCambio={refresh}/>}
 {state==="ready"&&detail&&<Hoja title={detail.name} onClose={()=>setSelected(null)}><div className="cu-part"><DocumentReader item={detail} content={loaded&&loaded.key===contentKey?loaded.content:{state:"unavailable"}}/></div></Hoja>}</Pantalla>;
}
