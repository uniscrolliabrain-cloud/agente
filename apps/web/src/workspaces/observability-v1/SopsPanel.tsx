import { txt } from "../../i18n";
import {useEffect,useRef,useState} from "react";
import {captureSession,ApiError} from "../../api/client";
import {listSops,type SopInspection} from "../../api/observation";

// OBSERVATION_SOP_INSPECTOR_V1 - qué SOPs hay escritos, qué hace cada paso y el ensayo:
// una lectura del SOP que explica por dónde pasaría. No ejecuta nada.
const KIND={lectura:"📖",cognitivo:"🧠",humano:"🙋",efecto:"⚡"} as const;
const kv=(o:Record<string,number>)=>Object.entries(o).map(([k,v])=>`${k} ${v}`).join(" · ")||"—";
export default function SopsPanel(){
  const [sops,setSops]=useState<SopInspection[]>([]),[open,setOpen]=useState<string|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  const read=async()=>{pending.current?.abort();const s=captureSession(),c=new AbortController();pending.current=c;setBusy(true);setError("");
    try{const r=await listSops(c.signal);if(!c.signal.aborted&&s.isCurrent())setSops(r);}
    catch(e){if(!c.signal.aborted&&s.isCurrent())setError(e instanceof ApiError?(e.status===403?txt("Solo para administradores de la empresa"):(txt("Consulta fallida (HTTP") + " ")+e.status+")"):txt("SOPs no verificables"));}
    finally{if(pending.current===c){pending.current=null;setBusy(false);}}};
  useEffect(()=>{void read();},[]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel"><h2>{txt("Inspector de SOPs")}</h2>
    <p>{txt("Qué procesos hay escritos, qué hace cada paso (📖 lee · 🧠 piensa · 🙋 te pregunta · ⚡ efecto) y el ensayo: por dónde pasaría si se lanzara. Aquí no se ejecuta nada.")}</p>
    <button className="ob-btn" disabled={busy} onClick={()=>void read()}>{txt("Actualizar")}</button>
    {busy&&<p role="status">{txt("Leyendo SOPs…")}</p>}{error&&<p role="alert">{error}</p>}
    {!busy&&!error&&!sops.length&&<p>{txt("La empresa no tiene SOPs escritos.")}</p>}
    {sops.length>0&&<table className="ob-table"><tbody>{sops.map(s=><tr key={s.id}><td>
      <b>{s.name||s.id}</b>{s.active?"":" (inactivo)"} · v{s.version}{s.valid?"":" ⚠️"}<br/>
      <small>{s.category} · {s.trigger.text}{s.trigger.value?` (${s.trigger.value})`:""} · {s.steps.map(x=>KIND[x.kind]).join("")}{s.assignedTo?` · ${s.assignedTo}`:""}</small><br/>
      <small>{txt("Ejecuciones")}{" "}{kv(s.executions)}{" "}{txt("· kernel")}{" "}{kv(s.kernel)}</small>
      {open===s.id&&<ol>{s.rehearsal.map((r,i)=><li key={i}>{r}</li>)}{s.problems.map((p,i)=><li key={"p"+i}>⚠️ {p}</li>)}</ol>}
    </td><td><button className="ob-btn" onClick={()=>setOpen(open===s.id?null:s.id)}>{open===s.id?txt("Cerrar"):txt("Ensayo")}</button></td></tr>)}</tbody></table>}
  </section>;
}
