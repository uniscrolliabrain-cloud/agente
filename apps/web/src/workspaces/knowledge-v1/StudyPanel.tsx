import {useEffect,useRef,useState} from "react";
import { txt } from "../../i18n";
import {captureSession} from "../../api/client";
import {readStudyGraph} from "../../api/cognitive-knowledge";
import {validateStudyGraph,studyNeighbors,type StudyGraph,type StudyNode} from "./study-read-model";
export default function StudyPanel({root}:{root:Pick<StudyNode,"id"|"revision"|"kind">}){
 const [session]=useState(captureSession),[graph,setGraph]=useState<StudyGraph|null>(null),[node,setNode]=useState<StudyNode|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const pending=useRef<AbortController|null>(null);const activeTarget=useRef<typeof root|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 const read=async(target:typeof root)=>{
  activeTarget.current=target;pending.current?.abort();const ctrl=new AbortController();pending.current=ctrl;setGraph(null);setNode(null);setError("");setBusy(true);
  try{const tenant=session.session?.tenantId;if(!tenant||!session.isCurrent())throw Error(txt("Sesión no disponible"));
   const g=validateStudyGraph(await readStudyGraph(target.id,target.revision,ctrl.signal),tenant,target);
   if(!ctrl.signal.aborted&&session.isCurrent()){setGraph(g);setNode(g.nodes.find(n=>n.id===target.id&&n.revision===target.revision&&n.kind===target.kind)??null);}
  }catch{if(!ctrl.signal.aborted&&session.isCurrent())setError(txt("Ahora mismo no puedo ver de dónde sale."));}
  finally{if(pending.current===ctrl){pending.current=null;setBusy(false);}}
 };
 useEffect(()=>{const timer=window.setInterval(()=>{if(activeTarget.current&&!pending.current)void read(activeTarget.current);},15000);return()=>window.clearInterval(timer);},[]);
 if(!session.isCurrent())return null;
 return <section className="cu-part"><h3>{txt("De dónde sale")}</h3>{!graph&&<button type="button" className="pz-second" disabled={busy} onClick={()=>void read(root)}>{busy?txt("Mirando…"):txt("Ver con qué está unido")}</button>}{error&&<p className="pz-error" role="alert">{error}</p>}
 {graph&&node&&<><p className="pz-quiet">{node.title}{graph.truncated?" " + txt("· hay más de lo que se ve"):""}</p>{studyNeighbors(graph,node).length===0?<p className="pz-quiet">{txt("No está unido a nada más.")}</p>:<div className="es-menu">{studyNeighbors(graph,node).map(({edge,node:other})=><button key={edge.id} type="button" onClick={()=>void read(other)}><span>{edge.from.id===node.id?txt("Sale de"):txt("Sirvió para")}: {other.title}</span></button>)}</div>}</>}</section>;
}
