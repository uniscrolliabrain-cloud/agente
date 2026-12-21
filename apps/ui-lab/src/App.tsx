import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
import { ChevronDown, Maximize2, Monitor, RotateCcw, Smartphone, Tablet, X } from "lucide-react";
import { previews } from "./registry";
import { DEMO_TOKEN } from "../../web/src/demo/tenant";
import { demoUser } from "../../web/src/demo/fixtures";
import { useLabVersion } from "./useLabVersion";
type Device="mobile"|"tablet"|"desktop"|"fluid";
const widths:Record<Device,number|undefined>={mobile:390,tablet:768,desktop:1440,fluid:undefined};
class PreviewBoundary extends Component<{children:ReactNode},{error:string|null}> {
  state={error:null as string|null};
  static getDerivedStateFromError(error:Error){return {error:error.message};}
  render(){return this.state.error?<div className="lab-failure"><h2>No se pudo renderizar esta vista</h2><p>{this.state.error}</p><p>Puede depender de un proveedor de datos o del shell de producción. No se ha sustituido por un mock inventado.</p></div>:this.props.children;}
}
export function LegacyPreview(){
 const [section,setSection]=useState<"pages"|"components"|"docs">("pages");
 const [mode,setMode]=useState<"light"|"dark"|"spatial">("dark");
 const [active,setActive]=useState(()=>new URLSearchParams(location.search).get("view")||"full-app");
 const [device,setDevice]=useState<Device>("desktop");
 const [zoom,setZoom]=useState(100);
 const [key,setKey]=useState(0);
 const [full,setFull]=useState(false);
 const [compare,setCompare]=useState(false);
 const [comparisonId,setComparisonId]=useState("brand");
 const version=useLabVersion();
 const item=previews.find(p=>p.id===active)??previews[0];
 const select=(id:string)=>{if(!previews.some(p=>p.id===id))return;setActive(id);setKey(k=>k+1);history.replaceState(null,"","?view="+encodeURIComponent(id));};
 useEffect(()=>{document.title="AgntiaPro UI Lab · "+item.name;},[item.name]);
 const Preview=item.Component;
 // Isolated preview frames always use the in-memory demo router. The network guard
 // in safety.ts blocks requests outside the local version manifest.
 if (new URLSearchParams(location.search).has("embed")) {
  if (location.hostname === "agntiapro.com" || location.hostname === "www.agntiapro.com") {
   throw new Error("UI Lab no puede usar el origen de producción");
  }
  localStorage.setItem("agente_auth", JSON.stringify({ token: DEMO_TOKEN, mode: "sample" }));
  localStorage.setItem("agente_user", JSON.stringify(demoUser));
 }
 if(new URLSearchParams(location.search).has("embed")) return <div className="lab-embed"><div className="lab-preview-badge">UI LAB · {item.status==="api"?"API NO CONECTADA":item.status==="fixture"?"DATOS FICTICIOS":"DEMO"}</div><PreviewBoundary><Suspense fallback={<div className="lab-loading">Cargando componente real…</div>}><Preview/></Suspense></PreviewBoundary></div>;
 return <div data-lab-mode={mode} className={"lab-root "+(full?"lab-full":"")}>
  <nav aria-label="Versiones y estudio" style={{display:"flex",flexWrap:"wrap",gap:8,padding:12,alignItems:"center"}}>
    <strong>Version Studio · V01</strong>
    <a href="http://127.0.0.1:5180/">V00 · Original</a>
    <button onClick={()=>setSection("pages")}>Páginas</button>
    <button onClick={()=>setSection("components")}>Componentes</button>
    <button onClick={()=>setSection("docs")}>Documentación</button>
    <select aria-label="Modo del laboratorio" value={mode} onChange={e=>setMode(e.target.value as typeof mode)}><option value="light">Claro</option><option value="dark">Oscuro</option><option value="spatial">Espacial</option></select>
  </nav>
  {section==="docs" ? <article style={{padding:24,maxWidth:850,margin:"auto"}}><h1>Estudio de diseño</h1>{Object.entries(import.meta.glob("../docs/studio/*.md",{eager:true,query:"?raw",import:"default"})).map(([path,body])=><details key={path}><summary>{path.split("/").pop()}</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{String(body)}</pre></details>)}</article> : <> 
  <style>{`[data-lab-mode=light]{background:#fff;color:#161616;color-scheme:light}[data-lab-mode=dark]{color-scheme:dark}[data-lab-mode=spatial]{background:radial-gradient(ellipse at 50% 100%,#302050,#08070d 70%);color-scheme:dark}`}</style>
  <section className="lab-stage">
    <header className="lab-topbar">
      <div className="lab-title"><span className="lab-kicker">AGNTIAPRO · UI LAB</span><h1>{item.name}</h1></div>
      <div className="lab-actions">
        <label className="lab-preview-picker"><span>Pantalla</span><select aria-label="Seleccionar pantalla" value={item.id} onChange={e=>select(e.target.value)}>{previews.filter(p=>section==="components"?p.category==="Componentes":p.category!=="Componentes").map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <div className="lab-devices" role="group" aria-label="Tamaño de pantalla">
          {([{id:"mobile",Icon:Smartphone,label:"Móvil"},{id:"tablet",Icon:Tablet,label:"Tablet"},{id:"desktop",Icon:Monitor,label:"PC"},{id:"fluid",Icon:ChevronDown,label:"Fluido"}] as const).map(({id,Icon,label})=><button key={id} title={label} aria-label={label} aria-pressed={device===id} className={device===id?"active":""} onClick={()=>setDevice(id)}><Icon size={17}/></button>)}
        </div>
        <select aria-label="Zoom" value={zoom} onChange={e=>setZoom(Number(e.target.value))}>{[50,75,90,100].map(z=><option value={z} key={z}>{z}%</option>)}</select>
        <button title={compare?"Cerrar comparación":"Comparar interfaces"} aria-pressed={compare} onClick={()=>setCompare(v=>!v)}>{compare?"Cerrar comparación":"Comparar"}</button>
        <button title="Recargar componente" aria-label="Recargar componente" onClick={()=>setKey(k=>k+1)}><RotateCcw size={17}/></button>
        <button title={full?"Salir de pantalla completa":"Pantalla completa"} aria-label={full?"Salir de pantalla completa":"Pantalla completa"} onClick={()=>setFull(f=>!f)}>{full?<X size={17}/>:<Maximize2 size={17}/>}</button>
      </div>
    </header>
    {version.updateAvailable && <div className="lab-update" role="status"><span>Nueva versión disponible: {version.latest?.version.slice(0,8)}</span><button onClick={()=>location.reload()}>Cargar actualización</button></div>}
    {compare && <div className="lab-compare-toolbar"><label htmlFor="lab-compare">Comparar con</label><select id="lab-compare" value={comparisonId} onChange={e=>setComparisonId(e.target.value)}>{previews.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><span>Comparación visual de vistas registradas, no un historial de versiones</span></div>}
    <div className={"lab-canvas "+(compare?"lab-canvas-compare":"")}>
      <div className="lab-viewport-wrap" style={{width:widths[device]?widths[device]! * zoom/100:"100%",maxWidth:device==="fluid"?"100%":undefined}}>
        <iframe key={item.id+"-"+key+"-"+device} title={"Vista "+item.name} className="lab-frame"
          style={{width:widths[device]??"100%",height:device==="desktop"?900:850,transform:widths[device]?`scale(${zoom/100})`:undefined,transformOrigin:"top left"}}
          src={"/?embed=1&view="+encodeURIComponent(item.id)} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer"/>
      </div>
      {compare && <div className="lab-compare-frame"><div className="lab-compare-label">{previews.find(p=>p.id===comparisonId)?.name}</div><iframe key={comparisonId+"-"+device} title="Vista para comparar" className="lab-frame" src={"/?embed=1&view="+encodeURIComponent(comparisonId)} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer"/></div>}
    </div>
    <footer className="lab-footer"><span>{device==="fluid"?"Ancho disponible":widths[device]+" px"} · {zoom}% · {item.status==="fixture"?"Datos de ejemplo":item.status==="api"?"API no conectada":"Demo"}</span><span>Build {version.initial?.version.slice(0,8)??"local"} · <a href="https://github.com/uniscrolliabrain-cloud/agente/tree/main/apps/ui-lab/docs/dashboards" target="_blank" rel="noreferrer">Documentación UX</a></span></footer>
  </section>
 </>}
 </div>;
}

import Studio from "./Studio";
import ClaudeGallery from "./ClaudeGallery";
export default function App(){
 const params = new URLSearchParams(location.search);
 return params.has("claude") ? <ClaudeGallery/> : params.has("embed") ? <LegacyPreview/> : params.has("studio") ? <Studio/> : <OpenRealApp/>;
}

function OpenRealApp(){ useEffect(()=>{location.replace(location.origin === "http://127.0.0.1:5178" ? "http://127.0.0.1:5173/" : location.pathname.startsWith("/welabs/") ? "/" : "./full-app.html");},[]); return null; }
