import {useEffect,useRef,useState} from "react";
import {captureSession,ApiError} from "../../api/client";
import {readAlerts,type ObservationAlert} from "../../api/observation";

// OBSERVATION_ALERTS_V1 - las reglas de alerta evaluadas ahora sobre la empresa activa.
const LABEL={ok:"OK",firing:"DISPARADA","no-data":"sin datos"} as const;
export default function AlertsPanel(){
  const [alerts,setAlerts]=useState<ObservationAlert[]>([]),[at,setAt]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  const read=async()=>{pending.current?.abort();const s=captureSession(),c=new AbortController();pending.current=c;setBusy(true);setError("");
    try{const r=await readAlerts(c.signal);if(!c.signal.aborted&&s.isCurrent()){setAlerts(r.alerts);setAt(r.evaluatedAt);}}
    catch(e){if(!c.signal.aborted&&s.isCurrent())setError(e instanceof ApiError?(e.status===403?"Solo para administradores de la empresa":"Consulta fallida (HTTP "+e.status+")"):"Alertas no verificables");}
    finally{if(pending.current===c){pending.current=null;setBusy(false);}}};
  useEffect(()=>{void read();},[]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel"><h2>Alertas de observación</h2>
    <p>Reglas como datos sobre los últimos 7 días. «Sin datos» significa que no hubo actividad que medir, no que todo vaya bien. Las mismas reglas están preparadas para Prometheus y Grafana.</p>
    <button className="ob-btn" disabled={busy} onClick={()=>void read()}>Evaluar</button>
    {busy&&<p role="status">Evaluando…</p>}{error&&<p role="alert">{error}</p>}
    {at&&<p><small>Evaluadas {new Date(at).toLocaleString()}</small></p>}
    {alerts.length>0&&<table className="ob-table"><tbody>{alerts.map(a=><tr key={a.id}><td><b>{LABEL[a.state]}</b> · {a.title} <small>({a.severity})</small><br/><small>{a.explanation}</small></td>
      <td>valor {a.value===null?"—":Number.isInteger(a.value)?a.value:a.value.toFixed(2)}<br/><small>umbral {a.threshold}</small></td></tr>)}</tbody></table>}
  </section>;
}
