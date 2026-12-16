import { useState, type FormEvent } from "react";
import { WorkspacePage, WorkspaceSection, WorkspaceRow, WorkspaceEmpty, WorkspaceAction, WorkspaceSplit, WorkspaceStatus } from "./WorkspacePrimitives";

import { GovernedCampaigns } from "./GovernedCampaigns";
import type { CodeTargetDraft } from "../studio-context";

export type CampaignState = "planned" | "active" | "paused" | "closed";
export interface CampaignDraft { name: string; objective: string; repository: string; branch: string }
export interface MacroturnDraft { ordinal: number; objective: string; expectedHead: string }
export interface StudioCampaign extends CampaignDraft { id: string; state: CampaignState; turns: MacroturnDraft[] }
export const campaignTransitions: Record<CampaignState, readonly CampaignState[]> = { planned:["active","closed"], active:["paused","closed"], paused:["active","closed"], closed:[] };
const stateLabel: Record<CampaignState,string> = { planned:"Planificada",active:"Activa",paused:"En pausa",closed:"Cerrada" };

// UI-only working drafts. No request, task admission, Git write or execution.
export function CodeCampaignStudio({target,onTarget,connected=false}:{target:CodeTargetDraft|null;onTarget:(value:CodeTargetDraft)=>void;connected?:boolean}){
 const [campaigns,setCampaigns]=useState<StudioCampaign[]>([]);
 const [selected,setSelected]=useState("");
 const [creating,setCreating]=useState(false);
 const [draft,setDraft]=useState<CampaignDraft>({name:"",objective:"",repository:"",branch:""});
 const [objective,setObjective]=useState("");
 const [head,setHead]=useState("");
 const current=campaigns.find(c=>c.id===selected);
 function create(e:FormEvent){
  e.preventDefault();
  const fields={name:draft.name.trim(),objective:draft.objective.trim(),repository:draft.repository.trim(),branch:draft.branch.trim()};
  if(Object.values(fields).some(v=>!v))return;
  const row:StudioCampaign={...fields,id:crypto.randomUUID(),state:"planned",turns:[]};
  setCampaigns(prev=>[...prev,row]);setSelected(row.id);setCreating(false);
  setDraft({name:"",objective:"",repository:"",branch:""});
 }
 function plan(e:FormEvent){
  e.preventDefault();
  if(!current||current.state!=="active"||!objective.trim()||!/^[a-f0-9]{40}$/.test(head))return;
  setCampaigns(prev=>prev.map(c=>c.id===current.id&&c.state==="active"?{...c,turns:[...c.turns,{ordinal:c.turns.length+1,objective:objective.trim(),expectedHead:head}]}:c));
  setObjective("");
 }
 return <WorkspacePage title="Campañas" description="Estudio local · borradores temporales, sin conexión ni ejecución." actions={<WorkspaceAction primary onClick={()=>{if(!creating)setDraft({name:"",objective:"",repository:target?.repository??"",branch:target?.branch??""});setCreating(v=>!v);}}>Nueva campaña</WorkspaceAction>}>
 {creating&&<WorkspaceSection title="Nueva campaña"><form onSubmit={create}>
 {(["name","objective","repository","branch"] as const).map((field,i)=><label key={field} style={{display:"block",marginBottom:12}}>{["Nombre","Objetivo","Repositorio","Rama"][i]} <input required value={draft[field]} onChange={e=>setDraft({...draft,[field]:e.target.value})}/></label>)}
 <button className="acw-action acw-primary" type="submit">Guardar borrador</button>
 </form></WorkspaceSection>}
 <WorkspaceSplit navigation={<WorkspaceSection title="Campañas">{campaigns.map(c=><WorkspaceRow key={c.id} title={c.name} description={c.repository+" · "+c.branch} meta={stateLabel[c.state]} onSelect={()=>{setSelected(c.id);setObjective("");setHead(target?.repository===c.repository&&target.branch===c.branch?target.expectedHead:"");}}/>)}{!campaigns.length&&<WorkspaceEmpty title="Sin campañas"/>}</WorkspaceSection>}>
 {current?<WorkspaceSection title={current.name} description={current.objective}>
 <WorkspaceStatus>{stateLabel[current.state]}</WorkspaceStatus>
 <div className="acw-actions">{campaignTransitions[current.state].map(state=><WorkspaceAction key={state} onClick={()=>setCampaigns(prev=>prev.map(c=>c.id===current.id&&campaignTransitions[c.state].includes(state)?{...c,state}:c))}>{state==="active"?"Activar borrador":state==="paused"?"Pausar borrador":"Cerrar borrador"}</WorkspaceAction>)}</div>
 {current.turns.map(t=><WorkspaceRow key={t.ordinal} title={"MT"+String(t.ordinal).padStart(2,"0")} description={t.objective} meta={t.expectedHead.slice(0,8)} onSelect={()=>onTarget({repository:current.repository,branch:current.branch,expectedHead:t.expectedHead})}/>)}
 {current.state==="active"&&<form onSubmit={plan}><h3>Planificar macroturno</h3><label>Objetivo <input required value={objective} onChange={e=>setObjective(e.target.value)}/></label><label>SHA esperado <input required pattern="[a-f0-9]{40}" value={head} onChange={e=>setHead(e.target.value)}/></label><button className="acw-action" type="submit">Añadir macroturno</button></form>}
 <p>No se han creado tareas del Runtime ni ramas Git.</p>
 </WorkspaceSection>:<WorkspaceEmpty title="Selecciona una campaña"/>}
 </WorkspaceSplit>
 {connected&&<WorkspaceSection title="Registro persistente"><GovernedCampaigns/></WorkspaceSection>}
 </WorkspacePage>;
}
