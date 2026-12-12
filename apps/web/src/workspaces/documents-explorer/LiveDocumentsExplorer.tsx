import {useEffect,useRef,useState} from "react";
import {FileText,Search,LayoutGrid,List,Home,Clock3,Star,Users,Trash2,X} from "lucide-react";
import {apiFetch,captureSession,ApiError} from "../../api/client";
import {validateDocumentPage,mergeDocumentPage,validateDocumentContinuation,documentCursorKey,type DocumentRow,type DocumentCursor} from "./live-document-model";
const scopes=[["Inicio",Home],["Recientes",Clock3],["Favoritos",Star],["Compartidos",Users],["Papelera",Trash2]] as const;
export default function LiveDocumentsExplorer(){
 const [session]=useState(captureSession),[rows,setRows]=useState<DocumentRow[]>([]),[cursor,setCursor]=useState<DocumentCursor|null>(null);
 const [request,setRequest]=useState<{cursor:DocumentCursor|null;revision:number}>({cursor:null,revision:0});
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[error,setError]=useState("");
 const [scope,setScope]=useState("Inicio"),[query,setQuery]=useState(""),[format,setFormat]=useState(""),[sort,setSort]=useState("recent"),[grid,setGrid]=useState(false),[selected,setSelected]=useState<string|null>(null);
 const traversal=useRef<{rows:DocumentRow[];seen:Set<string>}>({rows:[],seen:new Set()});
 const generation=useRef(0);
 const refresh=()=>{
  generation.current++;
  traversal.current={rows:[],seen:new Set()};
  setRows([]);setSelected(null);setCursor(null);setFormat("");setState("loading");
  setRequest(old=>({cursor:null,revision:old.revision+1}));
 };
 useEffect(()=>{
  const controller=new AbortController();const revision=generation.current;setState("loading");setError("");setSelected(null);
  if(!session.session?.tenantId||session.session.mode!=="live"||!session.isCurrent()){setState("error");setError("Empresa no resuelta");return;}
  const tenant=session.session.tenantId;
  const suffix=request.cursor?"?"+new URLSearchParams(request.cursor).toString():"";
  void apiFetch<unknown>("/api/documents"+suffix,{signal:controller.signal}).then(raw=>{
   if(controller.signal.aborted||!session.isCurrent()||revision!==generation.current)return;
   const page=validateDocumentPage(raw,tenant);
   const previous=request.cursor?traversal.current:{rows:[],seen:new Set<string>()};
   validateDocumentContinuation(page,request.cursor,previous.seen);
   const next=mergeDocumentPage(previous.rows,page,request.cursor);
   const seen=new Set(previous.seen);if(page.nextCursor)seen.add(documentCursorKey(page.nextCursor));
   traversal.current={rows:next,seen};setRows(next);setCursor(page.nextCursor);setState("ready");
  }).catch(e=>{if(controller.signal.aborted||!session.isCurrent()||revision!==generation.current)return;traversal.current={rows:[],seen:new Set()};setRows([]);setFormat("");setSelected(null);setCursor(null);setState("error");setError(e instanceof ApiError&&e.status===403?"Acceso denegado":"No se pudieron verificar los documentos");});
  return()=>controller.abort();
 },[request,session]);
 // P03 UI-DOC: old pages are not a durable grant. Recheck from the first page
 // on focus and after a bounded display interval, including during stalled reads.
 useEffect(()=>{
  const timer=window.setTimeout(refresh,15000);
  const onFocus=()=>refresh();
  const onVisibility=()=>{if(document.visibilityState==="visible")refresh();};
  window.addEventListener("focus",onFocus);document.addEventListener("visibilitychange",onVisibility);
  return()=>{window.clearTimeout(timer);window.removeEventListener("focus",onFocus);document.removeEventListener("visibilitychange",onVisibility);};
 },[request,session]);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setSelected(null)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[]);
 if(!session.isCurrent())return null;

 const supported=scope==="Inicio"||scope==="Recientes";
 const visible=rows.filter(x=>x.name.toLowerCase().includes(query.toLowerCase())&&(!format||x.mimeType===format)).sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):sort==="size"?b.size-a.size:b.createdAt.localeCompare(a.createdAt));
 const detail=supported&&visible.find(x=>x.id===selected);
 const nav=()=>scopes.map(([label,Icon])=><button key={label} aria-current={scope===label?"page":undefined} onClick={()=>{setScope(label);setSelected(null)}}><Icon size={17}/>{label}</button>);
 return <div className="agntia-workspace dx-root"><aside className="dx-sidebar"><h2>Documentos</h2>{nav()}<small>MI EMPRESA</small><p>Carpetas sin conexión verificada.</p></aside><main className="dx-main"><header><h1>{scope==="Inicio"?"Documentos":scope}</h1><p>Todo el trabajo de tu empresa, en su lugar.</p><p>Archivos registrados en tu ámbito personal de esta empresa. No acredita acceso a todo el patrimonio departamental.</p><div className="dx-tools"><button onClick={refresh}>Actualizar</button><label className="dx-search"><Search size={18}/><input aria-label="Buscar nombre" placeholder="Buscar por nombre" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Formato" value={format} onChange={e=>setFormat(e.target.value)}><option value="">Todos los formatos</option>{[...new Set((state==="ready"?rows:[]).map(x=>x.mimeType))].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Ordenar" value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Fecha de creación</option><option value="name">Nombre A–Z</option><option value="size">Mayor tamaño</option></select><button aria-label="Cuadrícula" aria-pressed={grid} onClick={()=>setGrid(true)}><LayoutGrid size={18}/></button><button aria-label="Lista" aria-pressed={!grid} onClick={()=>setGrid(false)}><List size={18}/></button></div><nav className="dx-mobile-nav">{nav()}</nav></header><section className="dx-content">
 {state==="error"?<p role="alert">{error}</p>:state==="loading"?<p role="status">Cargando documentos…</p>:!supported?<p>Esta vista todavía no tiene una fuente autorizada.</p>:<><h2>Archivos registrados <small>{visible.length} de {rows.length} cargados</small></h2><div className={"dx-files "+(grid?"dx-files-grid":"")}>{visible.map(x=><article className="dx-row" key={x.id}><button className="dx-file" onClick={()=>setSelected(x.id)}><span className="dx-file-icon"><FileText size={22}/></span><span><strong>{x.name}</strong><small>{x.mimeType}</small></span></button><span className="dx-date">{new Date(x.createdAt).toLocaleDateString("es-ES")}<small>{x.size.toLocaleString("es-ES")} bytes</small></span></article>)}</div>{!visible.length&&<p>{cursor?"No hay coincidencias en los registros cargados; puede haber más páginas.":rows.length?"No hay coincidencias en esta consulta.":"No hay documentos registrados en esta consulta."}</p>}{cursor&&<button onClick={()=>{generation.current++;setSelected(null);setState("loading");setRequest(old=>({cursor,revision:old.revision+1}));}}>Cargar más</button>}</>}
 <p>Subida, descarga, contenido, carpetas, favoritos y compartición pendientes de conexión certificada. No se ha comprobado indexación RAG.</p></section></main>
 {state==="ready"&&detail&&<div className="dx-overlay" onClick={()=>setSelected(null)}><section className="dx-sheet dx-reader" role="dialog" aria-modal="true" aria-label="Ficha documental" onClick={e=>e.stopPropagation()}><button autoFocus className="dx-close" aria-label="Cerrar" onClick={()=>setSelected(null)}><X/></button><h2>{detail.name}</h2><p>Referencia: {detail.id}</p><p>Formato: {detail.mimeType}</p><p>Tamaño: {detail.size} bytes</p><p>Fecha de registro: {detail.createdAt}</p>{detail.mimeType==="application/pdf"&&<p>Páginas registradas: {detail.pageCount}</p>}<p>Ficha de metadatos. Contenido, autor, procedencia detallada y disponibilidad física sin verificar.</p></section></div>}</div>;
}
