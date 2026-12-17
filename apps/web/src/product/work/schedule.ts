import type {WorkItem} from "./model";
import {refKey} from "../base/contracts";
export type ScheduledWork={item:WorkItem;at:string;elapsed:boolean};
export function scheduledWork(items:readonly WorkItem[],now:number):ScheduledWork[]{
 if(!Number.isFinite(now))return [];
 const result:ScheduledWork[]=[];
 for(const item of items){
  // Only runtime's nextRunAt projection. No inferred deadlines, appointments,
  // completion timestamps or promises of dispatch.
  if(item.sourceKind!=="runtime"||!["queued","scheduled","running","waiting_input","waiting_approval","paused"].includes(item.executionStatus??"")||!item.scheduledAt)continue;
  const time=Date.parse(item.scheduledAt);if(!Number.isFinite(time))continue;
  result.push({item,at:item.scheduledAt,elapsed:time<now});
 }
 return result.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||refKey(a.item.ref).localeCompare(refKey(b.item.ref)));
}
export function localDayKey(at:string):string|null{
 const d=new Date(at);if(!Number.isFinite(d.getTime()))return null;
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function groupSchedule(entries:readonly ScheduledWork[]){
 const groups=new Map<string,ScheduledWork[]>();
 for(const e of entries){const key=localDayKey(e.at);if(!key)continue;const rows=groups.get(key)??[];rows.push(e);groups.set(key,rows);}
 return [...groups].map(([day,entries])=>({day,entries}));
}
