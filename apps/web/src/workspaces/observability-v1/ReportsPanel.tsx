import { txt } from "../../i18n";
import {useEffect,useRef,useState} from "react";
import {inspectReport,inspectReportMeta} from "../../product/observation/evidence";
import {captureSession,ApiError} from "../../api/client";
import {listReports,listRuns,readRun,runReport,type ObservationReport,type ReportRun,type ReportRunMeta} from "../../api/observation";

// OBSERVATION_CATALOG_V1 - informes a demanda: se generan, se guardan y se leen cuando hacen falta.
const errorText=(e:unknown)=>e instanceof ApiError?(e.status===403?txt("Solo para administradores de la empresa"):txt("No se pudo consultar el informe")):txt("Informe no verificable");
export default function ReportsPanel(){
  const [reports,setReports]=useState<ObservationReport[]>([]),[runs,setRuns]=useState<ReportRunMeta[]>([]),[open,setOpen]=useState<ReportRun|null>(null);
  const [busy,setBusy]=useState(""),[error,setError]=useState("");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  const guard=async(label:string,fn:(signal:AbortSignal)=>Promise<void>)=>{pending.current?.abort();const s=captureSession(),c=new AbortController();pending.current=c;setBusy(label);setError("");setOpen(null);
    try{await fn(c.signal);if(!s.isCurrent())return;}catch(e){if(!c.signal.aborted&&s.isCurrent())setError(errorText(e));}finally{if(pending.current===c){pending.current=null;setBusy("");}}};
  const refresh=()=>guard("Cargando…",async(signal)=>{const s=captureSession();const [r,h]=await Promise.all([listReports(signal),listRuns(signal)]);if(!signal.aborted&&s.isCurrent()&&s.session?.tenantId){setReports(r);setRuns(h.map(x=>inspectReportMeta(x,s.session!.tenantId!)));}});
  useEffect(()=>{void refresh();},[]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="ob-panel"><h2>{txt("Informes de observación")}</h2>
    <p>{txt("Cada informe es una pregunta sobre lo que el sistema ha registrado. Se generan a demanda y quedan guardados para leerlos cuando hagan falta.")}</p>
    {busy&&<p role="status">{busy}</p>}{error&&<p role="alert">{error}</p>}
    <table className="ob-table"><tbody>{reports.map(r=><tr key={r.id}><td><b>{r.title}</b><br/><small>{r.question}</small></td>
      <td><button className="ob-btn" disabled={!!busy} onClick={()=>void guard("Generando…",async(signal)=>{const s=captureSession();const run=await runReport(r.id,signal);if(!signal.aborted&&s.isCurrent()&&s.session?.tenantId){setOpen(inspectReport(run,s.session.tenantId,{reportId:r.id}));const history=await listRuns(signal);if(!signal.aborted&&s.isCurrent())setRuns(history.map(x=>inspectReportMeta(x,s.session!.tenantId!)));}})}>{txt("Generar")}</button></td></tr>)}</tbody></table>
    <h3>{txt("Generados")}</h3>
    {runs.length?<table className="ob-table"><tbody>{runs.map(r=><tr key={r.id}><td>{r.title}<br/><small>{new Date(r.generatedAt).toLocaleString()}</small></td>
      <td><button className="ob-btn" disabled={!!busy} onClick={()=>void guard("Abriendo…",async(signal)=>{const s=captureSession();const run=await readRun(r.id,signal);if(!signal.aborted&&s.isCurrent()&&s.session?.tenantId)setOpen(inspectReport(run,s.session.tenantId,{id:r.id,reportId:r.reportId}));})}>{txt("Leer")}</button></td></tr>)}</tbody></table>:<p>{txt("Aún no hay informes generados.")}</p>}
    {open&&<article className="ob-report"><header><b>{open.title}</b> · {new Date(open.generatedAt).toLocaleString()} <button onClick={()=>setOpen(null)}>{txt("Cerrar")}</button></header><p>{txt("Periodo:")}{" "}{new Date(open.period.from).toLocaleString()} – {new Date(open.period.until).toLocaleString()}</p><pre>{open.markdown}</pre></article>}
  </section>;
}
