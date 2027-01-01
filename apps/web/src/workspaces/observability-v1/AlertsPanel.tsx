import { txt } from "../../i18n";
import {useEffect,useRef,useState} from "react";
import {inspectAlerts,alertLabel} from "../../product/observation/evidence";
import {captureSession,ApiError} from "../../api/client";
import {readAlerts,type ObservationAlert} from "../../api/observation";

// OBSERVATION_ALERTS_V1 - las reglas de alerta evaluadas ahora sobre la empresa activa.

export default function AlertsPanel(){
  const [alerts,setAlerts]=useState<ObservationAlert[]>([]),[at,setAt]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  const read=async()=>{pending.current?.abort();const s=captureSession(),c=new AbortController();pending.current=c;setBusy(true);setError("");setAlerts([]);setAt("");
    try{const r=inspectAlerts(await readAlerts(c.signal));if(!c.signal.aborted&&s.isCurrent()){setAlerts(r.alerts);setAt(r.evaluatedAt);}}
    catch(e){if(!c.signal.aborted&&s.isCurrent())setError(e instanceof ApiError?(e.status===403?txt("Solo para administradores de la empresa"):txt("No se pudieron consultar las alertas")):txt("Alertas no verificables"));}
    finally{if(pending.current===c){pending.current=null;setBusy(false);}}};
  useEffect(()=>{void read();},[]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel"><h2>{txt("Alertas de observación")}</h2>
    <p>{txt("Reglas como datos sobre los últimos 7 días. «Sin datos» significa que no hubo actividad que medir, no que todo vaya bien. Las mismas reglas están preparadas para Prometheus y Grafana.")}</p>
    <button className="ob-btn" disabled={busy} onClick={()=>void read()}>{txt("Evaluar")}</button>
    {busy&&<p role="status">{txt("Evaluando…")}</p>}{error&&<p role="alert">{error}</p>}
    {at&&<p><small>{txt("Evaluadas")}{" "}{new Date(at).toLocaleString()}</small></p>}
    {!busy&&!error&&at&&alerts.length===0&&<p>{txt("No hay alertas en esta consulta.")}</p>}{alerts.length>0&&<table className="ob-table"><tbody>{alerts.map(a=><tr key={a.id}><td><b>{alertLabel(a.state)}</b> · {a.title} <small>({a.severity})</small><br/><small>{a.explanation}</small></td>
      <td>{txt("valor")}{" "}{a.value===null?"—":Number.isInteger(a.value)?a.value:a.value.toFixed(2)}<br/><small>{txt("umbral")}{" "}{a.threshold}</small></td></tr>)}</tbody></table>}
  </section>;
}
