import { z } from "zod";
import { sopSchema } from "../../../../../packages/domain/src/sop.ts";
import { actorIdSchema } from "../../../../../packages/domain/src/actors/manifest.ts";
import type { compileProfessionalAssignments } from "../capabilities/professional-assignments.ts";
import { digest } from "../cognition/v2/storage.ts";

const bindingSchema=z.strictObject({
  positionId:actorIdSchema,
  sopId:z.string().min(1).max(100),
  version:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  contractDigest:z.string().regex(/^[a-f0-9]{64}$/),
});
type Assignments=ReturnType<typeof compileProfessionalAssignments>;

/** Bind reviewed native SOP snapshots to professional positions.
 * Descriptive only: never activate, schedule, delegate or execute a SOP. */
export function compileProfessionalSopBindings(assignments:Assignments, raw:readonly unknown[],
  snapshots:readonly {tenantId:string;sop:unknown}[]) {
  if(!assignments.tenantId || assignments.tenantId==="system" || assignments.tenantId.includes(":") ||
    raw.length>10000 || snapshots.length>10000) throw Error("AGNTES_SOP_SCOPE");
  const {digest:assignmentDigest,...body}=assignments;
  if(digest(body)!==assignmentDigest) throw Error("AGNTES_SOP_ASSIGNMENT_CHANGED");
  const positions=new Set(assignments.assignments.map(a=>a.positionId));
  const sops=new Map<string,ReturnType<typeof sopSchema.parse>>();
  for(const snapshot of snapshots){
    if(snapshot.tenantId!==assignments.tenantId) throw Error("AGNTES_SOP_SCOPE");
    // Avoid timestamp defaults turning an incomplete source into a new revision.
    const source=z.object({version:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
      createdAt:z.string().datetime({offset:true}),updatedAt:z.string().datetime({offset:true}),active:z.boolean()}).passthrough().parse(snapshot.sop);
    const sop=sopSchema.parse(source);
    if(sops.has(sop.id)) throw Error("AGNTES_SOP_AMBIGUOUS");
    if(new Set(sop.allowedTools).size!==sop.allowedTools.length ||
      sop.steps.some(step=>!sop.allowedTools.includes(step.tool))) throw Error("AGNTES_SOP_TOOL");
    sops.set(sop.id,sop);
  }
  const seen=new Set<string>();
  const bindings=raw.map(value=>{
    const b=bindingSchema.parse(value);
    const key=JSON.stringify([b.positionId,b.sopId]);
    if(!positions.has(b.positionId)||seen.has(key)) throw Error("AGNTES_SOP_POSITION");
    seen.add(key);
    const sop=sops.get(b.sopId);
    if(!sop||sop.version!==b.version||digest(sop)!==b.contractDigest) throw Error("AGNTES_SOP_REVISION");
    return {...b,activeAtRead:sop.active,tools:[...new Set(sop.steps.map(s=>s.tool))].sort()};
  }).sort((a,b)=>a.positionId<b.positionId?-1:a.positionId>b.positionId?1:a.sopId<b.sopId?-1:a.sopId>b.sopId?1:0);
  const plan={tenantId:assignments.tenantId,assignmentDigest,bindings,authority:"none",installable:false} as const;
  return {...plan,digest:digest(plan)};
}
