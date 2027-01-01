import { txt } from "../../i18n";
import {useEffect,useRef,useState} from "react";
import {isRealSession,captureSession,ApiError} from "../../api/client";
import {readDossier,readCognitiveJourney,type ObserverOrigin,type Dossier} from "../../api/observer";
import TelemetryHealthPanel from "../../components/TelemetryHealthPanel";
import CensusPanel,{type CensusLens} from "./CensusPanel";
import ReportsPanel from "./ReportsPanel";
import ReplayPanel from "./ReplayPanel";
import AlertsPanel from "./AlertsPanel";
import CodePanel from "./CodePanel";
import FactoryPanel from "./FactoryPanel";
import SopsPanel from "./SopsPanel";
import CircuitPanel from "./CircuitPanel";
import ContextPanel from "./ContextPanel";
import OverviewPanel from "./OverviewPanel";
import IntelligencePanel from "./IntelligencePanel";
import {mergeJourney,type Phase} from "./observability-read-model";
const emptyOrigin={threadId:"",runId:"",inputEventId:""};
function errorText(e:unknown){return e instanceof ApiError?e.status===403?txt("Acceso no disponible"):e.status===404?txt("Fuente o expediente no disponible"):(txt("Consulta fallida (HTTP") + " ")+e.status+")":txt("Consulta no verificable");}
function DossierPanel(){
 const [origin,setOrigin]=useState<ObserverOrigin>(emptyOrigin),[dossier,setDossier]=useState<Dossier|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const pending=useRef<AbortController|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 const clear=()=>{pending.current?.abort();pending.current=null;setDossier(null);setBusy(false);setError("");};
 const ready=Object.values(origin).every(v=>v.trim()===v&&v.length>0&&v.length<=200);
 const read=async()=>{if(!ready||pending.current)return;const s=captureSession(),c=new AbortController();pending.current=c;setBusy(true);setError("");setDossier(null);
 try{const r=await readDossier(origin,c.signal);if(!c.signal.aborted&&s.isCurrent())setDossier(r.dossier);}catch(e){if(!c.signal.aborted&&s.isCurrent())setError(errorText(e));}finally{if(pending.current===c){pending.current=null;setBusy(false);}}};
 return <section className="ob-panel"><h2>{txt("Expediente causal local")}</h2><p>{txt("Metadatos del turno autorizado, sin texto de conversación ni inferencia externa.")}</p>{(Object.keys(origin) as (keyof ObserverOrigin)[]).map(k=><label key={k}>{k}<input value={origin[k]} maxLength={200} onChange={e=>{clear();setOrigin({...origin,[k]:e.target.value});}}/></label>)}<button className="ob-btn" disabled={!ready||busy} onClick={()=>void read()}>{txt("Consultar expediente")}</button>{busy&&<button onClick={clear}>{txt("Cancelar")}</button>}{error&&<p role="alert">{error}</p>}{busy&&<p role="status">{txt("Consultando…")}</p>}{dossier&&<><p>{txt("Cobertura parcial · sin autoridad · huella")}{" "}{dossier.sourceDigest}</p>{[...dossier.statements,...dossier.gaps].map((e,i)=><p key={i}>{e.stage} · {e.classification} · {e.code}</p>)}</>}<a href="/?acceso=1&amp;observer=1">{txt("Abrir Observer autorizado")}</a></section>;
}
function SlowPanel(){
 const [rows,setRows]=useState<Phase[]>([]),[next,setNext]=useState("0"),[more,setMore]=useState(false),[loaded,setLoaded]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const pending=useRef<AbortController|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 const read=async(reset:boolean)=>{if(pending.current)return;const s=captureSession(),c=new AbortController();pending.current=c;setBusy(true);setError("");if(reset){setRows([]);setNext("0");setLoaded(false);setMore(false);}
 try{const page=await readCognitiveJourney(reset?"0":next,c.signal);if(c.signal.aborted||!s.isCurrent())return;const merged=mergeJourney(reset?[]:rows,page);setRows(merged);setNext(page.nextCursor);setMore(page.hasMore);setLoaded(true);}
 catch(e){if(!c.signal.aborted&&s.isCurrent()){setRows([]);setNext("0");setMore(false);setLoaded(false);setError(errorText(e));}}finally{if(pending.current===c){pending.current=null;setBusy(false);}}};
 return <section className="ob-panel"><h2>{txt("Recorrido durable de Slow")}</h2><p>{txt("Fases registradas del actor actual; no es una cola global ni acredita entrega o logro empresarial. Últimas 200 fases cargadas, no censo.")}</p><button className="ob-btn" disabled={busy} onClick={()=>void read(true)}>{txt("Consultar desde inicio")}</button><button className="ob-btn" disabled={busy||!loaded} onClick={()=>void read(false)}>{more?txt("Cargar siguientes"):txt("Consultar nuevas fases")}</button>{busy&&<p role="status">{txt("Consultando…")}</p>}{error&&<p role="alert">{error}</p>}{loaded&&!rows.length&&<p>{txt("No hay fases en esta consulta.")}</p>}{rows.map(p=><p key={p.eventId}>{p.sequence} · {p.state} · {new Date(p.at).toLocaleString()}{" "}{txt("· job")}{" "}{p.jobId}{" "}{txt("· referencia de recibo")}{" "}{p.receiptId}</p>)}{loaded&&<p>{txt("Cursor:")}{" "}{next}. {more?txt("Hay más fases."):txt("Sin más fases en la página consultada.")}</p>}</section>;
}
const CENSUS_LENSES:Record<string,CensusLens|undefined>={panorama:"panorama",tarjetas:"tarjetas",grafo:"grafo",memoria:"memoria",kernel:"kernel",fast:"fast",bus:"bus",agentes:"agentes",procedimientos:"procedimientos",consumo:"consumo",thoughts:"atencion",cuaderno:"cuaderno",capacidades:"capacidades",evolucion:"evolucion",entrenamiento:"entrenamiento",efectos:"efectos"};
const PENDING:Record<string,string>={rag:txt("las consultas RAG y lo descartado"),rls:txt("las pruebas de aislamiento por empresa"),auditoria:txt("la cadena de auditoría")};
function PartialNote({children}:{children:string}){
 return <div className="ob-panel ob-inline-note"><b>{txt("Vista parcial.")}</b> {children}{" "}{txt("No se muestran cifras que no tengan fuente.")}</div>;
}
export default function RealObservability({section,title,onNavigate}:{section:string;title:string;onNavigate?:(id:string)=>void}){
 const s=captureSession();
 if(!isRealSession(s.session))return <p role="status">{txt("Sesión real de empresa no resuelta.")}</p>;
 const navigate=onNavigate??(()=>{});
 let content;
 if(section==="informe")content=<><IntelligencePanel/><OverviewPanel onNavigate={navigate}/></>;
 else if(section==="contexto")content=<ContextPanel/>;
 else if(section==="entregas")content=<><PartialNote>{txt("Se muestran recibos de negocio y tarjetas desde el censo. El detalle por tarjeta (lease, fence y ack) aún no tiene fuente.")}</PartialNote><CensusPanel lens="efectos"/></>;
 else if(section==="egress")content=<><PartialNote>{txt("Se muestran las salidas a proveedor del JEV. Permisos, cuotas y caducidad de cada concesión aún no tienen fuente.")}</PartialNote><CircuitPanel mode="jev"/></>;
 else if(section==="bus")content=<CircuitPanel mode="bus"/>;
 else if(section==="jev")content=<CircuitPanel mode="jev"/>;
 else if(section==="thoughts")content=<CircuitPanel mode="thoughts"/>;
 else if(section==="grafo")content=<><CircuitPanel mode="grafo"/><CensusPanel lens="grafo"/></>;
 else if(section==="trazas")content=<><ReplayPanel/><DossierPanel/></>;
 else if(section==="slow")content=<><CensusPanel lens="slow"/><SlowPanel/></>;
 else if(section==="alertas")content=<AlertsPanel/>;
 else if(section==="codigo")content=<CodePanel/>;
 else if(section==="integraciones")content=<FactoryPanel/>;
 else if(section==="procedimientos")content=<><SopsPanel/><CensusPanel lens="procedimientos"/></>;
 else if(section==="metricas")content=<TelemetryHealthPanel enabled/>;
 else if(section==="informes")content=<ReportsPanel/>;
 else if(CENSUS_LENSES[section])content=<CensusPanel lens={CENSUS_LENSES[section]!}/>;
 else content=<section className="ob-panel"><h2>{txt("En construcción")}</h2>{PENDING[section]&&<p>{txt("Aquí se mostrarán")}{" "}{PENDING[section]}.</p>}<p>{txt("El espacio está reservado. No se muestran cifras simuladas, no se presume ausencia de fallos ni se ejecuta recuperación.")}</p></section>;
 return <><article className="ob-hero"><span className="ob-kicker">{txt("Solo lectura")}</span><h1>{title}</h1></article>{content}</>;
}
