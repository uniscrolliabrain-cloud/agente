import {useEffect,useState} from "react";
import {groupSchedule,scheduledWork} from "./schedule";
import {workStatusLabel,type WorkItem} from "./model";
import {refKey,type Ref} from "../base/contracts";
export function WorkSchedule({items,selected,onSelect,ownerLabel}:{items:readonly WorkItem[];selected?:Ref;onSelect:(ref:Ref)=>void;ownerLabel:(item:WorkItem)=>string}){
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),60_000);return()=>clearInterval(timer);},[]);
 const groups=groupSchedule(scheduledWork(items,now));
 return <section aria-label="Próximas ejecuciones" className="ta-board">
 {groups.map(g=><section className="ta-lane" key={g.day}><h3>{new Date(g.entries[0]!.at).toLocaleDateString("es-ES",{dateStyle:"full"})} <span>{g.entries.length}</span></h3>
 {g.entries.map(e=><button type="button" className="ta-task" key={refKey(e.item.ref)} aria-pressed={!!selected&&refKey(selected)===refKey(e.item.ref)} onClick={()=>onSelect(e.item.ref)}>
 <small>{new Date(e.at).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})} · {workStatusLabel(e.item)}</small><strong>{e.item.title}</strong><span>{ownerLabel(e.item)}</span>{e.elapsed&&<span>Hora registrada ya transcurrida; ejecución no acreditada.</span>}</button>)}
 </section>)}
 {!groups.length&&<p>No hay próximas ejecuciones válidas en esta selección.</p>}
 </section>;
}
