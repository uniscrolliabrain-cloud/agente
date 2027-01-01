import {useEffect,useState,useSyncExternalStore} from "react";
import { local, txt, txtDato } from "../i18n";
import {captureSession,getSessionRevision,isDemoSession,subscribeToSessionChanges} from "../api/client";
import {readTelemetryHealth,type TelemetryHealth} from "../api/observer";

export default function TelemetryHealthPanel({enabled}:{enabled:boolean}){
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  const [state,setState]=useState<{revision:number;health:TelemetryHealth|null;error:string|null;loading:boolean}|null>(null);
  const [refresh,setRefresh]=useState(0);
  const live=enabled&&!isDemoSession()&&Boolean(captureSession().session?.tenantId);
  useEffect(()=>{
    if(!live){setState(null);return;}
    const session=captureSession(),controller=new AbortController();
    const active=()=>session.isCurrent()&&!controller.signal.aborted;
    const off=subscribeToSessionChanges(()=>controller.abort());
    setState({revision,health:null,error:null,loading:true});
    void readTelemetryHealth(controller.signal).then(health=>{
      if(active())setState({revision,health,error:null,loading:false});
    }).catch(()=>{
      if(active())setState({revision,health:null,error:txt("Estado técnico no disponible para esta sesión."),loading:false});
    });
    return ()=>{off();controller.abort();};
  },[live,revision,refresh]);
  if(!live)return null;
  const current=state?.revision===revision?state:null;
  return <div className="v3-cc-section"><div className="v3-cc-section-head"><span className="v3-cc-section-title">{txt("Observabilidad técnica")}</span>
    <a className="v3-cc-section-meta" href="/?acceso=1&amp;observer=1">{txt("Abrir Observer")}</a></div>
    <div className="v3-cc-panel"><div className="v3-cc-panel-title">{txt("Exportadores del proceso")}</div>
      <p className="v3-cc-section-meta">{txt("Lectura local del proceso servidor. No son métricas de empresa ni de todo el despliegue.")}</p>
      <button className="v2-need-action-btn" disabled={current?.loading} onClick={()=>setRefresh(n=>n+1)}>{txt("Consultar estado")}</button>
      {current?.loading?<p>{txt("Consultando…")}</p>:current?.error?<p role="status">{current.error}</p>:current?.health&&<>
        <p>{txt("Proceso:")}{" "}{current.health.role} {" "}{txt("· muestra:")}{" "}{new Date(current.health.asOf).toLocaleString(local())}{current.health.stopped?txt(" · detenido"):""}</p>
        {([[txt("OTLP / Grafana"),current.health.otlp],["Sentry",current.health.sentry]] as const).map(([label,p])=><div key={label}>
          <div className="v3-cc-panel-title">{label}</div><p>{p.status==="disabled"?txt("Desactivado"):p.status==="invalid_configuration"?txt("Configuración inválida"):p.stats?.stalled?txt("Transporte bloqueado"):p.stats?.stopped?txt("Detenido"):txt("Configurado")}</p>
          {p.stats&&([[txt("Observadas"),p.stats.observed],[txt("Aceptadas"),p.stats.accepted],[txt("Rechazadas"),p.stats.rejected],[txt("Exportadas al siguiente salto"),p.stats.exported],[txt("Descartadas"),p.stats.discarded],[txt("Inciertas"),p.stats.uncertain],[txt("En cola"),p.stats.queued],[txt("En vuelo lógico"),p.stats.inFlight],[txt("Retenidas físicamente"),p.stats.retained],[txt("Capacidad"),p.stats.capacity],[txt("Filtradas"),p.stats.filtered],[txt("Fuera de muestra"),p.stats.sampledOut]] as const).map(([name,value])=><div key={name} className="v3-cc-stat"><span>{txtDato(name)}</span><b>{value}</b></div>)}
        </div>)}
        <p>{txt("Exportación no certifica ingestión final del proveedor.")}</p>
      </>}
    </div></div>;
}
