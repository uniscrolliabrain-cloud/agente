import {useEffect,useRef,useState} from "react";
import {captureSession} from "../../api/client";
import {readStudyGraph} from "../../api/cognitive-knowledge";
import {epistemicLabel} from "./knowledge-read-model";
import {validateStudyGraph,studyNeighbors,type StudyGraph,type StudyNode} from "./study-read-model";
export default function StudyPanel({root}:{root:Pick<StudyNode,"id"|"revision"|"kind">}){
 const [session]=useState(captureSession),[graph,setGraph]=useState<StudyGraph|null>(null),[node,setNode]=useState<StudyNode|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const pending=useRef<AbortController|null>(null);const activeTarget=useRef<typeof root|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 const read=async(target:typeof root)=>{
  activeTarget.current=target;pending.current?.abort();const ctrl=new AbortController();pending.current=ctrl;setGraph(null);setNode(null);setError("");setBusy(true);
  try{const tenant=session.session?.tenantId;if(!tenant||!session.isCurrent())throw Error("Sesión no disponible");
   const g=validateStudyGraph(await readStudyGraph(target.id,target.revision,ctrl.signal),tenant,target);
   if(!ctrl.signal.aborted&&session.isCurrent()){setGraph(g);setNode(g.nodes.find(n=>n.id===target.id&&n.revision===target.revision&&n.kind===target.kind)??null);}
  }catch{if(!ctrl.signal.aborted&&session.isCurrent())setError("Estudio no disponible o referencia modificada.");}
  finally{if(pending.current===ctrl){pending.current=null;setBusy(false);}}
 };
 useEffect(()=>{const timer=window.setInterval(()=>{if(activeTarget.current&&!pending.current)void read(activeTarget.current);},15000);return()=>window.clearInterval(timer);},[]);
 if(!session.isCurrent())return null;
 return <section className="kw-related"><h3>Estudio de relaciones</h3><p>Procedencia cognitiva autorizada. No representa relaciones comerciales ni otorga permisos.</p><button disabled={busy} onClick={()=>void read(root)}>Consultar desde referencia inicial</button>{busy&&<p role="status">Verificando relaciones…</p>}{error&&<p role="alert">{error}</p>}{graph&&node&&<><p>{node.title} · revisión {node.revision} · {epistemicLabel(node.epistemic)}</p><p>Consulta: {new Date(graph.generatedAt).toLocaleString()}. Vigencia global de fuente desconocida. {graph.truncated?"Cobertura parcial.":""}</p>{studyNeighbors(graph,node).length===0&&<p>Sin relaciones servidas para esta referencia.</p>}{studyNeighbors(graph,node).map(({edge,node:other})=><button key={edge.id} onClick={()=>void read(other)}>{edge.from.id===node.id?"Deriva de":"Es fuente de"}: {other.title} · {epistemicLabel(other.epistemic)} · rev. {other.revision}</button>)}<p>Una hipótesis sigue siendo hipótesis aunque tenga procedencia. Sin acciones operativas.</p></>}</section>;
}
