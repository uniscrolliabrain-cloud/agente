import type {ReactNode} from "react";
import {availableChoices,type Decision,type DecisionChoice} from "./model";
export function DecisionCard({decision,now,busy=false,onDecide,onClose,children}:{decision:Decision;now:number;busy?:boolean;onDecide?:(choice:DecisionChoice)=>void;onClose?:()=>void;children?:ReactNode}){
 const choices=availableChoices(decision,now);
 return <article className="v2-suggestion-card"><div>
 <h4>{decision.title}</h4>
 {decision.exactContentAvailable&&decision.description?<p>{decision.description}</p>:<p>No hay información suficiente para aprobar esta solicitud.</p>}
 {Number.isFinite(Date.parse(decision.expiresAt))&&<p>Disponible hasta {new Date(decision.expiresAt).toLocaleString("es-ES")}</p>}
 {children}
 {choices.map(choice=><button type="button" className="v2-pill" key={choice} disabled={busy||!onDecide} onClick={()=>{if(!busy&&availableChoices(decision,Date.now()).includes(choice))onDecide?.(choice);}}>{choice==="approve"?"Aprobar":"Rechazar"}</button>)}
 {onClose&&<button type="button" className="v2-pill" onClick={onClose}>Cerrar</button>}
 </div></article>;
}
