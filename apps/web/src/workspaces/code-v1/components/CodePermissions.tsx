import { useEffect, useRef, useState, type ReactNode } from "react";
import { Github, Monitor, Globe, Plug, Lock, Cloud, Triangle, X, ChevronDown, ShieldCheck } from "lucide-react";
export type PermissionMode="deny"|"ask"|"auto";
export type PermissionPolicy=Partial<Record<string,PermissionMode>>;
export const permissionGroups=[
 {name:"GitHub",icon:Github,ops:[["github.identity","Identidad"],["github.repo.read","Consultar repositorio"],["github.branches.read","Consultar ramas"],["github.prs.read","Consultar pull requests"]],pending:["Git pull, commit y push en rama propia","Abrir PR y solicitar merge"]},
 {name:"Computer y Linux",icon:Monitor,ops:[["linux.info","Información de Computer"],["linux.local.info","Información de Linux local"],["openhands.version","Versión de OpenHands"]],pending:["Edición y pruebas bajo aislamiento efectivo"]},
 {name:"Navegador y Playwright",icon:Globe,ops:[["chromium.version","Versión de Chromium"],["playwright.version","Versión de Playwright"],["browser.smoke","Prueba del navegador"]],pending:[]},
 {name:"MCP",icon:Plug,ops:[["mcp.local.ping","Comprobar MCP local"]],pending:[]},
 {name:"Doppler",icon:Lock,ops:[["doppler.names","Consultar nombres de secretos"],["doppler.configs.read","Consultar configuraciones"]],pending:[]},
 {name:"Fly.io",icon:Cloud,ops:[["fly.machines.read","Consultar máquinas"]],pending:[]},
 {name:"Vercel",icon:Triangle,ops:[["vercel.projects.read","Consultar proyectos"]],pending:[]}
] as const;
export type AutonomyControls={engineRuns:boolean;terminal:boolean;sprints:boolean};
export function CodePermissions({onClose,policy={},operations=[],connected=false,onChange,controls,onControlsChange,executionBusy=false,modelSettings}:{onClose:()=>void;policy?:PermissionPolicy;operations?:readonly string[];connected?:boolean;onChange?:(operation:string,mode:PermissionMode)=>Promise<void>;controls?:AutonomyControls;onControlsChange?:(value:AutonomyControls)=>Promise<void>;executionBusy?:boolean;modelSettings?:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 useEffect(()=>{const d=dialog.current;if(d&&!d.open)d.showModal();return()=>{if(d?.open)d.close()}},[]);
 const enabled=connected&&!!onChange;
 async function change(ids:readonly string[],mode:PermissionMode){if(!enabled||busy||!onChange)return;setBusy(true);setError("");try{for(const id of ids)await onChange(id,mode)}catch{setError("No se pudo confirmar el cambio completo. Consulta la política remota antes de reintentar.")}finally{setBusy(false)}}
 return <dialog ref={dialog} className="agcode-permissions" onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="agcode-permissions-title">
 <header className="agcode-perm-head"><div className="agcode-row"><ShieldCheck size={26}/><div><h2 id="agcode-permissions-title">Permisos y autonomía</h2><p>Agntia Code · Computer</p></div></div><button className="agcode-icon" aria-label="Cerrar permisos" onClick={onClose}><X/></button></header>
 <div className="agcode-perm-body"><p className="agcode-muted">{connected?"Política recibida del gateway.":"Vista previa · Computer desconectado. Los controles no conceden permisos."}</p>
 <p className="agcode-muted">El gateway no aísla las herramientas nativas del motor. Cambiar una política puede denegar solicitudes pendientes.</p>
 {error&&<p role="alert">{error}</p>}
 {modelSettings}
 <details className="agcode-perm-group"><summary><ShieldCheck size={20}/><span className="agcode-grow">Autonomía general<small>{controls&&connected?"Configuración remota":"Sin conexión"}</small></span><ChevronDown size={16}/></summary><div className="agcode-perm-content">
 {([["engineRuns","Ejecución de motores"],["terminal","Acceso a terminal"],["sprints","Sprints de ejecución"]] as const).map(([key,label])=><label key={key} className="agcode-row"><span className="agcode-grow">{label}</span><input type="checkbox" className="agcode-toggle" checked={controls?.[key]??false} disabled={!connected||!controls||!onControlsChange||busy||executionBusy} onChange={async e=>{if(!controls||!onControlsChange||busy||executionBusy)return;const next={...controls,[key]:e.target.checked};setBusy(true);setError("");try{await onControlsChange(next)}catch{setError("No se pudo confirmar la configuración remota.")}finally{setBusy(false)}}}/></label>)}
 <p className="agcode-muted">{executionBusy?"Detén el trabajo activo antes de modificar los controles.":"Estos controles no sustituyen los permisos de herramientas ni el aislamiento del motor."}</p></div></details>
 {permissionGroups.map(({name,icon:Icon,ops,pending})=>{const ids=ops.map(([id])=>id).filter(id=>operations.includes(id));const active=ids.some(id=>(policy[id]??"deny")!=="deny");return <details className="agcode-perm-group" key={name}><summary><Icon size={20}/><span className="agcode-grow">{name}<small>{connected?ids.length+" operaciones disponibles":"Conexión pendiente"}</small></span><ChevronDown size={16}/></summary><div className="agcode-perm-content"><label className="agcode-row"><span className="agcode-grow">Habilitar familia (solicitar aprobación)</span><input type="checkbox" className="agcode-toggle" checked={active} disabled={!enabled||busy||!ids.length} onChange={e=>void change(ids,e.target.checked?"ask":"deny")}/></label>
 {ops.map(([id,label])=><label key={id} className="agcode-perm-op"><span>{label}</span><select aria-label={label} value={policy[id]??"deny"} disabled={!enabled||busy||!ids.includes(id)} onChange={e=>void change([id],e.target.value as PermissionMode)}><option value="deny">Denegado</option><option value="ask">Solicitar aprobación</option><option value="auto">Automático</option></select></label>)}
 {pending.map(label=><p className="agcode-muted" key={label}>{label} · pendiente de integración</p>)}</div></details>})}
 <p className="agcode-muted">Merge, producción, secretos y otras ramas: sin autorización por defecto. El propietario conserva la decisión de merge.</p></div>
 <footer className="agcode-perm-footer"><button onClick={onClose}>Cerrar</button></footer></dialog>;
}
