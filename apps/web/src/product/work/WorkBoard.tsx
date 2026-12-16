import {useState,type ReactNode} from "react";
import {refKey,type Coverage,type Ref} from "../base/contracts";
import {filterWork,groupWork,prepareMove,stageLabels,stages,workStatusLabel,type WorkItem,type Stage} from "./model";
type Props={
 items:readonly WorkItem[];coverage:Coverage;selected?:Ref;query?:string;onQueryChange?:(query:string)=>void;
 onSelect:(ref:Ref)=>void;
 onMove?:(item:WorkItem,destination:Stage)=>void;
 blockedKeys?:ReadonlySet<string>;
 skin?:"tasks"|"studio";
 /** What to say about who does it when the source has no verified name. */
 ownerLabel?:(item:WorkItem)=>string;
 renderExtra?:(item:WorkItem)=>ReactNode;
};
/** Controlled board: all records come from the caller; no local business store. */
export function WorkBoard({items,coverage,selected,onSelect,onMove,blockedKeys,skin="tasks",renderExtra,ownerLabel,query:controlledQuery,onQueryChange}:Props){
 const [localQuery,setLocalQuery]=useState("");
 const query=controlledQuery??localQuery;
 const setQuery=onQueryChange??setLocalQuery;
 const grouped=groupWork(filterWork(items,{query}));
 const [dragged,setDragged]=useState<string|null>(null);
 const canMove=(item:WorkItem,destination:Stage)=>!!onMove&&!blockedKeys?.has(refKey(item.ref))&&prepareMove(item,destination,"check").ok;
 const move=(item:WorkItem,destination:Stage)=>{if(canMove(item,destination))onMove?.(item,destination);};
 const studio=skin==="studio";
 const ownSearch=controlledQuery===undefined||!!onQueryChange;
 return <section aria-label="Organización del trabajo">
  {ownSearch&&<input aria-label="Buscar trabajos" placeholder="Buscar trabajos" value={query} onChange={e=>setQuery(e.target.value)}/>}
  {ownSearch&&coverage!=="complete"&&<p>Mostrando los trabajos consultados.</p>}
  <div className={studio?"bcs-kanban":"ta-board"}>
  {stages.map(stage=><section className={studio?"bcs-column":"ta-lane"} key={stage} onDragOver={e=>{const i=items.find(x=>refKey(x.ref)===dragged);if(i&&canMove(i,stage))e.preventDefault();}} onDrop={e=>{e.preventDefault();const i=items.find(x=>refKey(x.ref)===dragged);setDragged(null);if(i)move(i,stage);}}>
   <h3>{stageLabels[stage]} <span>{grouped[stage].length}</span></h3>
   {grouped[stage].map(item=>{const key=refKey(item.ref);const moves=stages.filter(s=>canMove(item,s));return <div key={key}>
    <button type="button" className={studio?"bcs-card":"ta-task"} aria-pressed={!!selected&&refKey(selected)===key} onClick={()=>onSelect(item.ref)} draggable={moves.length>0} onDragStart={e=>{setDragged(key);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",key);}} onDragEnd={()=>setDragged(null)}>
     <small>{workStatusLabel(item)}</small><strong>{item.title}</strong>{ownerLabel?<span>{ownerLabel(item)}</span>:item.assignee&&<span>{item.assignee.name}</span>}{item.project&&<span>{item.project.name}</span>}
    </button>{renderExtra?.(item)}
    {moves.length>0&&<label>Mover a <select aria-label={"Mover "+item.title} value="" onChange={e=>move(item,e.target.value as Stage)}><option value="" disabled>Elegir estado</option>{moves.map(s=><option key={s} value={s}>{stageLabels[s]}</option>)}</select></label>}
    {blockedKeys?.has(key)&&<small role="status">Cambio pendiente de comprobar</small>}
   </div>;})}
   {!grouped[stage].length&&<p>Sin trabajos en esta selección</p>}
  </section>)}
  </div>
 </section>;
}
