import { txt } from "../../../i18n";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Github, Monitor, Globe, Plug, Lock, Cloud, Triangle, X, ChevronDown, ShieldCheck } from "lucide-react";
export type PermissionMode="deny"|"ask"|"auto";
export type PermissionPolicy=Partial<Record<string,PermissionMode>>;
export const permissionGroups=[
 {name:"GitHub",icon:Github,ops:[["github.identity",txt("Identidad")],["github.repo.read",txt("Consultar repositorio")],["github.branches.read",txt("Consultar ramas")],["github.prs.read",txt("Consultar pull requests")]],pending:[txt("Git pull, commit y push en rama propia"),txt("Abrir PR y solicitar merge")]},
 {name:txt("Computer y Linux"),icon:Monitor,ops:[["linux.info",txt("Información de Computer")],["linux.local.info",txt("Información de Linux local")],["openhands.version",txt("Versión de OpenHands")]],pending:[txt("Edición y pruebas bajo aislamiento efectivo")]},
 {name:txt("Navegador y Playwright"),icon:Globe,ops:[["chromium.version",txt("Versión de Chromium")],["playwright.version",txt("Versión de Playwright")],["browser.smoke",txt("Prueba del navegador")]],pending:[]},
 {name:"MCP",icon:Plug,ops:[["mcp.local.ping",txt("Comprobar MCP local")]],pending:[]},
 {name:txt("Doppler"),icon:Lock,ops:[["doppler.names",txt("Consultar nombres de secretos")],["doppler.configs.read",txt("Consultar configuraciones")]],pending:[]},
 {name:"Fly.io",icon:Cloud,ops:[["fly.machines.read",txt("Consultar máquinas")]],pending:[]},
 {name:txt("Vercel"),icon:Triangle,ops:[["vercel.projects.read",txt("Consultar proyectos")]],pending:[]}
] as const;
export type AutonomyControls={engineRuns:boolean;terminal:boolean;sprints:boolean};
export function CodePermissions({onClose,policy={},operations=[],connected=false,onChange,controls,onControlsChange,executionBusy=false,modelSettings}:{onClose:()=>void;policy?:PermissionPolicy;operations?:readonly string[];connected?:boolean;onChange?:(operation:string,mode:PermissionMode)=>Promise<void>;controls?:AutonomyControls;onControlsChange?:(value:AutonomyControls)=>Promise<void>;executionBusy?:boolean;modelSettings?:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 useEffect(()=>{const d=dialog.current;if(d&&!d.open)d.showModal();return()=>{if(d?.open)d.close()}},[]);
 const enabled=connected&&!!onChange;
 async function change(ids:readonly string[],mode:PermissionMode){if(!enabled||busy||!onChange)return;setBusy(true);setError("");try{for(const id of ids)await onChange(id,mode)}catch{setError(txt("No se pudo confirmar el cambio completo. Consulta la política remota antes de reintentar."))}finally{setBusy(false)}}
 return <dialog ref={dialog} className="agcode-permissions" onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="agcode-permissions-title">
 <header className="agcode-perm-head"><div className="agcode-row"><ShieldCheck size={26}/><div><h2 id="agcode-permissions-title">{txt("Permisos y autonomía")}</h2><p>{txt("Agntia Code · Computer")}</p></div></div><button className="agcode-icon" aria-label={txt("Cerrar permisos")} onClick={onClose}><X/></button></header>
 <div className="agcode-perm-body">{modelSettings}<p className="agcode-muted">{connected?txt("Política recibida del gateway."):txt("Vista previa · Computer desconectado. Los controles no conceden permisos.")}</p>
 <p className="agcode-muted">{txt("El gateway no aísla las herramientas nativas del motor. Cambiar una política puede denegar solicitudes pendientes.")}</p>
 {error&&<p role="alert">{error}</p>}
 <details className="agcode-perm-group"><summary><ShieldCheck size={20}/><span className="agcode-grow">{txt("Autonomía general")}<small>{controls&&connected?txt("Configuración remota"):txt("Sin conexión")}</small></span><ChevronDown size={16}/></summary><div className="agcode-perm-content">
 {([["engineRuns",txt("Ejecución de motores")],["terminal",txt("Acceso a terminal")],["sprints",txt("Sprints de ejecución")]] as const).map(([key,label])=><label key={key} className="agcode-row"><span className="agcode-grow">{label}</span><input type="checkbox" className="agcode-toggle" checked={controls?.[key]??false} disabled={!connected||!controls||!onControlsChange||busy||executionBusy} onChange={async e=>{if(!controls||!onControlsChange||busy||executionBusy)return;const next={...controls,[key]:e.target.checked};setBusy(true);setError("");try{await onControlsChange(next)}catch{setError(txt("No se pudo confirmar la configuración remota."))}finally{setBusy(false)}}}/></label>)}
 <p className="agcode-muted">{executionBusy?txt("Detén el trabajo activo antes de modificar los controles."):txt("Estos controles no sustituyen los permisos de herramientas ni el aislamiento del motor.")}</p></div></details>
 {permissionGroups.map(({name,icon:Icon,ops,pending})=>{const ids=ops.map(([id])=>id).filter(id=>operations.includes(id));const active=ids.some(id=>(policy[id]??"deny")!=="deny");return <details className="agcode-perm-group" key={name}><summary><Icon size={20}/><span className="agcode-grow">{name}<small>{connected?txt("{n} operaciones disponibles",{n:ids.length}):txt("Conexión pendiente")}</small></span><ChevronDown size={16}/></summary><div className="agcode-perm-content"><label className="agcode-row"><span className="agcode-grow">{txt("Habilitar familia (solicitar aprobación)")}</span><input type="checkbox" className="agcode-toggle" checked={active} disabled={!enabled||busy||!ids.length} onChange={e=>void change(ids,e.target.checked?"ask":"deny")}/></label>
 {ops.map(([id,label])=><label key={id} className="agcode-perm-op"><span>{label}</span><select aria-label={label} value={policy[id]??"deny"} disabled={!enabled||busy||!ids.includes(id)} onChange={e=>void change([id],e.target.value as PermissionMode)}><option value="deny">{txt("Denegado")}</option><option value="ask">{txt("Solicitar aprobación")}</option><option value="auto">{txt("Automático")}</option></select></label>)}
 {pending.map(label=><p className="agcode-muted" key={label}>{label}{" "}{txt("· pendiente de integración")}</p>)}</div></details>})}
 <p className="agcode-muted">{txt("Merge, producción, secretos y otras ramas: sin autorización por defecto. El propietario conserva la decisión de merge.")}</p></div>
 <footer className="agcode-perm-footer"><button onClick={onClose}>{txt("Cerrar")}</button></footer></dialog>;
}
