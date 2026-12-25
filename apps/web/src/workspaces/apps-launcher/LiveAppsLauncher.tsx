import { useEffect, useState } from "react";
import { MI_ESPACIO } from "../../components/mi-espacio";
import { useAppBridge } from "../../lib/app-bridge";
import { captureSession, ApiError } from "../../api/client";
import { listWorkspaces, getWorkspaceDetail, getWorkspaceView, type WorkspaceListEntry, type WorkspaceDetail } from "../../api/workspaces";
import { APPS } from "./launcher-catalog";
import { AppIcon } from "./AppIcon";
import { matchRegisteredApp } from "./live-catalog";
import {ServedView} from "../../product/composition/ServedView";
import type { ViewEnvelope } from "@agente/domain/view-envelope";

type Load<T> = { state: "loading" } | { state: "ready"; value: T } | { state: "error"; message: string };
const failure = (error: unknown) => error instanceof ApiError && error.status === 403
  ? "Acceso denegado" : "No se pudo verificar la información";
export function LiveAppsLauncher() {
  const [session] = useState(captureSession);
  const bridge = useAppBridge();
  const [catalog, setCatalog] = useState<Load<WorkspaceListEntry[]>>({ state: "loading" });
  const [selected, setSelected] = useState<WorkspaceListEntry | null>(null);
  const [query, setQuery] = useState("");
  const [revision, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setCatalog({state:"loading"});
    setSelected(null);
    if (!session.session?.tenantId || !session.isCurrent()) {
      setCatalog({state:"error",message:"Empresa de sesión no resuelta"});
      return;
    }
    void listWorkspaces(controller.signal).then(value => {
      if (!controller.signal.aborted && session.isCurrent()) setCatalog({state:"ready",value});
    }).catch(error => {
      if (!controller.signal.aborted && session.isCurrent()) setCatalog({state:"error",message:failure(error)});
    });
    return () => controller.abort();
  }, [session, revision]);
  if (!session.isCurrent()) return null;
  return <div className="alp-root"><section className="alp-drawer" aria-label="Catálogo de aplicaciones">
    <header className="alp-drawer-head"><div className="alp-drawer-title"><h2>Aplicaciones</h2>
      <p>{session.session?.tenantId} · Catálogo registrado, no instalación verificada</p></div>
      <div className="alp-search"><input type="search" aria-label="Buscar una aplicación" value={query} onChange={e=>setQuery(e.target.value)}/></div>
      <button type="button" onClick={()=>retry(n=>n+1)}>Actualizar</button>
    </header>
    {bridge && <nav className="alp-mine" aria-label="Mi espacio">{MI_ESPACIO.filter(x=>x.label.toLowerCase().includes(query.trim().toLowerCase())).map(({id,label,icon:Icon})=>
      <button key={id} type="button" onClick={()=>bridge.go(id)}><Icon size={26} aria-hidden="true"/>{label}</button>)}</nav>}
    {catalog.state==="loading" ? <p role="status">Cargando catálogo…</p> : catalog.state==="error" ? <p role="alert">{catalog.message}</p> :
      <div className="alp-drawer-scroll"><div className="alp-drawer-grid">
        {APPS.filter(app=>app.name.toLowerCase().includes(query.toLowerCase())).map(app=>{
          const matches=catalog.value.filter(row=>row.slug===app.id);
          const row=matches.length===1 ? matchRegisteredApp(app.id,catalog.value) : undefined;
          return <div key={app.id} className="alp-drawer-entry"><AppIcon app={app} variant="drawer" selected={selected?.slug===app.id}
            onActivate={()=>{if(row && session.isCurrent())setSelected(row)}} onHoverChange={()=>{}}/>
            <small>{row?"Módulo registrado · instalación sin verificar":matches.length>1?"Referencia ambigua":"Sin módulo verificado"}</small></div>;
        })}
      </div>
      <section><h3>Otros módulos registrados</h3>{catalog.value.filter(row=>!APPS.some(app=>app.id===row.slug)).filter(row=>row.title.toLowerCase().includes(query.toLowerCase())).map(row=>
        <button key={row.id} type="button" onClick={()=>setSelected(row)}>{row.title} · instalación sin verificar</button>)}</section>
      {catalog.value.length===0&&<p>No hay módulos registrados en la respuesta.</p>}
      </div>}
  </section>{selected && <LiveModule key={selected.id} entry={selected} onClose={()=>setSelected(null)}/>}</div>;
}
function LiveModule({entry,onClose}:{entry:WorkspaceListEntry;onClose:()=>void}) {
  const [session]=useState(captureSession);
  const [detail,setDetail]=useState<Load<WorkspaceDetail>>({state:"loading"});
  const [view,setView]=useState<{id:string;result:Load<ViewEnvelope>}|null>(null);
  const [selection,selectView]=useState<string|null>(null);
  const viewId=selection ?? (detail.state==="ready" ? detail.value.viewDefinitions[0]?.id : undefined);
  const visibleView=view?.id===viewId ? view?.result : undefined;
  useEffect(()=>{
    const controller=new AbortController();
    void getWorkspaceDetail(entry.id,controller.signal).then(value=>{
      if(!controller.signal.aborted&&session.isCurrent())setDetail({state:"ready",value});
    }).catch(error=>{if(!controller.signal.aborted&&session.isCurrent())setDetail({state:"error",message:failure(error)})});
    return ()=>controller.abort();
  },[entry.id,session]);
  useEffect(()=>{
    if(!viewId)return;
    const controller=new AbortController();
    setView({id:viewId,result:{state:"loading"}});
    void getWorkspaceView(entry.id,viewId,controller.signal).then(value=>{
      if(!controller.signal.aborted&&session.isCurrent())setView({id:viewId,result:{state:"ready",value}});
    }).catch(error=>{if(!controller.signal.aborted&&session.isCurrent())setView({id:viewId,result:{state:"error",message:failure(error)}})});
    return ()=>controller.abort();
  },[entry.id,viewId,session]);
  if(!session.isCurrent())return null;
  return <div className="alp-surface" role="dialog" aria-label={entry.title}>
    <header className="alp-surface-head"><h2>{entry.title}</h2><button type="button" onClick={onClose}>Cerrar</button></header>
    <div className="alp-surface-body"><p>Consulta de módulo registrado. Instalación, proveedor y ejecución no certificados.</p>
    {detail.state==="loading"?<p role="status">Cargando definición…</p>:detail.state==="error"?<p role="alert">{detail.message}</p>:<>
      <h3>Vistas declaradas</h3>{detail.value.viewDefinitions.map(v=><button key={v.id} type="button" aria-pressed={v.id===viewId} onClick={()=>selectView(v.id)}>{v.title}</button>)}
      {!detail.value.viewDefinitions.length&&<p>No hay vistas declaradas.</p>}
      <p>Comandos de ejecución no habilitados en esta superficie.</p>
    </>}
    {viewId&&(!visibleView||visibleView.state==="loading")?<p role="status">Consultando…</p>:visibleView?.state==="error"?<p role="alert">{visibleView.message}</p>:visibleView?.state==="ready"&&<>
      <ServedView view={visibleView.value}/>
    </>}
    </div></div>;
}
