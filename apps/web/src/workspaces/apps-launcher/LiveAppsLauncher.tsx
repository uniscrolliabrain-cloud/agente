import { useEffect, useState } from "react";
import { MI_ESPACIO } from "../../components/mi-espacio";
import { DESTINO, MI_EMPRESA } from "../../components/mi-empresa";
import { useAppBridge } from "../../lib/app-bridge";
import { captureSession, ApiError } from "../../api/client";
import { listWorkspaces, getWorkspaceDetail, getWorkspaceView, type WorkspaceListEntry, type WorkspaceDetail } from "../../api/workspaces";
import { APPS, type LauncherApp } from "./launcher-catalog";
import { AppIcon } from "./AppIcon";
import { Hoja } from "../piel-v1/Piel";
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
  const [missing, setMissing] = useState<LauncherApp | null>(null);
  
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
  }, [session]);
  if (!session.isCurrent()) return null;
  const wanted = query.trim().toLowerCase(), found = (text: string) => text.toLowerCase().includes(wanted);
  // El registro solo hace falta para lo que aún no tiene pantalla: si no responde, lo demás se abre igual.
  const row = missing && catalog.state === "ready" ? matchRegisteredApp(missing.id, catalog.value) : undefined;
  const others = catalog.state === "ready" ? catalog.value.filter(entry => !APPS.some(app => app.id === entry.slug) && found(entry.title)) : [];
  const tile = (app: LauncherApp) => {
    const to = DESTINO[app.id], ready = to !== undefined && "va" in to;
    return <div key={app.id} className="alp-drawer-entry"><AppIcon app={app} variant="drawer" onHoverChange={()=>{}}
      onActivate={()=>{ if (!session.isCurrent()) return; if (ready) bridge?.go(to.va); else setMissing(app); }}/>
      <small data-ready={ready}>{app.name}</small></div>;
  };
  const apps = APPS.filter(app => found(app.name)), works = apps.filter(app => { const to = DESTINO[app.id]; return to !== undefined && "va" in to; }), later = apps.filter(app => !works.includes(app));
  const quick = (label: string, items: typeof MI_ESPACIO | typeof MI_EMPRESA) => bridge && items.some(x => found(x.label)) && <nav className="alp-mine" aria-label={label}>{items.filter(x => found(x.label)).map(({id, label: name, icon: Icon}) =>
    <button key={id} type="button" onClick={() => bridge.go(id)}><Icon size={26} aria-hidden="true"/>{name}</button>)}</nav>;
  return <div className="alp-root"><section className="alp-drawer" aria-label="Catálogo de aplicaciones">
    <header className="alp-drawer-head"><div className="alp-drawer-title"><h2>Aplicaciones</h2>
      <p>{works.length} listas · {later.length} por terminar</p></div>
      <div className="alp-search"><input type="search" aria-label="Buscar una aplicación" value={query} onChange={e=>setQuery(e.target.value)}/></div>
    </header>
    {quick("Mi espacio", MI_ESPACIO)}
    {quick("Mi empresa", MI_EMPRESA)}
    <div className="alp-drawer-scroll">
      {works.length > 0 && <section><h3>Listas</h3><div className="alp-drawer-grid">{works.map(tile)}</div></section>}
      {later.length > 0 && <section><h3>Por terminar</h3><div className="alp-drawer-grid">{later.map(tile)}</div></section>}
      {others.length > 0 && <section><h3>Otros módulos</h3>{others.map(entry =>
        <button key={entry.id} type="button" onClick={()=>setSelected(entry)}>{entry.title}</button>)}</section>}
      {!works.length && !later.length && !others.length && <p>No encuentro nada con eso.</p>}
    </div>
  </section>
  {missing && <Hoja title={missing.name} onClose={()=>setMissing(null)}><p className="pz-quiet">Todavía no funciona. {(() => { const to = DESTINO[missing.id]; return to && "falta" in to ? to.falta : ""; })()}</p>
    {row && <div className="pz-wrap"><button type="button" className="pz-second" onClick={()=>{ setSelected(row); setMissing(null); }}>Ver lo que hay hasta ahora</button></div>}</Hoja>}
  {selected && <LiveModule key={selected.id} entry={selected} onClose={()=>setSelected(null)}/>}</div>;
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
