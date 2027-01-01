import type {ReactNode} from "react";
import { txt, local } from "../../i18n";
import {availableChoices,type Decision,type DecisionChoice} from "./model";
export function DecisionCard({decision,now,busy=false,onDecide,onClose,children}:{decision:Decision;now:number;busy?:boolean;onDecide?:(choice:DecisionChoice)=>void;onClose?:()=>void;children?:ReactNode}){
 const choices=availableChoices(decision,now);
 return <article className="v2-suggestion-card"><div>
 <h4>{decision.title}</h4>
 {decision.exactContentAvailable&&decision.description?<p>{decision.description}</p>:<p>{txt("No hay información suficiente para aprobar esta solicitud.")}</p>}
 {Number.isFinite(Date.parse(decision.expiresAt))&&<p>{txt("Disponible hasta")}{" "}{new Date(decision.expiresAt).toLocaleString(local())}</p>}
 {children}
 {choices.map(choice=><button type="button" className="v2-pill" key={choice} disabled={busy||!onDecide} onClick={()=>{if(!busy&&availableChoices(decision,Date.now()).includes(choice))onDecide?.(choice);}}>{choice==="approve"?txt("Aprobar"):txt("Rechazar")}</button>)}
 {onClose&&<button type="button" className="v2-pill" onClick={onClose}>{txt("Cerrar")}</button>}
 </div></article>;
}
