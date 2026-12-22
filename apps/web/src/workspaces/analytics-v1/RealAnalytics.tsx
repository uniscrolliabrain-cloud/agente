import InkTitle from "../../components/InkTitle";
import {useEffect,useState,useSyncExternalStore} from "react";
import {isRealSession,captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {fetchAnalyticsOverview,type AnalyticsRange} from "../../api/analytics";
import {operationalMetrics} from "../../product/metrics/operational";
import {MetricCards} from "../../product/metrics/MetricCards";
export default function RealAnalytics(){
 const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
 return <ScopedAnalytics key={revision}/>;
}
function ScopedAnalytics(){
 const [session]=useState(captureSession),[range,setRange]=useState<AnalyticsRange>("30d"),[reload,setReload]=useState(0);
 const [data,setData]=useState<{rows:ReturnType<typeof operationalMetrics>;generatedAt:string;range:AnalyticsRange}|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 useEffect(()=>{
  const controller=new AbortController();setData(null);setError("");setLoading(true);
  const tenant=session.session?.tenantId;
  if(!tenant||!isRealSession(session.session)){setError("No he podido identificar tu empresa.");setLoading(false);return;}
  void fetchAnalyticsOverview(range,controller.signal).then(result=>{
   if(controller.signal.aborted||!session.isCurrent())return;
   setData({rows:operationalMetrics(result,tenant,range),generatedAt:result.generatedAt,range});setLoading(false);
  }).catch(()=>{if(!controller.signal.aborted&&session.isCurrent()){setData(null);setError("No he podido consultar los indicadores.");setLoading(false);}});
  return ()=>controller.abort();
 },[range,reload,session]);
 if(!session.isCurrent())return null;
 return <main className="av-root"><header><small>Tu empresa en cifras</small><h1><InkTitle>Analítica.</InkTitle></h1><p>Consulta la actividad y los trabajos de tu empresa.</p><span className="av-period">Periodo de actualización de tareas</span></header>
 <nav>{(["7d","30d","90d"] as const).map(r=><button key={r} aria-pressed={range===r} onClick={()=>{if(r!==range){setData(null);setLoading(true);setRange(r);}}}>Últimos {r.slice(0,-1)} días</button>)}<button onClick={()=>{setData(null);setLoading(true);setReload(n=>n+1);}}>Actualizar</button></nav>
 {loading&&<p role="status">Consultando datos…</p>}{error&&<p role="alert">{error}</p>}
 {data&&data.range===range&&<><p>Consultado el {new Date(data.generatedAt).toLocaleString("es-ES")}.</p><MetricCards metrics={data.rows}/></>}
 <section className="av-card av-insight"><h2>Resultados empresariales</h2><p>Todavía no hay datos suficientes para mostrar ingresos, márgenes y otros resultados empresariales.</p></section></main>;
}
