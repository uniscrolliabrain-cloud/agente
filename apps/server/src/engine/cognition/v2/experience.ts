import { planSignature, similarity } from "../../learning/observer.ts";
import type { SystemEvent } from "../../events/types.ts";
import type { CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { receiptMemoryKinds } from "./receipt-memory.ts";

export type ProceduralReport = { memory: CognitiveRecord; event: SystemEvent };
/** A task ID identifies a reported operation, not a verified successful run.
 * Retries or duplicate indices cannot establish a second independent occurrence. */
export function reportedProcedures(reports: readonly ProceduralReport[]) {
  const groups = new Map<string,{sopId:string; taskId:string; steps:Map<number,ProceduralReport>; ambiguous:boolean}>();
  for (const report of reports) {
    const {event,memory}=report;
    if(memory.memoryKind!=="procedural" || memory.epistemic!=="reported_fact" ||
      event.type!=="sop.step_completed" || !receiptMemoryKinds(event).includes("procedural") ||
      memory.tenantId!==event.tenantId || memory.visibility.ownerActorId!==event.owner ||
      memory.evidence.length!==1 || memory.evidence[0].kind!=="event" ||
      memory.evidence[0].id!==event.id || memory.sourceEventId!==event.id)continue;
    const {sopId,stepId,index,taskId}=event.payload;
    // The actual worker publishes taskId. A legacy SOP source ID alone is
    // ambiguous and cannot support cross-operation pattern recognition.
    if(typeof sopId!=="string"||typeof stepId!=="string"||typeof taskId!=="string"||
      !taskId||taskId!==event.source.id||typeof index!=="number"||
      !Number.isSafeInteger(index)||index<0||index>=20||stepId.includes(">"))continue;
    const key=JSON.stringify([event.tenantId,event.owner,sopId,taskId]);
    const g=groups.get(key)??{sopId,taskId,steps:new Map<number,ProceduralReport>(),ambiguous:false};
    const previous=g.steps.get(index);
    if(previous&&previous.event.id!==event.id)g.ambiguous=true;
    else g.steps.set(index,report);
    groups.set(key,g);
  }
  return [...groups.values()].flatMap(g=>{
    const ordered=[...g.steps.entries()].sort((a,b)=>a[0]-b[0]);
    if(g.ambiguous||!ordered.length||ordered.some(([index],i)=>index!==i))return [];
    const steps=ordered.map(([,r])=>({id:String(r.event.payload.stepId)}));
    return [{sopId:g.sopId,taskId:g.taskId,signature:planSignature(steps),reports:ordered.map(([,r])=>r)}];
  });
}
export function repeatedReportedProcedures(reports:readonly ProceduralReport[],anchorId:string){
  const operations=reportedProcedures(reports);
  const anchor=operations.find(o=>o.reports.some(r=>r.memory.id===anchorId));
  if(!anchor)return null;
  const matches=operations.filter(o=>o.sopId===anchor.sopId&&o.signature===anchor.signature&&o.taskId!==anchor.taskId&&
    o.reports[0].event.tenantId===anchor.reports[0].event.tenantId&&
    o.reports[0].event.owner===anchor.reports[0].event.owner)
    .sort((a,b)=>a.taskId.localeCompare(b.taskId));
  if(!matches.length)return null;
  const other=matches[0];
  return {sopId:anchor.sopId,signature:anchor.signature,similarity:similarity(anchor.signature,other.signature),
    operations:[anchor,other].sort((a,b)=>a.taskId.localeCompare(b.taskId))};
}
