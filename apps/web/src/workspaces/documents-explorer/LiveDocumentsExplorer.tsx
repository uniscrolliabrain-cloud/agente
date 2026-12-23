import InkTitle from "../../components/InkTitle";
import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import {Search,LayoutGrid,List,Home,Clock3,X} from "lucide-react";
import {useAppBridge} from "../../lib/app-bridge";
import {useLiveRefresh} from "../../hooks/useLiveRefresh";
import {apiFetch,captureSession,ApiError,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {validateDocumentPage,type DocumentRow,type DocumentCursor} from "./live-document-model";
import type {Read} from "../../product/base/contracts";
import {filterDocuments,formatName,previewKind,type DocumentContent} from "../../product/documents/model";
import {projectDocument} from "../../product/documents/projection";
import {DocumentList} from "../../product/documents/DocumentList";
import {DocumentReader} from "../../product/documents/DocumentReader";
const scopes=[["Inicio",Home],["Recientes",Clock3]] as const;
export default function LiveDocumentsExplorer(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedDocuments key={revision}/>;
}
function ScopedDocuments(){
 const bridge=useAppBridge();
 const [session]=useState(captureSession),[rows,setRows]=useState<DocumentRow[]>([]),[cursor,setCursor]=useState<DocumentCursor|null>(null);
 const [request,setRequest]=useState<{cursor:DocumentCursor|null;revision:number;quiet?:boolean}>({cursor:null,revision:0}),paged=useRef(false);
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [scope,setScope]=useState("Inicio"),[query,setQuery]=useState(""),[format,setFormat]=useState(""),[sort,setSort]=useState<"recent"|"name"|"size">("recent"),[grid,setGrid]=useState(false),[selected,setSelected]=useState<string|null>(bridge?.target?.view==="documents"?bridge.target.id:null);
 useEffect(()=>{
  const controller=new AbortController();if(!request.quiet)setState("loading");
  if(!session.session?.tenantId||!session.isCurrent()){setState("error");setError("Empresa no resuelta");return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/documents"+suffix,{signal:controller.signal}).then(raw=>{
   const page=validateDocumentPage(raw,tenant);if(controller.signal.aborted||!session.isCurrent())return;
   const more=paged.current=Boolean(request.cursor)||(paged.current&&Boolean(request.quiet));
   setRows(old=>more?[...new Map([...old,...page.items].map(x=>[x.id,x])).values()]:page.items);if(!request.quiet||!more)setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent())return;if(request.quiet&&!(e instanceof ApiError&&e.status===403))return;setRows([]);setSelected(null);setCursor(null);setState("error");setError(e instanceof ApiError&&e.status===403?"Acceso denegado":"No se pudieron verificar los documentos");});
  return()=>controller.abort();
 },[request,session]);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setSelected(null)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[]);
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
   if(digest!==revision||blob.type!==row.mimeType||blob.size!==row.size)throw Error("Document mismatch");
   if(active())setLoaded({key:contentKey,content:{state:"ready",value:{ref:projectDocument(row).ref,blob},coverage:"complete",asOf:new Date().toISOString()}});
  }).catch(e=>{if(active())setLoaded({key:contentKey,content:{state:e instanceof ApiError&&e.status===403?"forbidden":"failed"}});});
  return ()=>controller.abort();
 },[contentKey,session]); // key includes the full revision and presentation metadata
 useLiveRefresh(()=>{if(state==="ready")setRequest(old=>({cursor:null,revision:old.revision+1,quiet:true}));});
 if(!session.isCurrent())return null;
 const refresh=()=>{setRows([]);setSelected(null);setCursor(null);setState("loading");setRequest(old=>({cursor:null,revision:old.revision+1}));};
 const visible=filterDocuments(rows.map(projectDocument),{query,format,sort:scope==="Recientes"?"recent":sort});
 const selectedRow=rows.find(x=>x.id===selected);
 const detail=selectedRow?projectDocument(selectedRow):null;
 const nav=()=>scopes.map(([label,Icon])=><button key={label} aria-current={scope===label?"page":undefined} onClick={()=>{setScope(label);setSelected(null);if(label==="Recientes")setSort("recent")}}><Icon size={17}/>{label}</button>);
 return <div className="agntia-workspace dx-root"><aside className="dx-sidebar"><h2>Documentos</h2>{nav()}</aside><main className="dx-main"><header><h1><InkTitle>{scope==="Inicio"?"Documentos":scope}</InkTitle></h1><p>Todo el trabajo de tu empresa, en su lugar.</p><p>Archivos disponibles en tu cuenta de esta empresa.</p><div className="dx-tools"><button onClick={refresh}>Actualizar</button><label className="dx-search"><Search size={18}/><input aria-label="Buscar nombre" placeholder="Buscar por nombre" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Formato" value={format} onChange={e=>setFormat(e.target.value)}><option value="">Todos los formatos</option>{[...new Set(rows.map(x=>formatName(x.mimeType)))].sort((a,b)=>a.localeCompare(b,"es")).map(x=><option key={x}>{x}</option>)}</select><select aria-label="Ordenar" value={sort} onChange={e=>{setSort(e.target.value as "recent"|"name"|"size");setScope("Inicio")}}><option value="recent">Fecha de creación</option><option value="name">Nombre A–Z</option><option value="size">Mayor tamaño</option></select><button aria-label="Cuadrícula" aria-pressed={grid} onClick={()=>setGrid(true)}><LayoutGrid size={18}/></button><button aria-label="Lista" aria-pressed={!grid} onClick={()=>setGrid(false)}><List size={18}/></button></div><nav className="dx-mobile-nav">{nav()}</nav></header><section className="dx-content">
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando documentos…</p>:<><h2>Archivos registrados <small>{visible.length} de {rows.length} cargados</small></h2><DocumentList items={visible} grid={grid} coverage="partial" onOpen={ref=>setSelected(ref.id)}/>{cursor&&<button onClick={()=>setRequest(old=>({cursor,revision:old.revision+1}))}>Cargar más</button>}</>}
 </section></main>
 {state==="ready"&&detail&&<div className="dx-overlay" onClick={()=>setSelected(null)}><section className="dx-sheet dx-reader" role="dialog" aria-modal="true" aria-label="Ficha documental" onClick={e=>e.stopPropagation()}><button autoFocus className="dx-close" aria-label="Cerrar" onClick={()=>setSelected(null)}><X/></button><DocumentReader item={detail} content={loaded&&loaded.key===contentKey?loaded.content:{state:"unavailable"}}/></section></div>}</div>;
}
