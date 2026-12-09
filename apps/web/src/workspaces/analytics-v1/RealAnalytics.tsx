import {useEffect,useState,useSyncExternalStore} from "react";
import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {fetchAnalyticsOverview,type AnalyticsRange} from "../../api/analytics";
import {operationalCounts} from "./analytics-read-model";
export default function RealAnalytics(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedAnalytics key={revision}/>;
}
function ScopedAnalytics(){
 const [session]=useState(captureSession),[range,setRange]=useState<AnalyticsRange>("30d"),[reload,setReload]=useState(0);
 const [data,setData]=useState<{rows:ReturnType<typeof operationalCounts>;generatedAt:string;range:AnalyticsRange}|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 useEffect(()=>{
  const controller=new AbortController();setData(null);setError("");setLoading(true);
  const tenant=session.session?.tenantId;
  if(!tenant||session.session?.mode!=="live"){setError("Empresa autorizada no resuelta");setLoading(false);return;}
  void fetchAnalyticsOverview(range,controller.signal).then(result=>{
   if(controller.signal.aborted||!session.isCurrent())return;
   setData({rows:operationalCounts(result,tenant,range),generatedAt:result.generatedAt,range});setLoading(false);
  }).catch(e=>{if(!controller.signal.aborted&&session.isCurrent()){setData(null);setError(e instanceof Error?e.message:"Analítica no disponible");setLoading(false);}});
  return ()=>controller.abort();
 },[range,reload,session]);
 if(!session.isCurrent())return null;
 return <main className="av-root"><header><small>AGNTIA · DATOS OPERATIVOS</small><h1>Analítica.</h1><p>Indicadores de registros, no resultados económicos verificados.</p><span className="av-period">Ventana de actualización de tareas</span></header>
 <nav>{(["7d","30d","90d"] as const).map(r=><button key={r} aria-pressed={range===r} onClick={()=>{if(r!==range){setData(null);setLoading(true);setRange(r);}}}>{r}</button>)}<button onClick={()=>{setData(null);setLoading(true);setReload(n=>n+1);}}>Actualizar</button></nav>
 {loading&&<p role="status">Consultando datos…</p>}{error&&<p role="alert">{error}</p>}
 {data&&data.range===range&&<><p>Consulta: {new Date(data.generatedAt).toLocaleString("es-ES")}. No acredita frescura de cada fuente.</p><div className="av-kpis">{data.rows.map(row=><article key={row.label} className="av-card av-kpi"><div><span>{row.label}</span><strong>{row.value===null?"Sin dato":row.value.toLocaleString("es-ES")}</strong><small>{row.period} · {row.scope}</small></div></article>)}</div></>}
 <section className="av-card av-insight"><small>VERIFICACIÓN PENDIENTE</small><h2>Resultados empresariales</h2><p>Ingresos, margen, conversión, ROI, automatización, satisfacción y objetivos logrados: sin evidencia operativa certificada para estos indicadores en esta vista. Una tarea completada no demuestra un objetivo conseguido.</p><p>No se generan interpretaciones de LAIA ni se contabilizan escenarios del middleware como hechos.</p></section></main>;
}
